"use client";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { MoonIcon, SunIcon } from "./Icons";

/** A hexagon (the cube's outline) around x, y. */
function hexagon(x: number, y: number, r: number) {
  return `polygon(${[0, 1, 2, 3, 4, 5].map((i) => `${x + r * Math.sin((i * Math.PI) / 3)}px ${y - r * Math.cos((i * Math.PI) / 3)}px`).join(",")})`;
}

/**
 * Changes the theme with the new one growing out of the button, in the cube's outline. Browsers without
 * view transitions fade the colours instead, and reduced motion changes at once. CSS: globals.css.
 */
function animateTheme(button: HTMLElement, apply: () => void) {
  const root = document.documentElement;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  if (!document.startViewTransition) {
    root.dataset.theming = "colours";
    apply();
    setTimeout(() => delete root.dataset.theming, 450);
    return;
  }
  const b = button.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  root.dataset.theming = "grow";
  const change = document.startViewTransition(apply);
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / Math.cos(Math.PI / 6);
  change.ready
    .then(() => root.animate({ clipPath: [hexagon(x, y, 0), hexagon(x, y, far)] }, { duration: 750, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }))
    .catch(() => {}); // skipped, e.g. by a second press: the theme has still changed
  change.finished.finally(() => delete root.dataset.theming);
}

/** Light by default; dark on request. Choice remembered in this browser only. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    // There can be several of these on a page, so follow the page rather than only this button's own presses.
    const read = () => setDark(document.documentElement.dataset.theme === "dark");
    read();
    const watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next = !dark;
    animateTheme(e.currentTarget, () => {
      document.documentElement.dataset.theme = next ? "dark" : "light";
      flushSync(() => setDark(next));
    });
    try {
      localStorage.setItem("rb-theme", next ? "dark" : "light");
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className={`grid h-11 w-11 place-items-center rounded-xl text-muted hover:bg-panel hover:text-heading ${className}`}
    >
      {dark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
    </button>
  );
}
