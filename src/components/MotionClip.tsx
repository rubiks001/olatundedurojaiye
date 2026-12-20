"use client";
import { useEffect, useMemo, useRef } from "react";
import { motionCubes } from "@/lib/mark";
import type { Clip } from "./CubeScene";

/**
 * "Message sent" or "no internet", drawn by public/rubiks-motion.js. It starts once it is properly in view and
 * pauses off screen. `mended` says the connection is back. Decoration unless it has a `label`.
 */
export function MotionClip({ kind, mended = false, label, className = "", markClassName = "h-28 w-40" }: { kind: "sent" | "offline"; mended?: boolean; label?: string; className?: string; markClassName?: string }) {
  const cubes = useMemo(() => motionCubes(), []);
  const canvas = useRef<HTMLCanvasElement>(null), mark = useRef<HTMLDivElement>(null);
  const clip = useRef<Clip | null>(null), playing = useRef(false), wasMended = useRef(mended);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let ready = false, inView = false;
    const run = () => {
      const c = clip.current;
      if (!c) return;
      if (!playing.current) {
        if (!ready) return;
        playing.current = true;
        c.play();
        if (wasMended.current) c.mend();
      } else if (inView) c.resume();
      else c.pause();
    };
    const start = () => {
      if (clip.current || !window.RubiksMotion || !mark.current) return;
      clip.current = window.RubiksMotion.clip({ canvas: el, mark: mark.current, full: false, kind });
      run();
    };
    const seen = new IntersectionObserver((list) => {
      const e = list[list.length - 1];
      inView = e.isIntersecting;
      ready = e.intersectionRatio >= 0.4;
      run();
    }, { threshold: [0, 0.4] });
    seen.observe(el);
    start();
    window.addEventListener("rubiks-motion", start); // if the script is still on its way
    return () => {
      window.removeEventListener("rubiks-motion", start);
      seen.disconnect();
      clip.current?.destroy();
      clip.current = null;
      playing.current = false;
    };
  }, [kind]);

  useEffect(() => {
    if (mended === wasMended.current) return;
    wasMended.current = mended;
    if (!playing.current) return;
    if (mended) clip.current?.mend();
    else clip.current?.play();
  }, [mended]);

  return (
    <div className={`relative grid place-items-center ${className}`}>
      <canvas ref={canvas} data-cubes={cubes} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} className="absolute inset-0 h-full w-full" />
      <div ref={mark} className={markClassName} aria-hidden="true" />
    </div>
  );
}
