"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "");

type Treatment = { _id: string; name: string; price: string; duration?: string; description?: string };

// Inner form rendered inside <Elements>
function CheckoutForm({
  sanityOrderId,
  clientSecret,
  purchaserEmail,
  onSuccess,
  onError,
}: {
  sanityOrderId: string;
  clientSecret: string;
  purchaserEmail: string;
  onSuccess: (code: string) => void;
  onError: (msg: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    onError("");

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      onError("Card form not loaded. Please refresh and try again.");
      setProcessing(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: cardElement,
          billing_details: { email: purchaserEmail },
        },
      }
    );

    if (error) {
      onError(error.message ?? "Payment failed. Please try again.");
      setProcessing(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      const res = await fetch("/api/stripe/confirm-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentIntentId: paymentIntent.id,
          sanityOrderId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error ?? "Payment succeeded but voucher could not be issued. Please contact Jane.");
        setProcessing(false);
        return;
      }
      onSuccess(data.code ?? "");
    } else {
      onError("Payment was not completed. Please try again.");
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-[#ddd8ce] px-4 py-3 bg-white">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: "14px",
                color: "#2c4234",
                fontFamily: "Work Sans, sans-serif",
                "::placeholder": { color: "#8a8880" },
              },
              invalid: { color: "#e53e3e" },
            },
            hidePostalCode: true,
          }}
        />
      </div>
      <div className="flex items-center justify-center gap-2 text-xs text-[#8a8880]">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-[#4d7355]" viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
        </svg>
        <span>256-bit encrypted · Secure payment by</span>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 25" className="h-4 w-auto" aria-label="Stripe">
          <path d="M59.64 14.28h-8.06c.19 1.93 1.6 2.55 3.2 2.55 1.64 0 2.96-.37 4.05-.95v3.32a8.33 8.33 0 01-4.56 1.1c-4.01 0-6.83-2.5-6.83-7.48 0-4.19 2.39-7.52 6.3-7.52 3.92 0 5.96 3.28 5.96 7.5 0 .4-.04 1.26-.06 1.48zm-5.92-5.62c-1.03 0-2.17.73-2.17 2.58h4.23c0-1.85-1.07-2.58-2.06-2.58zM40.95 20.3c-1.44 0-2.32-.6-2.9-1.04l-.02 4.63-4.12.87V5.57h3.76l.08 1.02a4.7 4.7 0 013.23-1.29c2.9 0 5.62 2.6 5.62 7.4 0 5.23-2.7 7.6-5.65 7.6zM40 8.95c-.95 0-1.54.34-1.97.81l.02 6.12c.4.44.98.78 1.95.78 1.52 0 2.54-1.65 2.54-3.87 0-2.15-1.04-3.84-2.54-3.84zM28.24 5.57h4.13v14.44h-4.13V5.57zm0-4.7L32.37 0v3.36l-4.13.88V.87zm-4.32 9.35v9.79H19.8V5.57h3.7l.12 1.22c1-1.77 3.07-1.41 3.62-1.22v3.79c-.52-.17-2.29-.43-3.32.86zm-8.55 4.72c0 2.43 2.6 1.68 3.12 1.46v3.36c-.55.3-1.54.54-2.89.54a4.15 4.15 0 01-4.27-4.24l.01-13.17 4.02-.86v3.54h3.14V9.1h-3.13v5.85zm-4.91.7c0 2.97-2.31 4.66-5.73 4.66a11.2 11.2 0 01-4.46-.93v-3.93c1.38.75 3.1 1.31 4.46 1.31.92 0 1.53-.24 1.53-1C6.26 13.77 0 14.51 0 9.95 0 7.04 2.28 5.3 5.62 5.3c1.5 0 2.99.38 4.46.93v3.87a9.23 9.23 0 00-4.46-1.22c-.86 0-1.4.24-1.4.9 0 1.97 6.2 1.15 6.2 6.06z" fill="#635bff"/>
        </svg>
      </div>
      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full bg-[#4d7355] hover:bg-[#3d5e44] disabled:opacity-50 text-white font-semibold py-3 px-6 rounded-full transition-colors text-sm"
      >
        {processing ? "Processing…" : "Pay securely"}
      </button>
    </form>
  );
}

