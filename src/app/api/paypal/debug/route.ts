import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const resendKey = (process.env.RESEND_API_KEY ?? "").trim();
  const fromEmail = (process.env.VOUCHER_FROM_EMAIL ?? "").trim();

  let resendDomains = "";
  let resendMe = "";

  try {
    // Check what domains are verified
    const domainsRes = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${resendKey}` },
      cache: "no-store",
    });
    const domainsData = await domainsRes.json();
    resendDomains = JSON.stringify(domainsData);
  } catch (e) {
    resendDomains = `error: ${String(e)}`;
  }

  try {
    // Check account info
    const meRes = await fetch("https://api.resend.com/emails", {
      method: "GET",
      headers: { Authorization: `Bearer ${resendKey}` },
      cache: "no-store",
    });
    resendMe = `status ${meRes.status}`;
  } catch (e) {
    resendMe = `error: ${String(e)}`;
  }

  return NextResponse.json({
    resendKeyLength: resendKey.length,
    resendKeyFirst8: resendKey.slice(0, 8),
    fromEmail,
    resendDomains,
    resendMe,
  });
}
