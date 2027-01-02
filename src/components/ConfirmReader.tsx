"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { btnPrimary } from "./ui";

export function ConfirmReader() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "old" | "error">("idle");

  async function confirm() {
    setState("sending");
    try {
      const token = new URLSearchParams(window.location.search).get("t") ?? "";
      const res = await fetch("/api/subscribe", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
      if (res.ok) return router.push("/the-solve/confirmed");
      setState(res.status === 400 ? "old" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "old") {
    return (
      <p role="alert" className="mx-auto mt-10 max-w-md font-medium text-heading">
        This link is too old or not complete.{" "}
        <Link href="/the-solve" className="text-link underline">
          Subscribe again
        </Link>{" "}
        to get a new one.
      </p>
    );
  }
  return (
    <>
      <button type="button" onClick={confirm} disabled={state === "sending"} className={`${btnPrimary} mt-10 disabled:opacity-70`}>
        {state === "sending" ? "Confirming…" : "Confirm my email"}
      </button>
      {state === "error" && (
        <p role="alert" className="mt-4 font-medium text-heading">
          Something went wrong on my side. Please try again in a minute.
        </p>
      )}
    </>
  );
}
