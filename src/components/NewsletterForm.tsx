"use client";
import Link from "next/link";
import { useState } from "react";

type State = "idle" | "sending" | "pending" | "taken" | "error";
const messages: Record<string, string> = {
  pending: "Almost done. Check your inbox and click the link to confirm.",
  taken: "You're already subscribed. Check your inbox for the latest issue.",
  error: "Something went wrong on my side. Please try again in a minute.",
  bad: "That email doesn't look right. Check it and try again.",
  consent: "Please tick the box so I can send you The Solve.",
  rate: "You've sent a few requests. Please wait a minute.",
};

/** Double opt-in sign-up. Name and email only; consent box never pre-ticked. */
export function NewsletterForm({ onPurple = false, id = "solve" }: { onPurple?: boolean; id?: string }) {
  const [state, setState] = useState<State>("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return (setState("error"), setMsg(messages.bad));
    if (!fd.get("consent")) return (setState("error"), setMsg(messages.consent));
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent: true, website: fd.get("website") }),
      });
      const data = await res.json().catch(() => ({}));
      const s = (data.status as string) ?? (res.ok ? "pending" : "error");
      setState(s === "taken" ? "taken" : res.ok ? "pending" : "error");
      setMsg(messages[s] ?? messages.error);
    } catch {
      setState("error");
      setMsg(messages.error);
    }
  }

  const done = state === "pending" || state === "taken";
  const tone = onPurple
    ? { input: "bg-white text-[#1A1033] placeholder:text-[#5B5470] border-white", small: "text-white/85", btn: "bg-white text-[#4C1D95] hover:bg-[#F3EFFD]", link: "text-white underline" }
    : { input: "bg-bg text-text placeholder:text-muted border-line", small: "text-muted", btn: "bg-accent text-white hover:bg-deep", link: "text-link underline" };

  if (done) {
    return (
      <p role="status" className={`rounded-xl px-4 py-4 font-medium ${onPurple ? "bg-white/15 text-white" : "bg-panel text-heading"}`}>
        {msg}
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-xl">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          Email address
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={`min-h-12 flex-1 rounded-xl border-2 px-4 text-base outline-none focus:border-signal ${tone.input}`}
        />
        <button type="submit" disabled={state === "sending"} className={`min-h-12 rounded-xl px-6 font-semibold transition-colors disabled:opacity-70 ${tone.btn}`}>
          {state === "sending" ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      {/* Honeypot: hidden from people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className={`mt-3 flex items-start gap-3 text-sm ${tone.small}`}>
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 shrink-0 accent-[#7C3AED]" />
        <span>Send me The Solve once a month. I can unsubscribe at any time.</span>
      </label>
      <p className={`mt-2 text-sm ${tone.small}`}>
        No spam. Unsubscribe in one click. I use your details only to send The Solve.{" "}
        <Link href="/privacy" className={tone.link}>
          Read the privacy policy.
        </Link>
      </p>
      {state === "error" && (
        <p role="alert" className={`mt-3 text-sm font-semibold ${onPurple ? "text-white" : "text-[#B42318] dark:text-[#FDA29B]"}`}>
          {msg}
        </p>
      )}
    </form>
  );
}
