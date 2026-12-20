"use client";
import { useState } from "react";

export type MotionItem = { src: string; alt: string; caption: string; wide?: boolean };

/**
 * Looping logo animations: self-contained animated SVGs, so no script runs them.
 * Adding #still to an SVG's address shows its resting state, which is how Pause works.
 * Each SVG also rests for visitors who ask for reduced motion.
 */
export function MotionGrid({ items }: { items: MotionItem[] }) {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => (
          <li key={m.src} className={m.wide ? "sm:col-span-2 lg:col-span-3" : undefined}>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element -- animated SVG, nothing to optimise */}
              <img
                key={paused ? "still" : "playing"}
                src={paused ? `${m.src}#still` : m.src}
                alt={m.alt}
                width={800}
                height={m.wide ? 340 : 560}
                loading="lazy"
                className="h-auto w-full rounded-2xl border border-line"
              />
              <figcaption className="mt-3 text-sm text-muted">{m.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="mt-6 inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold text-heading hover:border-accent motion-reduce:hidden"
      >
        {paused ? "Play animations" : "Pause animations"}
      </button>
    </>
  );
}
