import { NextResponse } from "next/server";
import { clientKey, EMAIL_RE, rateLimited } from "@/lib/rate-limit";

/**
 * The Solve sign-up via Kit (ConvertKit). Double opt-in is handled by Kit:
 * turn on "Send incentive email" for the form, and set its confirmation
 * redirect to https://<your domain>/the-solve/confirmed.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ status: "bad" }, { status: 400 });
  if (body.website) return NextResponse.json({ status: "pending" }); // honeypot
  if (await rateLimited(`subscribe:${clientKey(req)}`)) return NextResponse.json({ status: "rate" }, { status: 429 });

  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
  if (!EMAIL_RE.test(email)) return NextResponse.json({ status: "bad" }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ status: "consent" }, { status: 400 });

  const { KIT_API_KEY, KIT_FORM_ID } = process.env;
  if (!KIT_API_KEY || !KIT_FORM_ID) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[subscribe] Kit not configured; would subscribe:", email);
      return NextResponse.json({ status: "pending", dev: true });
    }
    return NextResponse.json({ status: "error" }, { status: 500 });
  }

  const res = await fetch(`https://api.convertkit.com/v3/forms/${encodeURIComponent(KIT_FORM_ID)}/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: KIT_API_KEY, email }),
  });
  if (!res.ok) {
    console.error("[subscribe] Kit error", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ status: "error" }, { status: 502 });
  }
  const data = await res.json().catch(() => ({}));
  const state = data?.subscription?.state;
  return NextResponse.json({ status: state === "active" ? "taken" : "pending" });
}
