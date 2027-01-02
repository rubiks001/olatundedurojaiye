/** Everything this site does with mail: what it sends, and who gets The Solve. All of it goes through Resend. */
const API = "https://api.resend.com", SITE = "https://rubiks.website";
/** Mail to this address is forwarded, so people can just answer. */
export const SENDER = "rubiks@rubiks.website";
/** The list "The Solve" in Resend. An issue is sent to it as a broadcast. */
export const SOLVE_LIST = "43afe198-1272-4eeb-9f78-18ece1a11dc5";
/** All products share 100 mails a day. This site stops here, so that the others can always send their sign-in codes. */
export const DAILY = 40;
const DAY = 864e5;

type Mail = { subject: string; text: string; html: string };

const call = (key: string, method: string, path: string, body?: unknown) =>
  fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

async function took(res: Response, what: string) {
  if (!res.ok) console.error(`[mail] ${what}: ${res.status}`);
  return res.ok;
}

export async function send(key: string, to: string, mail: Mail, answerTo?: string) {
  return took(await call(key, "POST", "/emails", { from: `Rubiks <${SENDER}>`, to: [to], ...mail, ...(answerTo ? { reply_to: answerTo } : {}) }), "send");
}

/** Whether this site may still send today. When the count can't be read, it may. */
export async function quotaLeft(key: string, now = Date.now()) {
  try {
    const res = await call(key, "GET", "/emails?limit=100");
    if (!res.ok) return true;
    const { data } = (await res.json()) as { data?: { from: string; created_at: string }[] };
    const since = now - DAY;
    return (data ?? []).filter((m) => m.from.includes(SENDER) && timeOf(m.created_at) > since).length < DAILY;
  } catch {
    return true;
  }
}
/** Resend writes "2027-01-02 09:00:00.5+00", which isn't a time everywhere. */
const timeOf = (said: string) => Date.parse(said.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00"));

/** Puts someone on The Solve's list, also if Resend knows them already or they left before. */
export async function addReader(key: string, email: string) {
  const made = await call(key, "POST", "/contacts", { email, unsubscribed: false, segments: [{ id: SOLVE_LIST }] });
  if (made.ok) return true;
  const at = `/contacts/${encodeURIComponent(email)}`;
  return (await took(await call(key, "PATCH", at, { unsubscribed: false }), "reader")) && took(await call(key, "POST", `${at}/segments/${SOLVE_LIST}`), "list");
}

// ---- The link that confirms an address ----
// It carries the address and its last day, locked with a key only the server has, so nothing has to be stored until someone confirms.

async function lockOf(secret: string) {
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`the-solve confirm ${secret}`));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function makeToken(secret: string, email: string, now = Date.now()) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const shut = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await lockOf(secret), new TextEncoder().encode(JSON.stringify([email, now + 7 * DAY])));
  return Buffer.concat([iv, new Uint8Array(shut)]).toString("base64url");
}
/** @return the address, or null for a link that is wrong or too old. */
export async function readToken(secret: string, token: string, now = Date.now()): Promise<string | null> {
  if (!/^[\w-]{40,800}$/.test(token)) return null;
  try {
    const all = Buffer.from(token, "base64url");
    const open = await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, await lockOf(secret), all.subarray(12));
    const [email, until] = JSON.parse(new TextDecoder().decode(open)) as [string, number];
    return now < until ? email : null;
  } catch {
    return null;
  }
}

// ---- What a mail looks like ----
// Mail programs know little of the web: tables hold it together, and every style is written where it is used.

