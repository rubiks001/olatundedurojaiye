"use client";
import { useState } from "react";
import { useSolve } from "./useSolve";

/** Wraps a scrambled <Mark/> whose blocks keep flying; "Solve it" locks them in. */
export function SolveMark({ children }: { children: React.ReactNode }) {
  const [solved, setSolved] = useState(false);
  const { ref, solve, scramble } = useSolve<HTMLDivElement>();
  const toggle = () => {
    if (solved) scramble();
    else solve();
    setSolved(!solved);
  };
  return (
    <div ref={ref} className="rb-broken rb-solve order-first flex w-full flex-col items-center overflow-hidden rounded-3xl bg-panel px-6 py-12 sm:py-16 lg:order-last">
      {children}
      <p className="sr-only" aria-live="polite">{solved ? "Solved." : ""}</p>
      <button
        type="button"
        onClick={toggle}
        className="label mt-10 rounded-full border border-line bg-bg px-4 py-2 text-heading transition-colors hover:border-accent"
      >
        {solved ? "Scramble it again" : "Solve it"}
      </button>
    </div>
  );
}
