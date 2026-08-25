import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const clientId = process.env.PAYPAL_CLIENT_ID ?? "";
  const secret = process.env.PAYPAL_CLIENT_SECRET ?? "";
  const env = process.env.PAYPAL_ENV ?? "";

  // Test auth directly
  const auth = Buffer.from(`${clientId}:${secret}`).toString("base64");
  let paypalResult = "";
  try {
    const res = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      cache: "no-store",
    });
    const data = await res.json();
    paypalResult = res.ok ? `OK - app_id: ${data.app_id}` : `FAIL ${res.status}: ${JSON.stringify(data)}`;
  } catch (e) {
    paypalResult = `EXCEPTION: ${String(e)}`;
  }

  return NextResponse.json({
    clientIdLength: clientId.length,
    clientIdFirst10: clientId.slice(0, 10),
    clientIdLast5: clientId.slice(-5),
    secretLength: secret.length,
    secretFirst5: secret.slice(0, 5),
    secretLast5: secret.slice(-5),
    paypalEnv: env,
    paypalAuthTest: paypalResult,
  });
}
