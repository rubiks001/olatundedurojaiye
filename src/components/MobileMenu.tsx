"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { nav } from "@/lib/site";
import { btnPrimary } from "./ui";
import { ThemeToggle } from "./ThemeToggle";

/** Full-screen phone menu with big tap targets. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="label rounded-xl border border-line px-4 py-3 text-heading"
      >
        Menu
      </button>
      {open && createPortal(
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu" className="fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-bg px-4 pb-8 pt-4 sm:px-6">
          <div className="flex shrink-0 items-center justify-between">
            <ThemeToggle />
            <button type="button" onClick={() => setOpen(false)} className="label rounded-xl border border-line px-4 py-3 text-heading" autoFocus>
              Close
            </button>
          </div>
          <nav aria-label="Main" className="mt-6 flex-[1_0_auto]">
            <ul className="space-y-1 landscape:grid landscape:grid-cols-2 landscape:gap-x-4">
              {[...nav, { href: "/contact", label: "Contact" }].map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={pathname.startsWith(n.href) ? "page" : undefined}
                    className="block rounded-xl px-2 py-3 text-3xl font-extrabold tracking-tight text-heading aria-[current=page]:text-accent-text"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link href="/the-solve" className={`${btnPrimary} mt-4 shrink-0`}>
            Get The Solve
          </Link>
        </div>,
        document.body,
      )}
    </div>
  );
}
