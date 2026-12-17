// Sends the voucher confirmation email via Resend's HTTP API directly
// (no SDK dependency needed — keeps the bundle small).

export async function sendVoucherEmail(params: {
  to: string;               // always the buyer's email
  recipientEmail?: string;  // if set, also send to recipient
  purchaserName: string;
  purchaserFirstName?: string;
  recipientName?: string;
  code: string;
  itemLabel: string;
  amount: number;
  message?: string;
  treatmentDescription?: string;
  treatmentDuration?: string;
}) {
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  const fromAddress = (process.env.VOUCHER_FROM_EMAIL ?? "onboarding@resend.dev").trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const isCashVoucher = params.itemLabel.includes("A$");
  const displayValue = isCashVoucher
    ? `A$${params.amount.toFixed(2)}`
    : params.itemLabel.replace("Gift Voucher — ", "");
  const valueLabel = isCashVoucher ? "Certificate Value" : "Selected Treatment";
  const secondaryValueHtml = isCashVoucher
    ? ""
    : `<p style="margin: 6px 0 0; font-size: 13px; color: #8a8880;">Valued at A$${params.amount.toFixed(2)}</p>`;

  const expiryDate = new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000)
    .toLocaleDateString("en-AU", { day: "2-digit", month: "long", year: "numeric" });

  function buildHtml(forRecipient: boolean) {
    return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f6f3ee;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;background-color:#f6f3ee;padding:24px 16px;">

  <!-- Hero image -->
  <div style="border-radius:8px 8px 0 0;overflow:hidden;max-height:220px;">
    <img src="https://sunshine-beauty-therapy.vercel.app/gift-voucher-ribbon.png"
         alt="Sunshine Beauty Therapy Gift Voucher"
         width="600"
         style="display:block;width:100%;max-width:600px;height:220px;object-fit:cover;object-position:center 60%;" />
  </div>

  <!-- Main card -->
  <div style="background-color:#ffffff;border:1px solid #e2ded5;border-top:none;border-radius:0 0 8px 8px;padding:36px 32px;text-align:center;">

    <!-- Business name -->
    <p style="margin:0 0 2px;font-size:11px;letter-spacing:0.25em;text-transform:uppercase;color:#8a8880;">Sunshine Coast</p>
    <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:normal;color:#2c4234;margin:4px 0 8px;letter-spacing:0.04em;">Sunshine Beauty Therapy</h1>
    <div style="width:48px;height:1px;background-color:#c49a3a;margin:0 auto 10px;"></div>
    <p style="margin:0 0 28px;font-size:12px;letter-spacing:0.3em;text-transform:uppercase;color:#c49a3a;font-weight:600;">Gift Voucher</p>

    <!-- Certificate border box -->
    <div style="border:3px double #c49a3a;padding:28px 24px;background-color:#fdfcfa;margin-bottom:28px;">

      <!-- To / From -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <tr>
          <td style="text-align:left;vertical-align:top;width:50%;">
            <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.15em;color:#8a8880;display:block;margin-bottom:3px;">To</span>
            <span style="font-family:Georgia,serif;font-size:17px;font-style:italic;color:#2c4234;">${params.recipientName || "Valued Guest"}</span>
          </td>
          <td style="text-align:right;vertical-align:top;width:50%;">
            <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.15em;color:#8a8880;display:block;margin-bottom:3px;">With love from</span>
            <span style="font-family:Georgia,serif;font-size:17px;font-style:italic;color:#2c4234;">${params.purchaserName}</span>
          </td>
        </tr>
      </table>

      <!-- Divider -->
      <div style="border-top:1px solid #e8e3db;margin:0 0 20px;"></div>

      <!-- Gift description -->
      <div style="margin-bottom:20px;">
        <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.15em;color:#8a8880;display:block;margin-bottom:6px;">Gift of</span>
        <p style="font-family:Georgia,serif;font-size:20px;color:#2c4234;font-weight:bold;margin:0 0 4px;">${displayValue}</p>
        ${params.treatmentDuration ? `<p style="margin:4px 0 0;font-size:13px;color:#c49a3a;font-weight:600;">${params.treatmentDuration}</p>` : ""}
        ${secondaryValueHtml}
        ${params.treatmentDescription ? `<p style="font-size:13px;color:#5a5850;line-height:1.6;margin:10px 0 0;">${params.treatmentDescription}</p>` : ""}
      </div>

      <!-- Personal message -->
      ${params.message ? `
      <div style="margin:20px 0;padding:14px 18px;background-color:#f6f3ee;border-left:3px solid #c49a3a;text-align:left;">
        <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.15em;color:#8a8880;display:block;margin-bottom:6px;">Personal message</span>
        <p style="font-family:Georgia,serif;font-size:15px;font-style:italic;color:#4a4842;line-height:1.7;margin:0;">&ldquo;${params.message}&rdquo;</p>
      </div>` : ""}

      <!-- Voucher code -->
      <div style="background-color:#f6f3ee;border:1px dashed #c49a3a;border-radius:4px;padding:14px 20px;margin-top:20px;display:inline-block;">
        <span style="font-size:9px;text-transform:uppercase;letter-spacing:0.2em;color:#8a8880;display:block;margin-bottom:4px;">Voucher Code</span>
        <span style="font-family:'Courier New',Courier,monospace;font-size:26px;font-weight:bold;color:#2c4234;letter-spacing:0.12em;">${params.code}</span>
      </div>

      <!-- Expiry -->
      <p style="margin:16px 0 0;font-size:12px;color:#8a8880;">Expiry date: <strong style="color:#2c4234;">${expiryDate}</strong></p>

    </div>

    <!-- Redemption -->
    <p style="font-size:13px;color:#5a5850;line-height:1.6;margin:0 0 6px;">
      To book, quote code <strong>${params.code}</strong> when contacting Jane by phone, SMS or email.
    </p>

    <!-- Contact details -->
    <div style="margin:20px 0;padding:18px;background-color:#f6f3ee;border-radius:6px;font-size:13px;color:#4a4842;line-height:1.8;">
      <strong style="display:block;color:#2c4234;margin-bottom:4px;">Sunshine Beauty Therapy</strong>
      14 Brindabella Ave, Peregian Springs QLD 4573<br>
      Ph: <a href="tel:0416144999" style="color:#4d7355;text-decoration:none;">0416 144 999</a> &nbsp;|&nbsp;
      Email: <a href="mailto:jane@sunshinebeautytherapy.com.au" style="color:#4d7355;text-decoration:none;">jane@sunshinebeautytherapy.com.au</a><br>
      <a href="https://www.sunshinebeautytherapy.com.au" style="color:#4d7355;text-decoration:none;">www.sunshinebeautytherapy.com.au</a>
    </div>

    <!-- Cancellation policy -->
    <div style="margin:0 0 20px;padding:14px 20px;background-color:#fff8ee;border:2px solid #c49a3a;border-radius:6px;text-align:left;">
      <p style="margin:0 0 4px;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#c49a3a;font-weight:700;">Important — Cancellation Policy</p>
      <p style="margin:0;font-size:13px;color:#2c4234;line-height:1.6;font-weight:600;">
        Appointments must be cancelled with at least 72 hours notice to retain the full value of this voucher.
      </p>
    </div>

    ${forRecipient ? "" : `
    <!-- Buyer receipt note -->
    <div style="padding:12px 20px;background-color:#eef4ee;border-radius:4px;font-size:12px;color:#4d7355;">
      This is your payment confirmation and voucher copy.${ params.recipientEmail ? ` A copy has also been sent to ${params.recipientEmail}.` : ""}
    </div>`}

  </div>
</div>
</body>
</html>`;
  }

  // Determine recipients
  // Buyer always gets a copy
  const toAddresses: string[] = [params.to];

  // If sending to recipient separately, add their email
  if (params.recipientEmail && params.recipientEmail !== params.to) {
    toAddresses.push(params.recipientEmail);
  }

  // Send one email to buyer, one to recipient (if different address)
  const sends: Promise<any>[] = [];

  // Always send to buyer
  sends.push(
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.to],
        subject: `Your Sunshine Beauty Therapy gift voucher — ${params.code}`,
        html: buildHtml(false),
      }),
    }).then(async (r) => {
      if (!r.ok) throw new Error(`Resend buyer send failed: ${r.status} ${await r.text()}`);
      return r.json();
    })
  );

  // Send to recipient if different email
  if (params.recipientEmail && params.recipientEmail !== params.to) {
    sends.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [params.recipientEmail],
          subject: `You have received a Sunshine Beauty Therapy gift voucher`,
          html: buildHtml(true),
        }),
      }).then(async (r) => {
        if (!r.ok) throw new Error(`Resend recipient send failed: ${r.status} ${await r.text()}`);
        return r.json();
      })
    );
  }

  // Always send vendor notification to jane@sunshinebeautytherapy.com.au
  const vendorEmail = "jane@sunshinebeautytherapy.com.au";
  sends.push(
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [vendorEmail],
        subject: `New voucher sale — ${params.code} (A$${params.amount.toFixed(2)})`,
        html: `
          <div style="font-family: Helvetica Neue, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; color: #333;">
            <h2 style="color: #2c4234; margin-bottom: 4px;">New Gift Voucher Sold</h2>
            <p style="margin: 0 0 20px; color: #8a8880; font-size: 13px;">Sunshine Beauty Therapy — Voucher Notification</p>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6; color: #8a8880; width: 140px;">Voucher Code</td><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6; font-weight: bold; font-family: monospace; font-size: 16px;">${params.code}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6; color: #8a8880;">Amount</td><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6;">A$${params.amount.toFixed(2)}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6; color: #8a8880;">For</td><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6;">${params.itemLabel}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6; color: #8a8880;">Purchased by</td><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6;">${params.purchaserName} (${params.to})</td></tr>
              ${params.recipientName ? `<tr><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6; color: #8a8880;">Recipient</td><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6;">${params.recipientName}${params.recipientEmail ? ` (${params.recipientEmail})` : ""}</td></tr>` : ""}
              ${params.message ? `<tr><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6; color: #8a8880;">Message</td><td style="padding: 8px 0; border-bottom: 1px solid #f0ece6; font-style: italic;">${params.message}</td></tr>` : ""}
            </table>
            <p style="margin-top: 24px; font-size: 12px; color: #8a8880;">View this voucher in your <a href="https://sunshine-beauty-therapy.vercel.app/admin" style="color: #4d7355;">admin dashboard</a>.</p>
          </div>
        `,
      }),
    }).then(async (r) => {
      if (!r.ok) console.error(`Vendor notification failed: ${r.status} ${await r.text()}`);
      return r.json().catch(() => ({}));
    })
  );

  const results = await Promise.allSettled(sends);
  // If buyer email failed, throw — that's the critical one
  if (results[0].status === "rejected") throw results[0].reason;
  // Recipient and vendor email failures are logged but don't fail the transaction
  if (results[1]?.status === "rejected") {
    console.error("Recipient email failed:", results[1].reason);
  }
  if (results[2]?.status === "rejected") {
    console.error("Vendor notification failed:", results[2].reason);
  }

  return results;
}
