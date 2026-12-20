"use client";
import { useEffect, useRef, useState } from "react";
import { FORMS, heroCubes, type HeroScene } from "@/lib/hero-cubes";

/** The hero animation (src/lib/hero-cubes.ts) with its buttons. `fallback` shows where WebGL isn't available. */
export function HeroCubes({ fallback }: { fallback: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null), area = useRef<HTMLDivElement>(null), scene = useRef<HeroScene | null>(null);
  const [form, setForm] = useState(0);
  const [paused, setPaused] = useState(false);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    if (!canvas.current || !area.current) return;
    scene.current = heroCubes(canvas.current, area.current, setForm);
    if (!scene.current) setPlain(true);
    return () => {
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  if (plain) return <div className="mx-auto w-full max-w-sm">{fallback}</div>;
  return (
    <div className="w-full">
      <div ref={area} className="relative aspect-[5/4] w-full cursor-grab touch-pan-y select-none">
        {/* Larger than its box, so pieces can fly past the edges */}
        <canvas
          ref={canvas}
          role="img"
          aria-label="Loose cubes swirl around a big purple cube, then build a computer chip, a laptop and a neural network."
          className="pointer-events-none absolute -inset-x-[12%] -inset-y-[14%] h-[128%] w-[124%] max-w-none"
        />
      </div>
      <div className="relative mt-4 flex flex-wrap items-center justify-center gap-2">
        {FORMS.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={form === i}
            onClick={() => scene.current?.go(i)}
            className="label min-h-11 rounded-full border border-line bg-bg px-3.5 text-muted transition-colors hover:border-accent hover:text-heading aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
        <button
          type="button"
          aria-label={paused ? "Play animation" : "Pause animation"}
          onClick={() => { scene.current?.pause(!paused); setPaused(!paused); }}
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-bg text-muted transition-colors hover:border-accent hover:text-heading motion-reduce:hidden"
        >
          <svg viewBox="0 0 12 12" className="h-3 w-3 fill-current" aria-hidden="true">
            {paused ? <path d="M2 0.5v11l9-5.5z" /> : <path d="M1.5 1h3v10h-3zM7.5 1h3v10h-3z" />}
          </svg>
        </button>
      </div>
      <p className="mt-3 text-center text-sm text-muted">Push the cubes, drag to turn, tap to break it.</p>
    </div>
  );
}
