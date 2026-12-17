import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { writeClient } from "@/lib/sanityWriteClient";

function getStripe() {
  const key = (process.env.STRIPE_SECRET_KEY ?? "").trim();
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(key);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      voucherType,
      treatmentId,
      amount,
      purchaserName,
      purchaserFirstName,
      purchaserLastName,
      purchaserEmail,
      recipientName,
      recipientFirstName,
      recipientLastName,
      recipientEmail,
      sendToRecipient,
      message,
    } = body;

    // Validate
    if (!purchaserEmail || !purchaserFirstName || !purchaserLastName) {
      return NextResponse.json({ error: "Missing required purchaser details." }, { status: 400 });
    }

    // Resolve treatment if needed
    let resolvedAmount = amount;
    let itemName = `Gift Voucher — A$${Number(amount).toFixed(2)}`;
    let treatmentName: string | undefined;
    let treatmentDescription: string | undefined;
    let treatmentDuration: string | undefined;
    let voucherValidityMonths: number | undefined;

    if (voucherType === "treatment" && treatmentId) {
      const treatment = await writeClient.fetch(
        `*[_type == "treatment" && _id == $id][0]{ name, price, description, duration, voucherValidityMonths }`,
        { id: treatmentId }
      );
      if (!treatment) {
        return NextResponse.json({ error: "Treatment not found." }, { status: 400 });
      }
      resolvedAmount = Number(String(treatment.price).replace(/[^0-9.]/g, ""));
      treatmentName = treatment.name;
      treatmentDescription = treatment.description;
      treatmentDuration = treatment.duration;
      voucherValidityMonths = treatment.voucherValidityMonths ?? undefined;
      itemName = `Gift Voucher — ${treatment.name}`;
    }

    if (!resolvedAmount || resolvedAmount < 20) {
      return NextResponse.json({ error: "Amount must be at least $20." }, { status: 400 });
    }

    // Create a pending order in Sanity first
    const orderDoc = await writeClient.create({
      _type: "order",
      orderType: "voucher",
      voucherType: voucherType ?? "amount",
      status: "pending",
      amount: resolvedAmount,
      itemName,
      treatmentName: treatmentName ?? undefined,
      treatmentDescription: treatmentDescription ?? undefined,
      treatmentDuration: treatmentDuration ?? undefined,
      voucherValidityMonths: voucherValidityMonths ?? undefined,
      customerName: purchaserName,
      customerFirstName: purchaserFirstName,
      customerLastName: purchaserLastName,
      customerEmail: purchaserEmail,
      recipientName: recipientName ?? undefined,
      recipientFirstName: recipientFirstName ?? undefined,
      recipientLastName: recipientLastName ?? undefined,
      recipientEmail: sendToRecipient ? (recipientEmail ?? undefined) : undefined,
      giftMessage: message ?? undefined,
      createdAt: new Date().toISOString(),
    });

    const stripe = getStripe();
    // Create Stripe PaymentIntent (amount in cents)
    // Restrict to card only — no Klarna, Zip, or other BNPL methods
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(resolvedAmount * 100),
      currency: "aud",
      payment_method_types: ["card"],
      metadata: {
        sanityOrderId: orderDoc._id,
        purchaserEmail,
        voucherType: voucherType ?? "amount",
      },
      receipt_email: purchaserEmail,
      description: itemName,
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      sanityOrderId: orderDoc._id,
      voucherMeta: {
        voucherType,
        treatmentId,
        amount: resolvedAmount,
        itemName,
        treatmentName,
        treatmentDescription,
        treatmentDuration,
        purchaserName,
        purchaserFirstName,
        purchaserLastName,
        purchaserEmail,
        recipientName,
        recipientFirstName,
        recipientLastName,
        recipientEmail: sendToRecipient ? recipientEmail : undefined,
        sendToRecipient,
        message,
      },
    });
  } catch (err: any) {
    console.error("Stripe create-payment-intent error:", err);
    return NextResponse.json({ error: err.message ?? "Could not start checkout." }, { status: 500 });
  }
}
