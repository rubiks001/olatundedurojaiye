"use client";
import { useEffect, useRef, useState } from "react";
import { SolvePanel } from "./CubeScene";
import { HeroCubes } from "./HeroCubes";
import { MotionClip } from "./MotionClip";
import { ThemeToggle } from "./ThemeToggle";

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

function Item({ title, note, action = "Replay", onAction, className, children }: { title: string; note: string; action?: string; onAction: () => void; className?: string; children: React.ReactNode }) {
  return (
    <li className={className}>
      <figure>
        {children}
        <figcaption className="mt-3 flex items-start justify-between gap-4">
          <span className="text-sm text-muted"><b className="block text-base text-heading">{title}</b>{note}</span>
          <button type="button" onClick={onAction} aria-label={`${action}: ${title}`} className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-line px-4 text-sm font-semibold text-heading hover:border-accent motion-reduce:hidden">
            {action}
          </button>
        </figcaption>
      </figure>
    </li>
  );
}

/** The loader's animation, played by public/rubiks-motion.js exactly as it runs when a page loads. */
function Film({ cubes, title, note, className }: { cubes: string; title: string; note: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), mark = useRef<HTMLDivElement>(null), name = useRef<HTMLParagraphElement>(null), desc = useRef<HTMLParagraphElement>(null);
  const clip = useRef<{ play(): void; destroy(): void } | null>(null);
  const wanted = useRef(false);
  const play = () => { wanted.current = true; clip.current?.play(); };
  const box = useFirstView(play);

  useEffect(() => {
    const start = () => {
      if (clip.current || !window.RubiksMotion || !canvas.current || !mark.current || !name.current || !desc.current) return;
      clip.current = window.RubiksMotion.clip({ canvas: canvas.current, mark: mark.current, name: name.current, desc: desc.current, full: true });
      if (wanted.current) clip.current.play();
    };
    start();
    window.addEventListener("rubiks-motion", start); // if the script is still on its way
    return () => {
      window.removeEventListener("rubiks-motion", start);
      clip.current?.destroy();
      clip.current = null;
    };
  }, []);

  return (
    <Item title={title} note={note} onAction={play} className={className}>
      <div ref={box} className={card}>
        <canvas ref={canvas} data-cubes={cubes} role="img" aria-label={`Rubiks logo animation: ${title.toLowerCase()}`} className="absolute inset-0 h-full w-full" />
        <div className="flex items-center" aria-hidden="true">
          <div ref={mark} className="h-[4.2rem] w-24 shrink-0 sm:h-[5.25rem] sm:w-[7.5rem]" />
          <div className="whitespace-nowrap pl-3">
            <p ref={name} className="text-3xl font-extrabold leading-none tracking-tight text-heading opacity-0 sm:text-4xl">Rubiks</p>
            <p ref={desc} className="mt-1.5 text-xs font-medium text-muted opacity-0">Hardware · Software · AI</p>
          </div>
        </div>
      </div>
    </Item>
  );
}

/** The reload version runs for as long as it is in view, so it gets Pause instead of Replay. */
function Turning({ cubes }: { cubes: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), mark = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    let clip: { play(): void; pause(): void; destroy(): void } | null = null, inView = false;
    const run = () => { if (inView && !paused) clip?.play(); else clip?.pause(); };
    const start = () => {
      if (clip || !window.RubiksMotion || !canvas.current || !mark.current) return;
      clip = window.RubiksMotion.clip({ canvas: canvas.current, mark: mark.current, full: false });
      run();
    };
    const seen = new IntersectionObserver((list) => { inView = list[list.length - 1].isIntersecting; run(); });
    seen.observe(canvas.current);
    start();
    window.addEventListener("rubiks-motion", start);
    return () => {
      window.removeEventListener("rubiks-motion", start);
      seen.disconnect();
      clip?.destroy();
    };
  }, [paused]);

  return (
    <Item title="Reload" note="The small cubes keep circling while the big one turns the other way, until the page is ready." action={paused ? "Play" : "Pause"} onAction={() => setPaused((p) => !p)}>
      <div className={card}>
        <canvas ref={canvas} data-cubes={cubes} role="img" aria-label="Rubiks logo animation: reload" className="absolute inset-0 h-full w-full" />
        <div ref={mark} className="h-[7rem] w-40" aria-hidden="true" />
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
    <Item title="Header logo" note="A small, flat version for the top corner. It waits until the loader has gone. About 2 s." onAction={play}>
      <div ref={box} className={card}>
        <div key={run} className={run ? undefined : "invisible"}>{children}</div>
      </div>
    </Item>
  );
}

