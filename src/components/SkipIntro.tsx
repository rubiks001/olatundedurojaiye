"use client";
import { useEffect } from "react";

/** Tap, click or press any key to skip the intro. */
export function SkipIntro() {
  useEffect(() => {
    const d = document.documentElement;
    if (d.dataset.intro !== "full" && d.dataset.intro !== "reload") return;
    const skip = () => (d.dataset.intro = "skip");
    const el = document.getElementById("rb-loader");
    el?.addEventListener("click", skip);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      el?.removeEventListener("click", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);
  return (
    <button
      type="button"
      onClick={() => (document.documentElement.dataset.intro = "skip")}
      className="rbl-skip"
    >
      Skip
    </button>
  );
}
