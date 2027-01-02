import test from "node:test";
import assert from "node:assert/strict";
import { DAILY, SENDER, SOLVE_LIST, addReader, confirmMail, makeToken, messageMail, quotaLeft, readToken, send } from "../src/lib/mail.ts";

const DAY = 864e5, NOW = Date.UTC(2027, 0, 2, 12);
/** Stands in for Resend: `answers` is a list of [status, body], given out in order. */
async function withResend(answers, run) {
  const calls = [], real = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url).replace("https://api.resend.com", ""), method: init.method ?? "GET", key: init.headers.Authorization, body: init.body ? JSON.parse(init.body) : undefined });
    const [status, body] = answers.shift() ?? [200, {}];
    return new Response(JSON.stringify(body ?? {}), { status });
  };
  try { return { result: await run(), calls }; } finally { globalThis.fetch = real; }
}

test("a confirm link gives back the address it was made for", async () => {
  assert.equal(await readToken("key", await makeToken("key", "ada@example.org", NOW), NOW + DAY), "ada@example.org");
});
test("a confirm link stops working after seven days", async () => {
  const token = await makeToken("key", "ada@example.org", NOW);
  assert.equal(await readToken("key", token, NOW + 7 * DAY - 1000), "ada@example.org");
  assert.equal(await readToken("key", token, NOW + 7 * DAY + 1000), null);
});
test("a changed, foreign or empty confirm link is refused", async () => {
  const token = await makeToken("key", "ada@example.org", NOW);
  const changed = token.slice(0, 20) + (token[20] === "A" ? "B" : "A") + token.slice(21);
  for (const bad of [changed, "", "x", "%%%", "a".repeat(5000)]) assert.equal(await readToken("key", bad, NOW), null);
  assert.equal(await readToken("other key", token, NOW), null);
});
test("a confirm link doesn't show the address", async () => {
  const token = await makeToken("key", "ada@example.org", NOW);
  assert.match(token, /^[\w-]+$/);
  assert.ok(!Buffer.from(token, "base64url").toString("latin1").includes("ada"));
});

test("a confirmed reader lands on The Solve's list", async () => {
  const { result, calls } = await withResend([[201, { id: "1" }]], () => addReader("key", "ada@example.org"));
  assert.equal(result, true);
  assert.deepEqual(calls, [{ url: "/contacts", method: "POST", key: "Bearer key", body: { email: "ada@example.org", unsubscribed: false, segments: [{ id: SOLVE_LIST }] } }]);
});
test("someone Resend knows already, or who left before, is put back on the list", async () => {
  const { result, calls } = await withResend([[409, {}], [200, {}], [200, {}]], () => addReader("key", "a+b@example.org"));
  assert.equal(result, true);
  assert.deepEqual(calls.slice(1).map((c) => [c.method, c.url, c.body]), [
    ["PATCH", "/contacts/a%2Bb%40example.org", { unsubscribed: false }],
    ["POST", `/contacts/a%2Bb%40example.org/segments/${SOLVE_LIST}`, undefined],
  ]);
});
test("adding a reader says so when it fails", async () => {
  assert.equal((await withResend([[500], [500], [500]], () => addReader("key", "ada@example.org"))).result, false);
});

const sent = (n, from, at) => Array.from({ length: n }, () => ({ from, created_at: at }));
test("this site stops before it uses up the day's mail of the other products", async () => {
  const ours = `Rubiks <${SENDER}>`, lately = "2027-01-02 09:00:00.5+00", old = "2027-01-01 09:00:00.5+00";
  const left = async (data) => (await withResend([[200, { data }]], () => quotaLeft("key", NOW))).result;
  assert.equal(await left(sent(DAILY, ours, lately)), false);
  assert.equal(await left(sent(DAILY - 1, ours, lately)), true);
  assert.equal(await left(sent(DAILY, ours, old)), true);
  assert.equal(await left(sent(99, "Runiyomi <runiyomi@rubiks.website>", lately)), true);
});
test("mail still goes out when the count can't be read", async () => {
  assert.equal((await withResend([[401, {}]], () => quotaLeft("key", NOW))).result, true);
});

test("the confirm mail holds the link, in words and as a button", () => {
  const mail = confirmMail("https://rubiks.website/the-solve/confirm?t=abc");
  assert.ok(mail.html.includes('href="https://rubiks.website/the-solve/confirm?t=abc"'));
  assert.ok(mail.text.includes("https://rubiks.website/the-solve/confirm?t=abc"));
  assert.match(mail.subject, /The Solve/);
});
test("a message from the form can't put its own code in the mail", () => {
  const mail = messageMail({ about: "Problem with Runiyomi 0.18.1", name: "<b>Ada</b>", email: "ada@example.org", message: '<img src=x onerror="1">\nline two' });
  assert.ok(!mail.html.includes("<b>Ada</b>") && !mail.html.includes("<img src=x"));
  assert.ok(mail.html.includes("&#60;b&#62;Ada&#60;/b&#62;") && mail.html.includes("line two"));
  assert.ok(mail.text.includes("line two") && mail.text.includes("ada@example.org"));
});
test("sending names the sender and who an answer goes to", async () => {
  const { result, calls } = await withResend([[200, { id: "1" }]], () => send("key", "me@example.org", { subject: "s", text: "t", html: "h" }, "ada@example.org"));
  assert.equal(result, true);
  assert.deepEqual(calls[0].body, { from: `Rubiks <${SENDER}>`, to: ["me@example.org"], subject: "s", text: "t", html: "h", reply_to: "ada@example.org" });
  assert.equal((await withResend([[422, {}]], () => send("key", "me@example.org", { subject: "s", text: "t", html: "h" }))).result, false);
});