/** Blocks rising into place, as page sections do on scroll (ScrollReveal.tsx). */
function ScrollVersion() {
  const [state, setState] = useState<"wait" | "in">("wait");
  const play = () => { setState("wait"); setTimeout(() => setState("in"), 60); };
  const box = useFirstView(play);
  return (
    <Item title="Scrolling" note="Sections rise into place one after another as you reach them." onAction={play}>
      <div ref={box} className={card}>
        <div className="grid w-48 gap-3">
          {["bg-deep", "bg-solve", "bg-signal"].map((c, i) => (
            <div key={c} data-reveal={state} style={{ "--wait": `${i * 110}ms` } as React.CSSProperties} className={`h-12 rounded-lg ${c}`} />
          ))}
        </div>
      </div>
    </Item>
  );
}

/** The contact form's thank-you. Mounting it again plays it again. */
function SentVersion() {
  const [run, setRun] = useState(0);
  return (
    <Item title="Message sent" note="The logo gathers, one cube leaves with your message and a new one takes its place. 3 s." onAction={() => setRun((n) => n + 1)}>
      <div className={card}><MotionClip key={run} kind="sent" label="Rubiks logo animation: message sent" className="h-full w-full" /></div>
    </Item>
  );
}

function OfflineVersion() {
  const [back, setBack] = useState(false);
  return (
    <Item title="No internet" note="The cubes keep reaching for the big one and can’t connect. Bring the connection back and they lock home." action={back ? "Disconnect" : "Reconnect"} onAction={() => setBack((b) => !b)}>
      <div className={card}><MotionClip kind="offline" mended={back} label="Rubiks logo animation: no internet" className="h-full w-full" /></div>
    </Item>
  );
}

function Touch({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <li>
      <figure>
        <div className={card}>{children}</div>
        <figcaption className="mt-3 text-sm text-muted"><b className="block text-base text-heading">{title}</b>{note}</figcaption>
      </figure>
    </li>
  );
}

/** Every animation used on this site, live. `cubes`, `header` and `fallback` come from the server. */
export function RubiksVariants({ cubes, header, fallback }: { cubes: string; header: React.ReactNode; fallback: React.ReactNode }) {
  return (
    <>
      <figure className="mb-10">
        <div className="overflow-hidden rounded-3xl bg-panel px-4 py-8 sm:py-12">
          <div className="mx-auto max-w-xl"><HeroCubes fallback={fallback} /></div>
        </div>
        <figcaption className="mt-3 text-sm text-muted">
          <b className="block text-base text-heading">Homepage: beautiful chaos, engineered</b>
          One big cube and forty small ones. They swirl loose, then the same pieces build a chip, a laptop and a neural network: hardware, software and AI.
        </figcaption>
      </figure>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Film cubes={cubes} title="First load" note="The full animation with the name, once per visit. 6.5 s." className="sm:col-span-2 lg:col-span-1" />
        <Turning cubes={cubes} />
        <HeaderVersion>{header}</HeaderVersion>
      </ul>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2">
        <SentVersion />
        <OfflineVersion />
      </ul>
      <figure className="mt-10">
        <SolvePanel exhibit />
        <figcaption className="mt-3 text-sm text-muted">
          <b className="block text-base text-heading">Missing pages and errors</b>
          The logo, unsolved. Drag a cube home and it locks in, drop it anywhere else and it floats back into orbit, spin the big one, or let it solve itself.
        </figcaption>
      </figure>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Touch title="Light and dark" note="The new theme grows out of the button in the cube’s outline. Press it.">
          <ThemeToggle className="scale-150 border border-line" />
        </Touch>
        <Touch title="Hover and press" note="Cards and buttons come up off the page as solid blocks, and push back in when pressed.">
          <button type="button" className="lift rounded-2xl border border-line bg-bg px-8 py-6 text-lg font-extrabold tracking-tight text-heading hover:border-accent">Press me</button>
        </Touch>
        <ScrollVersion />
      </ul>
    </>
  );
}
