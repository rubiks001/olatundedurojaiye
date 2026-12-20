"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motionCubes } from "@/lib/mark";

export type Clip = { play(): void; pause(): void; resume(): void; mend(): void; destroy(): void };
type Scene = { solve(): Promise<void>; scramble(): void; destroy(): void };
declare global {
  interface Window {
    RubiksMotion?: {
      clip(opts: { canvas: HTMLCanvasElement; mark: HTMLElement; name?: HTMLElement; desc?: HTMLElement; full: boolean; kind?: "sent" | "offline" }): Clip;
      scene(opts: { canvas: HTMLCanvasElement; anchor: HTMLElement; area: HTMLElement; onCount(placed: number, total: number): void }): Scene;
    };
  }
}

/**
 * The broken logo on the 404 and error pages: its cubes circle the core in 3D and never lock by themselves.
 * Drag one home and it locks in; let go anywhere else and it floats back into orbit. The core spins when
 * dragged. `solve` puts it all together. The cubes can travel anywhere inside the element that gets
 * `areaRef`. Spread `sceneProps` on <CubeScene />.
 */
export function useCubes<T extends HTMLElement>() {
  const areaRef = useRef<T>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const [{ placed, total }, setCount] = useState({ placed: 0, total: 0 });

  useEffect(() => {
    const start = () => {
      if (scene.current || !window.RubiksMotion || !areaRef.current || !canvas.current || !anchor.current) return;
      scene.current = window.RubiksMotion.scene({
        canvas: canvas.current,
        anchor: anchor.current,
        area: areaRef.current,
        onCount: (placed, total) => setCount({ placed, total }),
      });
    };
    start();
    window.addEventListener("rubiks-motion", start); // if the script is still on its way
    return () => {
      window.removeEventListener("rubiks-motion", start);
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  const solve = useCallback(() => scene.current?.solve() ?? Promise.resolve(), []);
  const scramble = useCallback(() => scene.current?.scramble(), []);
  return { areaRef, sceneProps: { canvas, anchor }, solve, scramble, placed, total, solved: total > 0 && placed === total };
}

/** `exhibit`: shown on an ordinary page. Without it, the page counts as broken and the loader stays away (.rb-broken). */
export function CubeScene({ canvas, anchor, className, label, exhibit }: { canvas: React.Ref<HTMLCanvasElement>; anchor: React.Ref<HTMLDivElement>; className: string; label: string; exhibit?: boolean }) {
  const cubes = useMemo(() => motionCubes(), []);
  return (
    <>
      <canvas ref={canvas} data-cubes={cubes} role="img" aria-label={label} className={`${exhibit ? "" : "rb-broken "}pointer-events-none absolute inset-0 z-[1] h-full w-full`} />
      <div ref={anchor} className={className} aria-hidden="true" />
    </>
  );
}

/** The 404 panel: drag the cubes into place, or have them solve themselves. */
export function SolvePanel({ exhibit }: { exhibit?: boolean }) {
  const { areaRef, sceneProps, solve, scramble, placed, total, solved } = useCubes<HTMLDivElement>();
  return (
    <div ref={areaRef} className="relative order-first flex w-full flex-col items-center overflow-hidden rounded-3xl bg-panel px-6 py-14 sm:py-20 lg:order-last">
      <CubeScene {...sceneProps} className="h-36 w-48 sm:h-44 sm:w-64" label="The Rubiks logo, scrambled" exhibit={exhibit} />
      <p className="mt-12 text-center text-sm text-muted">{solved ? "Solved. Nice work." : placed ? `${placed} of ${total} in place` : "Drag the cubes home, or spin the big one"}</p>
      <p className="sr-only" aria-live="polite">{solved ? "Solved." : ""}</p>
      <button
        type="button"
        onClick={() => (solved ? scramble() : solve())}
        className="label relative z-[2] mt-4 rounded-full border border-line bg-bg px-4 py-2 text-heading transition-colors hover:border-accent"
      >
        {solved ? "Scramble it again" : "Solve it"}
      </button>
    </div>
  );
}
