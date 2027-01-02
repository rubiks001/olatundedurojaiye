import { NextResponse } from "next/server";
import { addReader, confirmMail, makeToken, quotaLeft, readToken, send } from "@/lib/mail";
import { clientKey, EMAIL_RE, rateLimited } from "@/lib/rate-limit";
import { site } from "@/lib/site";

/**
 * The Solve sign-up. The address gets a mail with a link, and joins the list only after its owner presses the button there.
 * The answer never says whether an address is on the list already.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ status: "bad" }, { status: 400 });
  if (body.website) return NextResponse.json({ status: "pending" }); // honeypot
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
  if (!EMAIL_RE.test(email)) return NextResponse.json({ status: "bad" }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ status: "consent" }, { status: 400 });
  if ((await rateLimited(`subscribe:${clientKey(req)}`)) || (await rateLimited(`subscribe-to:${email}`))) return NextResponse.json({ status: "rate" }, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") return NextResponse.json({ status: "error" }, { status: 500 });
    console.info("[subscribe] Resend not configured; would ask:", email);
    return NextResponse.json({ status: "pending", dev: true });
  }
  if (!(await quotaLeft(key))) return NextResponse.json({ status: "full" }, { status: 503 });
  const home = process.env.NODE_ENV === "production" ? site.url : new URL(req.url).origin;
  const ok = await send(key, email, confirmMail(`${home}/the-solve/confirm?t=${await makeToken(key, email)}`));
  return ok ? NextResponse.json({ status: "pending" }) : NextResponse.json({ status: "error" }, { status: 502 });
}

/** The button on /the-solve/confirm. A button, since mail programs open links by themselves to check them. */
export async function PUT(req: Request) {
  const body = await req.json().catch(() => null);
  if (await rateLimited(`confirm:${clientKey(req)}`)) return NextResponse.json({ status: "rate" }, { status: 429 });
  const key = process.env.RESEND_API_KEY;
  const email = key ? await readToken(key, String(body?.token ?? "")) : null;
  if (!key || !email) return NextResponse.json({ status: "old" }, { status: 400 });
  return (await addReader(key, email)) ? NextResponse.json({ status: "done" }) : NextResponse.json({ status: "error" }, { status: 502 });
}
