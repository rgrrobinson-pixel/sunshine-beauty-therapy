import { writeClient } from "@/lib/sanityWriteClient";
import { generateVoucherCode } from "@/lib/voucherCode";
import { sendVoucherEmail } from "@/lib/email";
import Stripe from "stripe";

function getStripe() {
  const key = (process.env.STRIPE_SECRET_KEY ?? "").trim();
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(key);
}

/**
 * Marks a Sanity order as completed, issues a gift voucher (if applicable),
 * upserts the customer record, and emails the voucher code.
 *
 * Idempotent: safe to call twice for the same order (e.g. once from the
 * client-side capture request and once from the PayPal webhook racing it).
 */
export async function fulfillOrder(sanityOrderId: string, stripePaymentIntentId: string, billingAddress?: string) {
  const order = await writeClient.fetch(
    `*[_type == "order" && _id == $id][0]`,
    { id: sanityOrderId }
  );

  if (!order) throw new Error("Order not found in Sanity");

  if (order.status === "completed") {
    if (order.giftVoucher) {
      const existingVoucher = await writeClient.fetch(
        `*[_type == "giftVoucher" && _id == $id][0]{ code }`,
        { id: order.giftVoucher._ref }
      );
      return { order, code: existingVoucher?.code };
    }
    return { order, code: undefined };
  }

  // Retrieve charge ID from Stripe for the payment intent
  let stripeChargeId: string | undefined;
  try {
    const stripe = getStripe();
    const paymentIntent = await stripe.paymentIntents.retrieve(stripePaymentIntentId, {
      expand: ["latest_charge"],
    });
    const charge = paymentIntent.latest_charge as Stripe.Charge | null;
    stripeChargeId = charge?.id ?? undefined;
  } catch (e) {
    console.error("Could not retrieve Stripe charge ID:", e);
  }

  let code: string | undefined;

  if (order.orderType === "voucher") {
    // Determine the next sequential number by querying Sanity for the highest number
    const highestVoucher = await writeClient.fetch(
      `*[_type == "giftVoucher" && defined(sequenceNumber)] | order(sequenceNumber desc)[0]{ sequenceNumber }`
    );
    const nextSequenceNumber = highestVoucher?.sequenceNumber 
      ? highestVoucher.sequenceNumber + 1 
      : 1000; // Start sequence at 1000 if none exists yet

    code = `SBT-${nextSequenceNumber}`;
    const expires = new Date();
    const validityMonths = order.voucherValidityMonths;
    if (validityMonths) {
      // Custom validity set on the treatment (e.g. 12 months for sale treatments)
      expires.setMonth(expires.getMonth() + validityMonths);
    } else {
      // Standard 3-year expiry
      expires.setFullYear(expires.getFullYear() + 3);
    }

    const voucherDoc = await writeClient.create({
      _type: "giftVoucher",
      code,
      sequenceNumber: nextSequenceNumber,
      voucherType: order.voucherType ?? "amount",
      amount: order.amount,
      purchaserName: order.customerName,
      purchaserFirstName: order.customerFirstName ?? undefined,
      purchaserEmail: order.customerEmail,
      recipientName: order.recipientName ?? undefined,
      recipientFirstName: order.recipientFirstName ?? undefined,
      recipientLastName: order.recipientLastName ?? undefined,
      recipientEmail: order.recipientEmail ?? undefined,
      message: order.giftMessage ?? undefined,
      treatmentName: order.treatmentName ?? undefined,
      treatmentDescription: order.treatmentDescription ?? undefined,
      treatmentDuration: order.treatmentDuration ?? undefined,
      status: "unredeemed",
      stripePaymentIntentId,
      stripeChargeId: stripeChargeId ?? undefined,
      purchasedAt: new Date().toISOString(),
      expiresAt: expires.toISOString().slice(0, 10),
    });

    await writeClient
      .patch(sanityOrderId)
      .set({
        status: "completed",
        stripePaymentIntentId,
        billingAddress: billingAddress ?? undefined,
        giftVoucher: { _type: "reference", _ref: voucherDoc._id },
      })
      .commit();
  } else {
    await writeClient
      .patch(sanityOrderId)
      .set({ 
        status: "completed",
        stripePaymentIntentId,
        billingAddress: billingAddress ?? undefined,
      })
      .commit();
  }

  // Upsert a lightweight customer record for the admin/customer database view.
  const existingCustomer = await writeClient.fetch(
    `*[_type == "customer" && email == $email][0]`,
    { email: order.customerEmail }
  );

  if (existingCustomer) {
    await writeClient
      .patch(existingCustomer._id)
      .set({ 
        lastPurchaseAt: new Date().toISOString(),
        address: billingAddress ?? existingCustomer.address ?? undefined,
      })
      .inc({ totalSpent: order.amount })
      .commit();
  } else {
    await writeClient.create({
      _type: "customer",
      name: order.customerName,
      email: order.customerEmail,
      address: billingAddress ?? undefined,
      firstPurchaseAt: new Date().toISOString(),
      lastPurchaseAt: new Date().toISOString(),
      totalSpent: order.amount,
    });
  }

  if (code) {
    try {
      await sendVoucherEmail({
        to: order.customerEmail,
        recipientEmail: order.recipientEmail ?? undefined,
        purchaserName: order.customerName,
        purchaserFirstName: order.customerFirstName ?? undefined,
        recipientName: order.recipientName ?? undefined,
        code,
        itemLabel: order.itemName,
        amount: order.amount,
        message: order.giftMessage ?? undefined,
        treatmentDescription: order.treatmentDescription ?? undefined,
        treatmentDuration: order.treatmentDuration ?? undefined,
      });
      await writeClient.patch(sanityOrderId).set({ emailSent: true }).commit();
    } catch (emailErr) {
      // Payment already succeeded and the voucher is recorded — don't fail
      // the request over email delivery. Jane can resend manually from Studio.
      console.error("Voucher email failed to send", emailErr);
    }
  }

  return { order, code };
}
