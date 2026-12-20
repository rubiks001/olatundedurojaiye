"use client";
import { useEffect, useRef, useState } from "react";
import { SolvePanel } from "./CubeScene";

const card = "relative grid h-64 place-items-center overflow-hidden rounded-2xl border border-line bg-bg sm:h-72";

/** Runs `play` the first time the element is properly in view. */
function useFirstView(play: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useRef(play);
  useEffect(() => { run.current = play; });
  useEffect(() => {
    const seen = new IntersectionObserver((list) => {
      if (!list.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      run.current();
    }, { threshold: 0.4 });
    if (ref.current) seen.observe(ref.current);
    return () => seen.disconnect();
  }, []);
  return ref;
}

function Item({ title, note, onReplay, className, children }: { title: string; note: string; onReplay: () => void; className?: string; children: React.ReactNode }) {
  return (
    <li className={className}>
      <figure>
        {children}
        <figcaption className="mt-3 flex items-start justify-between gap-4">
          <span className="text-sm text-muted"><b className="block text-base text-heading">{title}</b>{note}</span>
          <button type="button" onClick={onReplay} aria-label={`Replay: ${title}`} className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-line px-4 text-sm font-semibold text-heading hover:border-accent motion-reduce:hidden">
            Replay
          </button>
        </figcaption>
      </figure>
    </li>
  );
}

/** The loader's animation, played by public/rubiks-motion.js exactly as it runs when a page loads. */
function Film({ cubes, full, title, note, className }: { cubes: string; full: boolean; title: string; note: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), mark = useRef<HTMLDivElement>(null), name = useRef<HTMLParagraphElement>(null), desc = useRef<HTMLParagraphElement>(null);
  const clip = useRef<{ play(): void; destroy(): void } | null>(null);
  const wanted = useRef(false);
  const play = () => { wanted.current = true; clip.current?.play(); };
  const box = useFirstView(play);

  useEffect(() => {
    const start = () => {
      if (clip.current || !window.RubiksMotion || !canvas.current || !mark.current || !name.current || !desc.current) return;
      clip.current = window.RubiksMotion.clip({ canvas: canvas.current, mark: mark.current, name: name.current, desc: desc.current, full });
      if (wanted.current) clip.current.play();
    };
    start();
    window.addEventListener("rubiks-motion", start); // if the script is still on its way
    return () => {
      window.removeEventListener("rubiks-motion", start);
      clip.current?.destroy();
      clip.current = null;
    };
  }, [full]);

  return (
    <Item title={title} note={note} onReplay={play} className={className}>
      <div ref={box} className={card}>
        <canvas ref={canvas} data-cubes={cubes} role="img" aria-label={`Rubiks logo animation: ${title.toLowerCase()}`} className="absolute inset-0 h-full w-full" />
        <div className="flex items-center" aria-hidden="true">
          <div ref={mark} className={full ? "h-[4.2rem] w-24 shrink-0 sm:h-[5.25rem] sm:w-[7.5rem]" : "h-[7rem] w-40"} />
          <div className={full ? "whitespace-nowrap pl-3" : "hidden"}>
            <p ref={name} className="text-3xl font-extrabold leading-none tracking-tight text-heading opacity-0 sm:text-4xl">Rubiks</p>
            <p ref={desc} className="mt-1.5 text-xs font-medium text-muted opacity-0">Hardware · Software · AI</p>
          </div>
        </div>
      </div>
    </Item>
  );
}

/** The header logo's own animation (headerCss). Mounting it again plays it again. */
function HeaderVersion({ children }: { children: React.ReactNode }) {
  const [run, setRun] = useState(0);
  const play = () => setRun((n) => n + 1);
  const box = useFirstView(play);
  return (
    <Item title="Header logo" note="A small, flat version for the top corner. It waits until the loader has gone. About 2 s." onReplay={play}>
      <div ref={box} className={card}>
        <div key={run} className={run ? undefined : "invisible"}>{children}</div>
      </div>
    </Item>
  );
}

/** Every version of the logo animation used on this site, live. `cubes` and `header` come from the server. */
export function RubiksVariants({ cubes, header }: { cubes: string; header: React.ReactNode }) {
  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Film cubes={cubes} full title="First load" note="The full animation with the name, once per visit. 6.5 s." className="sm:col-span-2 lg:col-span-1" />
        <Film cubes={cubes} full={false} title="Reload" note="Only the end of the orbit and the settle. About 2 s." />
        <HeaderVersion>{header}</HeaderVersion>
      </ul>
      <figure className="mt-10">
        <SolvePanel exhibit />
        <figcaption className="mt-3 text-sm text-muted">
          <b className="block text-base text-heading">Missing pages and errors</b>
          The logo, unsolved. Drag a cube home and it locks in, drop it anywhere else and it floats back into orbit, spin the big one, or let it solve itself.
        </figcaption>
      </figure>
    </>
  );
}
