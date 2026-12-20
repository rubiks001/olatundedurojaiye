"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** What may rise into place. The outermost match wins, unless it is tall: then the pieces inside it go one by one. */
const PIECES = "main .grid > *, main ul > li, main section h2, main figure, main form, main .prose-rb > *";

/**
 * Parts of the page below the first screen rise into place as they're scrolled to. They are only hidden once
 * this has run, so search engines and visitors without scripts see everything. Off for reduced motion. CSS: globals.css.
 */
export function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const picked: HTMLElement[] = [];
    document.querySelectorAll<HTMLElement>(PIECES).forEach((el) => {
      const b = el.getBoundingClientRect();
      if (b.top < innerHeight * 0.92 || !b.height || b.height > innerHeight * 0.75) return;
      if (picked.some((p) => p.contains(el))) return;
      picked.push(el);
    });
    const clear = (el: HTMLElement) => { delete el.dataset.reveal; el.style.removeProperty("--wait"); };
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const seen = new IntersectionObserver((list) => {
      let n = 0;
      for (const e of list) {
        const el = e.target as HTMLElement;
        if (!e.isIntersecting) continue;
        seen.unobserve(el);
        if (e.boundingClientRect.bottom < 0) { clear(el); continue; } // jumped past (End key, a link to a heading): just show it
        const wait = Math.min(n++, 5) * 70;
        el.style.setProperty("--wait", `${wait}ms`);
        el.dataset.reveal = "in";
        const id = setTimeout(() => { clear(el); timers.delete(id); }, wait + 750); // leave nothing behind for hover effects to fight with
        timers.add(id);
      }
    }, { rootMargin: "1000000px 0px -7% 0px" });
    picked.forEach((el) => { el.dataset.reveal = "wait"; seen.observe(el); });
    // Tabbing into something still hidden shows it at once.
    const focus = (e: FocusEvent) => { const el = (e.target as HTMLElement).closest<HTMLElement>("[data-reveal]"); if (el) { seen.unobserve(el); clear(el); } };
    document.addEventListener("focusin", focus);
    return () => {
      seen.disconnect();
      timers.forEach(clearTimeout);
      document.removeEventListener("focusin", focus);
      picked.forEach(clear);
    };
  }, [pathname]);
  return null;
}