const safe = (text: string) => text.replace(/[&<>"']/g, (sign) => `&#${sign.charCodeAt(0)};`);
const FONT = "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const STYLE = `:root{color-scheme:light dark;supported-color-schemes:light dark}
@media (prefers-color-scheme:dark){.page{background:#140b2b!important}.card{background:#211543!important;border-color:#34265e!important}.text{color:#f3effd!important}.quiet{color:#b8afd6!important}.raised{background:#34265e!important}.link{color:#a78bfa!important}.line{border-color:#34265e!important}}
@media (max-width:480px){.in{padding-left:22px!important;padding-right:22px!important}}`;
const paragraph = (text: string, more = "") => `<p class="text" style="margin:0 0 16px;${FONT};font-size:16px;line-height:1.6;color:#1a1033;${more}">${text}</p>`;
const quiet = (text: string, more = "") => `<p class="quiet" style="margin:0;${FONT};font-size:14px;line-height:1.55;color:#5b5470;${more}">${text}</p>`;
const link = (url: string, text: string) => `<a class="link" href="${url}" target="_blank" style="color:#7c3aed;text-decoration:underline">${text}</a>`;
const button = (url: string, text: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0"><tr><td align="center" bgcolor="#7c3aed" style="border-radius:12px;background:#7c3aed"><a href="${url}" target="_blank" style="display:inline-block;padding:14px 28px;${FONT};font-size:16px;font-weight:700;line-height:1.25;color:#fff;text-decoration:none">${text}</a></td></tr></table>`;

function letter({ brand, title, first, body, why }: { brand: string; title: string; first: string; body: string; why: string }) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${title}</title><style>${STYLE}</style></head>
<body class="page" style="margin:0;padding:0;background:#f3effd">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${first}</div>
<table class="page" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3effd" style="background:#f3effd"><tr><td align="center" style="padding:28px 12px">
<table class="card" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:560px;border:1px solid #e4dcf8;border-radius:18px;border-collapse:separate;overflow:hidden;background:#fff">
<tr><td class="in" bgcolor="#7c3aed" style="padding:18px 36px;background:#7c3aed"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td><a href="${SITE}" target="_blank"><img src="${SITE}/brand/rubiks-app-icon-512.png" width="56" height="56" alt="Rubiks" style="display:block;border:0"></a></td><td style="padding-left:12px;${FONT};font-size:22px;font-weight:800;color:#fff">${brand}</td></tr></table></td></tr>
<tr><td class="in" style="padding:32px 36px 28px"><h1 class="text" style="margin:0 0 14px;${FONT};font-size:27px;font-weight:800;line-height:1.2;color:#1a1033">${title}</h1>
${body}</td></tr>
<tr><td class="in line" style="padding:20px 36px 24px;border-top:1px solid #e4dcf8">
${quiet(why, "font-size:13px;margin-bottom:8px")}
${quiet(`${link(SITE, "rubiks.website")} &nbsp;·&nbsp; ${link(`${SITE}/privacy`, "Privacy")}`, "font-size:13px")}
</td></tr></table>
</td></tr></table></body></html>`;
}

export function confirmMail(url: string): Mail {
  const why = "You got this because someone typed this address on rubiks.website. If it wasn't you, ignore it and you won't hear from me again.";
  return {
    subject: "Confirm your email for The Solve",
    text: `One click left.\n\nOpen this link to get The Solve, my monthly email about what I built, what broke and what I learned:\n${url}\n\nThe link works for 7 days.\n\n--\n${why}\nRubiks: ${SITE}`,
    html: letter({
      brand: "The Solve",
      title: "One click left.",
      first: "Confirm your email to get The Solve, once a month.",
      body: paragraph("Confirm your email to get The Solve: one honest email a month about what I built, what broke and what I learned.") + button(url, "Confirm my email") + quiet("The link works for 7 days."),
      why,
    }),
  };
}

/** What the contact form sends me. */
export function messageMail({ about, name, email, message, subject = about }: { about: string; name: string; email: string; message: string; subject?: string }): Mail {
  return {
    subject,
    text: `${about}\nFrom: ${name} <${email}>\n\n${message}`,
    html: letter({
      brand: "Rubiks",
      title: safe(about),
      first: safe(message.slice(0, 120)),
      body: `${paragraph(`From <b>${safe(name)}</b> (${link(`mailto:${safe(email)}`, safe(email))})`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="raised" bgcolor="#f3effd" style="border-radius:12px;background:#f3effd;padding:18px 20px">${paragraph(safe(message), "margin:0;white-space:pre-wrap")}</td></tr></table>`,
      why: "Sent from the contact form on rubiks.website. Just answer this mail to reply.",
    }),
  };
}
