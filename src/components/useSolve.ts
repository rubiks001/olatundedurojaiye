"use client";
import { useCallback, useRef } from "react";
import { EASE_OUT } from "@/lib/mark";

/**
 * Solve / re-scramble a `.rb-broken` mark. The blocks are mid-flight (an endless CSS orbit),
 * so solving freezes each one where it is and eases it home from there: no jump.
 */
export function useSolve<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const running = useRef<Animation[]>([]);

  const solve = useCallback((duration = 1100) => {
    const root = ref.current;
    if (!root) return Promise.resolve();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pieces = Array.from(root.querySelectorAll<SVGGElement>(".rb-piece"));
    running.current = pieces.map((el, k) => {
      const from = getComputedStyle(el).transform;
      el.style.animation = "none";
      return el.animate(
        [{ transform: from === "none" ? "translate(0px,0px)" : from }, { transform: "translate(0px,0px) rotate(0deg)" }],
        { duration: reduce ? 1 : duration, delay: reduce ? 0 : k * 25, easing: EASE_OUT, fill: "forwards" },
      );
    });
    return Promise.all(running.current.map((a) => a.finished)).then(() => undefined);
  }, []);

  const scramble = useCallback(() => {
    running.current.forEach((a) => a.cancel());
    running.current = [];
    ref.current?.querySelectorAll<SVGGElement>(".rb-piece").forEach((el) => {
      el.style.animation = "none";
      void el.getBoundingClientRect(); // restart the CSS fly-in
      el.style.animation = "";
    });
  }, []);

  return { ref, solve, scramble };
}
