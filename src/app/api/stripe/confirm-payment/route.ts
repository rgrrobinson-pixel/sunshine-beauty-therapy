import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { fulfillOrder } from "@/lib/fulfillOrder";

function getStripe() {
  const key = (process.env.STRIPE_SECRET_KEY ?? "").trim();
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(key);
}

export async function POST(req: NextRequest) {
  try {
    const { paymentIntentId, sanityOrderId } = await req.json();

    if (!paymentIntentId || !sanityOrderId) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    const stripe = getStripe();
    // Verify payment succeeded with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return NextResponse.json({ error: "Payment not yet confirmed." }, { status: 400 });
    }

    // Fulfill the order (creates voucher in Sanity, sends emails)
    const { code } = await fulfillOrder(sanityOrderId, paymentIntentId);

    return NextResponse.json({ code });
  } catch (err: any) {
    console.error("Stripe confirm-payment error:", err);
    return NextResponse.json({ error: err.message ?? "Could not complete payment." }, { status: 500 });
  }
}