export default function GiftVoucherPurchase({
  treatments,
  initialOpen = false,
  initialVoucherType = "amount",
  initialTreatmentId,
}: {
  treatments: Treatment[];
  initialOpen?: boolean;
  initialVoucherType?: "treatment" | "amount";
  initialTreatmentId?: string;
}) {
  const [open, setOpen] = useState(initialOpen);
  const [voucherType, setVoucherType] = useState<"treatment" | "amount">(initialVoucherType);
  const [treatmentId, setTreatmentId] = useState(initialTreatmentId ?? (treatments[0]?._id ?? ""));
  const [amount, setAmount] = useState(100); // default $100, minimum $20

  // Purchaser fields
  const [purchaserFirstName, setPurchaserFirstName] = useState("");
  const [purchaserLastName, setPurchaserLastName] = useState("");
  const [purchaserEmail, setPurchaserEmail] = useState("");

  // Recipient fields
  const [recipientFirstName, setRecipientFirstName] = useState("");
  const [recipientLastName, setRecipientLastName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [sendToRecipient, setSendToRecipient] = useState(false);

  // Message
  const [message, setMessage] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [sanityOrderId, setSanityOrderId] = useState<string | null>(null);
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  const purchaserName = `${purchaserFirstName.trim()} ${purchaserLastName.trim()}`.trim();
  const recipientName = `${recipientFirstName.trim()} ${recipientLastName.trim()}`.trim();
  const canPay = purchaserFirstName.trim() && purchaserLastName.trim() && purchaserEmail.trim();

  const handleProceedToPayment = async () => {
    setError(null);
    setLoadingCheckout(true);
    try {
      const res = await fetch("/api/stripe/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          voucherType,
          treatmentId: voucherType === "treatment" ? treatmentId : undefined,
          amount: voucherType === "amount" ? amount : undefined,
          purchaserName,
          purchaserFirstName: purchaserFirstName.trim(),
          purchaserLastName: purchaserLastName.trim(),
          purchaserEmail,
          recipientName: recipientName || undefined,
          recipientFirstName: recipientFirstName.trim() || undefined,
          recipientLastName: recipientLastName.trim() || undefined,
          recipientEmail: sendToRecipient ? recipientEmail.trim() : undefined,
          sendToRecipient,
          message: message.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not start checkout.");
        return;
      }
      setClientSecret(data.clientSecret);
      setSanityOrderId(data.sanityOrderId);
    } catch {
      setError("Could not start checkout. Please try again.");
    } finally {
      setLoadingCheckout(false);
    }
  };

  if (successCode) {
    return (
      <div className="mt-8 rounded-2xl border border-[#c8d8c8] bg-[#f0f6f0] p-8 text-center">
        <div className="text-[#4d7355] text-4xl mb-3">✓</div>
        <p className="font-serif text-xl text-[#2c4234]">Voucher purchased successfully</p>
        <p className="mt-2 text-sm text-[#5a5850]">Your voucher code is</p>
        <p className="mt-2 font-mono text-2xl font-bold tracking-widest text-[#2c4234] bg-white border border-[#c8d8c8] rounded-xl px-6 py-3 inline-block">
          {successCode}
        </p>
        <div className="mt-4 text-sm text-[#5a5850] space-y-1">
          <p>A copy has been emailed to <strong>{purchaserEmail}</strong>.</p>
          {sendToRecipient && recipientEmail && (
            <p>The voucher has also been sent directly to <strong>{recipientEmail}</strong>.</p>
          )}
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-8 inline-flex items-center justify-center bg-[#4d7355] hover:bg-[#3d5e44] text-white font-semibold px-7 py-3 rounded-full transition-colors text-sm"
      >
        Purchase a Gift Certificate
      </button>
    );
  }

  return (
    <div className="mt-4 rounded-2xl border border-[#e8e2d9] bg-white p-6 shadow-sm space-y-6">

      {/* Voucher type toggle */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#8a8880] mb-2">Voucher type</p>
        <div className="flex gap-3 text-sm">
          <button
            className={`rounded-full px-4 py-1.5 border font-medium transition-colors ${
              voucherType === "amount"
                ? "bg-[#4d7355] text-white border-[#4d7355]"
                : "border-[#ddd8ce] text-[#5a5850] hover:border-[#4d7355]"
            }`}
            onClick={() => { setVoucherType("amount"); setClientSecret(null); }}
          >
            Dollar value
          </button>
          <button
            className={`rounded-full px-4 py-1.5 border font-medium transition-colors ${
              voucherType === "treatment"
                ? "bg-[#4d7355] text-white border-[#4d7355]"
                : "border-[#ddd8ce] text-[#5a5850] hover:border-[#4d7355]"
            }`}
            onClick={() => { setVoucherType("treatment"); setClientSecret(null); }}
          >
            Specific treatment
          </button>
        </div>
      </div>

      {/* Amount or treatment */}
      {!clientSecret && (
        voucherType === "amount" ? (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-[#8a8880] mb-1">
              Amount (A$)
            </label>
            <input
              type="number"
              min={20}
              max={1000}
              step={5}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
            />
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-[#8a8880] mb-1">
              Treatment
            </label>
            <select
              value={treatmentId}
              onChange={(e) => setTreatmentId(e.target.value)}
              className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
            >
              {treatments.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} — {t.price}
                </option>
              ))}
            </select>
          </div>
        )
      )}

      {/* Divider */}
      {!clientSecret && <div className="border-t border-[#f0ece6]" />}

      {/* Purchaser details */}
      {!clientSecret && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8a8880] mb-3">Your details</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#5a5850] mb-1">First name <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={purchaserFirstName}
                onChange={(e) => setPurchaserFirstName(e.target.value)}
                className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5a5850] mb-1">Last name <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={purchaserLastName}
                onChange={(e) => setPurchaserLastName(e.target.value)}
                className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#5a5850] mb-1">Your email <span className="text-red-400">*</span></label>
              <input
                type="email"
                value={purchaserEmail}
                onChange={(e) => setPurchaserEmail(e.target.value)}
                placeholder="You will always receive a copy of the voucher"
                className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Divider */}
      {!clientSecret && <div className="border-t border-[#f0ece6]" />}

      {/* Recipient details */}
      {!clientSecret && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8a8880] mb-3">Recipient details</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#5a5850] mb-1">Recipient first name</label>
              <input
                type="text"
                value={recipientFirstName}
                onChange={(e) => setRecipientFirstName(e.target.value)}
                className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5a5850] mb-1">Recipient last name</label>
              <input
                type="text"
                value={recipientLastName}
                onChange={(e) => setRecipientLastName(e.target.value)}
                className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={sendToRecipient}
                onChange={(e) => setSendToRecipient(e.target.checked)}
                className="mt-0.5 rounded border-[#ddd8ce] text-[#4d7355] focus:ring-[#4d7355]"
              />
              <span className="text-sm text-[#5a5850]">
                Send the voucher directly to the recipient&apos;s email
                <span className="block text-xs text-[#8a8880] mt-0.5">
                  You will always receive a copy regardless
                </span>
              </span>
            </label>

            {sendToRecipient && (
              <div className="mt-3">
                <label className="block text-xs text-[#5a5850] mb-1">Recipient email <span className="text-red-400">*</span></label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Divider */}
      {!clientSecret && <div className="border-t border-[#f0ece6]" />}

      {/* Personal message */}
      {!clientSecret && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-widest text-[#8a8880] mb-1">
            Personal message (optional)
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Add a heartfelt note to appear on the voucher…"
            className="w-full rounded-lg border border-[#ddd8ce] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7355]"
          />
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      {/* Payment */}
      <div className="border-t border-[#f0ece6] pt-4">
        {!canPay && !clientSecret ? (
          <p className="text-sm text-[#8a8880]">
            Please fill in your first name, last name and email to continue.
          </p>
        ) : !clientSecret ? (
          <button
            onClick={handleProceedToPayment}
            disabled={loadingCheckout}
            className="w-full bg-[#4d7355] hover:bg-[#3d5e44] disabled:opacity-50 text-white font-semibold py-3 px-6 rounded-full transition-colors text-sm"
          >
            {loadingCheckout ? "Preparing checkout…" : "Proceed to payment"}
          </button>
        ) : (
          <div className="space-y-4">
            {/* Order summary shown at payment step */}
            <div className="bg-[#f6f3ee] rounded-lg px-4 py-3 text-sm text-[#2c4234]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8a8880] mb-2">Order summary</p>
              {voucherType === "treatment" ? (() => {
                const t = treatments.find(t => t._id === treatmentId);
                return t ? (
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    {t.duration && <p className="text-xs text-[#8a8880]">{t.duration}</p>}
                    <p className="font-bold text-[#4d7355] mt-1">{t.price}</p>
                  </div>
                ) : null;
              })() : (
                <div>
                  <p className="font-semibold">Gift Voucher</p>
                  <p className="font-bold text-[#4d7355] mt-1">A${amount.toFixed(2)}</p>
                </div>
              )}
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8a8880]">Payment details</p>
            <Elements
              stripe={stripePromise}
              options={{ clientSecret }}
            >
              <CheckoutForm
                sanityOrderId={sanityOrderId!}
                clientSecret={clientSecret!}
                purchaserEmail={purchaserEmail}
                onSuccess={(code) => setSuccessCode(code)}
                onError={(msg) => setError(msg)}
              />
            </Elements>
            <button
              onClick={() => { setClientSecret(null); setSanityOrderId(null); setError(null); }}
              className="text-sm text-[#8a8880] hover:text-[#4d7355] underline"
            >
              ← Back to voucher details
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
