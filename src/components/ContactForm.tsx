"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { APPS, PROBLEM, TYPES, VERSION_RE } from "@/lib/contact";
import { MotionClip } from "./MotionClip";

export function ContactForm({ replyTime, email }: { replyTime: string; email?: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState<React.ReactNode>("");

  const [type, setType] = useState("");
  const [app, setApp] = useState("");
  const [version, setVersion] = useState("");
  // "Report a problem" in an app opens /contact?app=transight, and in the footer /contact?app. The page itself is prerendered, so this is read here.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const from = query.get("app") ?? "";
    const v = query.get("v") ?? "";
    if (!query.has("app")) return;
    setType(PROBLEM);
    if (!Object.hasOwn(APPS, from)) return;
    setApp(from);
    if (VERSION_RE.test(v)) setVersion(v);
  }, []);

  const sent = useRef<HTMLDivElement>(null);
  // The thank-you is much shorter than the form, so bring it into view.
  useEffect(() => {
    if (state !== "sent") return;
    sent.current?.focus({ preventScroll: true });
    sent.current?.scrollIntoView({ block: "center" });
  }, [state]);

  const emailInstead = (
    <>
      Something went wrong on my side. Please email me instead
      {email ? (
        <>
          {" at "}
          <a href={`mailto:${email}`} className="text-link underline">
            {email}
          </a>
        </>
      ) : null}
      .
    </>
  );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(["name", "email", "type", "message", "company", "app", "version"].map((k) => [k, String(fd.get(k) ?? "").trim()]));
    const errs: Record<string, string> = {};
    for (const k of ["name", "email", "type", "message"]) if (!data[k]) errs[k] = "Please fill in this field.";
    if (data.type === PROBLEM && !data.app) errs.app = "Please pick one.";
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errs.email = "That email doesn't look right. Check it and try again.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      (e.currentTarget.querySelector(Object.keys(errs).map((k) => `[name="${k}"]`).join()) as HTMLElement | null)?.focus();
      return;
    }
    if (!navigator.onLine) {
      setState("error");
      setMsg("You're offline, so this hasn't been sent. Your message is still here: send it again when you're back online.");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) return setState("sent");
      setState("error");
      setMsg(
        res.status === 429
          ? "You've sent a few messages. Please wait a minute."
          : emailInstead,
      );
    } catch {
      setState("error");
      setMsg(emailInstead);
    }
  }

  if (state === "sent") {
    return (
      <div ref={sent} tabIndex={-1} className="self-start overflow-hidden rounded-2xl bg-panel text-center outline-none">
        <MotionClip kind="sent" className="h-64 sm:h-72" />
        <p role="status" className="px-6 pb-10 text-lg font-medium text-heading">
          Thanks, your message is on its way. I&apos;ll reply within {replyTime}.
        </p>
      </div>
    );
  }

  const field = "mt-2 block w-full rounded-xl border-2 border-line bg-bg px-4 py-3 text-base text-text placeholder:text-muted outline-none focus:border-signal aria-[invalid=true]:border-[#B42318]";
  const err = (k: string) =>
    errors[k] ? (
      <p id={`${k}-err`} className="mt-1.5 text-sm font-medium text-[#B42318] dark:text-[#FDA29B]">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: string) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-err` : undefined });

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="font-semibold text-heading">Name</label>
          <input id="c-name" name="name" autoComplete="name" placeholder="Your name" className={field} {...a11y("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="c-email" className="font-semibold text-heading">Email</label>
          <input id="c-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className={field} {...a11y("email")} />
          {err("email")}
        </div>
      </div>
      <fieldset>
        <legend className="font-semibold text-heading">Type</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {TYPES.map((t) => (
            <label key={t} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 border-line px-4 has-[:checked]:border-accent has-[:checked]:bg-panel">
              <input type="radio" name="type" value={t} checked={type === t} onChange={() => setType(t)} className="h-4 w-4 accent-[#7C3AED]" {...a11y("type")} />
              <span>{t}</span>
            </label>
          ))}
        </div>
        {err("type")}
      </fieldset>
      {type === PROBLEM && (
        <fieldset>
          <legend className="font-semibold text-heading">What is it about?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {Object.entries(APPS).map(([key, { name, note }]) => (
              <label key={key} className="flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border-2 border-line px-4 py-2 has-[:checked]:border-accent has-[:checked]:bg-panel">
                <input
                  type="radio"
                  name="app"
                  value={key}
                  checked={app === key}
                  onChange={() => {
                    setApp(key);
                    setVersion("");
                  }}
                  className="h-4 w-4 shrink-0 accent-[#7C3AED]"
                  {...a11y("app")}
                />
                <Image src={`/images/apps/${key}.webp`} alt="" width={40} height={40} unoptimized className="h-10 w-10 shrink-0 rounded-lg" />
                <span className="leading-tight">
                  <span className="block font-medium text-heading">{name}</span>
                  <span className="text-sm text-muted">{app === key && version ? `Version ${version}` : note}</span>
                </span>
              </label>
            ))}
          </div>
          {err("app")}
        </fieldset>
      )}
      <div>
        <label htmlFor="c-message" className="font-semibold text-heading">{type === PROBLEM ? "What happened?" : "Message"}</label>
        <textarea id="c-message" name="message" rows={6} placeholder={type === PROBLEM ? "What did you do, what went wrong, and which device are you using?" : "What are you working on?"} className={field} {...a11y("message")} />
        {err("message")}
      </div>
      <input type="hidden" name="version" value={version} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state === "error" && (
        <p role="alert" className="rounded-xl bg-[#FEF3F2] px-4 py-3 font-medium text-[#B42318] dark:bg-[#3a1220] dark:text-[#FDA29B]">
          {msg}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-6 font-semibold text-white lift lift-sm lift-blue hover:bg-deep disabled:opacity-70 sm:w-auto">
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      <p className="text-sm text-muted">
        I use your details only to reply or send The Solve.{" "}
        <Link href="/privacy" className="text-link underline">Read the privacy policy.</Link>
      </p>
    </form>
  );
}
