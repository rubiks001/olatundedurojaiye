import { NextResponse } from "next/server";
import { APPS, PROBLEM, TYPES, VERSION_RE } from "@/lib/contact";
import { clientKey, EMAIL_RE, rateLimited } from "@/lib/rate-limit";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ status: "bad" }, { status: 400 });

  // Honeypot: real people never see or fill this field. Pretend success so bots learn nothing.
  if (body.company) return NextResponse.json({ status: "sent" });

  if (await rateLimited(`contact:${clientKey(req)}`)) return NextResponse.json({ status: "rate" }, { status: 429 });

  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const type = String(body.type ?? "").trim();
  const app = type === PROBLEM && Object.hasOwn(APPS, String(body.app)) ? APPS[String(body.app)].name : "";
  const version = app && VERSION_RE.test(String(body.version)) ? ` ${body.version}` : "";
  const about = app ? `Problem with ${app}${version}` : type;
  // Problems start with the app's name, so that a mail filter can sort them.
  const subject = app ? `[${app}${version}] Problem from ${name}` : `[Rubiks site] ${about} — ${name}`;
  const message = String(body.message ?? "").trim().slice(0, 5000);
  if (!name || !message || !EMAIL_RE.test(email) || !TYPES.includes(type)) {
    return NextResponse.json({ status: "bad" }, { status: 400 });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] Resend not configured; message not sent:", { name, email, about, message });
      return NextResponse.json({ status: "sent", dev: true });
    }
    return NextResponse.json({ status: "server" }, { status: 500 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: CONTACT_FROM_EMAIL,
      to: [CONTACT_TO_EMAIL],
      reply_to: email,
      subject,
      text: `${about}\nFrom: ${name} <${email}>\n\n${message}`,
      html: `<p><strong>${esc(about)}</strong></p><p>From: ${esc(name)} &lt;${esc(email)}&gt;</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
    }),
  });

  if (!res.ok) {
    console.error("[contact] Resend error", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ status: "server" }, { status: 502 });
  }
  return NextResponse.json({ status: "sent" });
}
