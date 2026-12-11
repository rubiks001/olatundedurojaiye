import { lockupReversedSvg, lockupStandardSvg, markReversedSvg, markStandardSvg } from "./mark-svg";

/**
 * Parses the supplied mark SVGs (never redrawn) and groups their polygons into the
 * 12 cubes of the K3 Spiral: 1 core + 11 pieces, 3 faces each.
 * No fs: works on the server and in client components (error page).
 */
export type Cube = { html: string; cx: number; cy: number; core: boolean; d: number; a: number };
export type MarkData = { viewBox: string; standard: Cube[]; reversed: Cube[]; core: { x: number; y: number } };

function parse(svg: string) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)![1];
  const polys = svg.match(/<polygon[^>]*>(<\/polygon>)?/g)!.map((p) => (p.endsWith("</polygon>") ? p : p + "</polygon>"));
  const cubes = [];
  for (let i = 0; i < polys.length; i += 3) {
    const group = polys.slice(i, i + 3);
    const pts = group.flatMap((p) => p.match(/points="([^"]+)"/)![1].trim().split(/\s+/).map((xy) => xy.split(",").map(Number)));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    cubes.push({ html: group.join(""), cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs) });
  }
  return { viewBox, cubes };
}

let cache: MarkData | null = null;
export function getMark(): MarkData {
  if (cache) return cache;
  const s = parse(markStandardSvg);
  const r = parse(markReversedSvg);
  const coreIdx = s.cubes.reduce((best, c, i, arr) => (c.w > arr[best].w ? i : best), 0);
  const core = { x: s.cubes[coreIdx].cx, y: s.cubes[coreIdx].cy };
  const enrich = (cubes: typeof s.cubes): Cube[] =>
    cubes.map((c, i) => ({
      html: c.html,
      cx: c.cx,
      cy: c.cy,
      core: i === coreIdx,
      d: Math.hypot(c.cx - core.x, c.cy - core.y),
      a: Math.atan2(c.cy - core.y, c.cx - core.x),
    }));
  cache = { viewBox: s.viewBox, standard: enrich(s.cubes), reversed: enrich(r.cubes), core };
  return cache;
}

/* ---------- Motion · Brand Guidelines v1.2 p.16 ----------
 * One approved animation, 6.5 s:
 *   0.0 s Scatter · pieces fly in from the edges
 *   1.4 s Orbit   · they circle the core as it turns
 *   2.8 s Settle  · the pieces lock into the logo
 *   4.5 s Lockup  · name and descriptor fade in
 * Ease out, no bounce. Things move inwards. The small blocks tumble as they fly and orbit,
 * then unwind to 0° as they lock; the logo as a whole never spins or shakes.
 *
 * Variants:
 *   full    first load of a visit: the whole 6.5 s timeline
 *   reload  later loads in the same visit: the Settle beat only (~1.5 s)
 *   broken  404 / error pages: Scatter and Orbit play, but the pieces never lock
 *   solve   404 "Solve it": from scrambled, a last inward orbit, then Settle
 */

export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const f = (n: number) => n.toFixed(2);

/**
 * Timeline, checked against the approved MP4 (public/media/rubiks-logo-animation.mp4):
 * pieces tumble in from the edges, orbit, and are locked by 2.8 s; from ~3.7 s the mark slides
 * left as "Rubiks" and the descriptor fade in beside it (horizontal lockup), complete by 4.5 s.
 */
export const FULL = { scatter: 0, orbit: 1.4, settle: 2.8, lockup: 4.5, end: 6.5 };

/** Seeded jitter so the scramble is identical on server, client and every visit. */
function jitter(i: number) {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return x - Math.floor(x);
}

type Polar = { r: number; a: number };
type Step = { t: number; at: Polar | "home"; rot?: number; opacity?: number; ease?: "out" | "linear" };

function transformFor(c: Cube, p: Polar | "home", rot = 0, core = getMark().core) {
  const r = ` rotate(${f(rot)}deg)`;
  if (p === "home") return `translate(0px,0px)${r}`;
  return `translate(${f(core.x + p.r * Math.cos(p.a) - c.cx)}px,${f(core.y + p.r * Math.sin(p.a) - c.cy)}px)${r}`;
}

/** How far each small block tumbles on its way in (deg). Clockwise, with the orbit; it unwinds to 0 as it locks. */
const spin = (i: number) => -(300 + jitter(i + 3) * 240);
/** Resting tilt of a scrambled block (404 / error). */
const tilt = (i: number) => (jitter(i + 11) - 0.5) * 80;

function keyframes(name: string, c: Cube, steps: Step[], core = getMark().core) {
  const body = steps
    .map((s) => {
      const parts = [`transform:${transformFor(c, s.at, s.rot ?? 0, core)}`];
      if (s.opacity !== undefined) parts.push(`opacity:${s.opacity}`);
      if (s.ease) parts.push(`animation-timing-function:${s.ease === "out" ? EASE_OUT : "linear"}`);
      return `${f(s.t * 100)}%{${parts.join(";")}}`;
    })
    .join("");
  return `@keyframes ${name}{${body}}`;
}

const dist = (c: Cube) => Math.max(c.d, 8);

/** Where a piece sits on the 404 page. */
export function scrambledPolar(c: Cube, i: number): Polar {
  return { r: dist(c) * 1.3 + 10 + jitter(i) * 14, a: c.a + (jitter(i + 7) - 0.5) * 2.6 };
}
export function scrambled(c: Cube, i: number) {
  return transformFor(c, scrambledPolar(c, i), tilt(i));
}

/** Orbit path: circles the core clockwise, closing in as it goes (inwards, like the spiral). */
function orbit(c: Cube, from: number, to: number, r0: number, r1: number, a0: number, a1: number, rot0: number, rot1: number, n = 5): Step[] {
  return Array.from({ length: n }, (_, k) => {
    const p = k / (n - 1);
    return { t: from + (to - from) * p, at: { r: r0 + (r1 - r0) * p, a: a0 + (a1 - a0) * p }, rot: rot0 + (rot1 - rot0) * p, opacity: 1, ease: k === n - 1 ? "out" : "linear" } as Step;
  });
}

/** Edge start: well outside the mark, so pieces enter from the edges of the screen. */
const edge = (c: Cube): Polar => ({ r: dist(c) + 280, a: c.a - 2.4 });
const orbitStart = (c: Cube): Polar => ({ r: dist(c) * 1.75 + 16, a: c.a - 1.6 });
const orbitEnd = (c: Cube): Polar => ({ r: dist(c) * 1.2 + 4, a: c.a - 0.3 });

export type Variant = "full" | "reload" | "broken" | "solve";

/** Piece animation length (s) for each variant. Core and lockup are timed separately. */
export const PIECE_DURATION: Record<Variant, number> = { full: FULL.settle, reload: 0.9, broken: 2.2, solve: 1.2 };

export function pieceKeyframes(prefix: string, variant: Variant) {
  const { standard } = getMark();
  let css = "";
  standard.forEach((c, i) => {
    if (c.core) return;
    let steps: Step[];
    if (variant === "full") {
      // Scatter 0 → 1.4 s, orbit 1.4 → ~2.3 s, locked by 2.8 s.
      const T = FULL.settle;
      const o = FULL.orbit / T;
      const os = orbitStart(c), oe = orbitEnd(c);
      steps = [
        { t: 0, at: edge(c), rot: spin(i), opacity: 0, ease: "out" },
        ...orbit(c, o, 0.82, os.r, oe.r, os.a, oe.a, spin(i) * 0.5, spin(i) * 0.12),
        { t: 1, at: "home", opacity: 1 },
      ];
    } else if (variant === "reload") {
      steps = [
        { t: 0, at: orbitEnd(c), rot: -120, opacity: 0, ease: "out" },
        { t: 0.35, at: { r: dist(c) * 0.4, a: c.a - 0.1 }, rot: -25, opacity: 1, ease: "out" },
        { t: 1, at: "home", opacity: 1 },
      ];
    } else if (variant === "broken") {
      // Fly in, orbit wide, then stop short: the pieces drift into their scrambled spots.
      const sp = scrambledPolar(c, i);
      const r0 = dist(c) * 2.1 + 36, r1 = sp.r + 10;
      steps = [
        { t: 0, at: edge(c), rot: spin(i), opacity: 0, ease: "out" },
        ...orbit(c, 0.32, 0.64, r0, r1, sp.a - 2.4, sp.a - 0.5, spin(i) * 0.5, tilt(i) - 40),
        { t: 1, at: sp, rot: tilt(i), opacity: 1 },
      ];
    } else {
      // Solve: from scrambled, one last inward sweep, then lock in.
      const sp = scrambledPolar(c, i);
      steps = [
        { t: 0, at: sp, rot: tilt(i), opacity: 1, ease: "linear" },
        { t: 0.45, at: { r: dist(c) * 1.1 + 3, a: c.a - 0.35 }, rot: Math.min(tilt(i), 0) - 90, opacity: 1, ease: "out" },
        { t: 1, at: "home", opacity: 1 },
      ];
    }
    css += keyframes(`${prefix}${i}`, c, steps);
  });
  return css;
}

/** Outer pieces lead, inner follow (moves inwards). Returns [index, order] pairs. */
export function pieceOrder(): [number, number][] {
  return getMark()
    .standard.map((c, i) => ({ c, i }))
    .filter(({ c }) => !c.core)
    .sort((a, b) => b.c.d - a.c.d)
    .map(({ i }, k) => [i, k]);
}

/**
 * Animation rules for each piece. `scope` is the CSS selector the rules hang off.
 * Stagger is small (≤ 0.25 s) so the beats stay on the brand timeline.
 */
export function pieceRules(scope: string, prefix: string, variant: Variant, delay = 0, stagger = 0.02) {
  const dur = PIECE_DURATION[variant];
  return pieceOrder()
    .map(([i, k]) => `${scope} .rb-piece[data-i="${i}"]{animation:${prefix}${i} ${dur}s ${f(delay + k * stagger)}s both}`)
    .join("");
}

/**
 * Broken pages keep the small blocks flying: after the fly-in they circle the core for as
 * long as the page is open, tumbling as they go, and never lock. (Reduced motion: they rest scrambled.)
 */
function driftKeyframes(prefix: string) {
  const { standard } = getMark();
  let css = "";
  standard.forEach((c, i) => {
    if (c.core) return;
    const sp = scrambledPolar(c, i);
    const n = 12;
    const steps: Step[] = Array.from({ length: n + 1 }, (_, k) => {
      const p = k / n;
      // Radius breathes a little so the paths don't look like rails.
      const r = sp.r + Math.sin(p * Math.PI * 2 * 2 + i) * 4 - Math.sin(i) * 4;
      return { t: p, at: { r: k === 0 || k === n ? sp.r : r, a: sp.a + p * Math.PI * 2 }, rot: tilt(i) + p * 360 };
    });
    css += keyframes(`${prefix}${i}`, c, steps);
  });
  return css;
}

/** Full CSS for the 404 / error mark: fly in, then keep flying. Solving is done in JS (useSolve). */
export function brokenMarkCss() {
  const dur = PIECE_DURATION.broken;
  const rules = pieceOrder()
    .map(([i, k]) => {
      const d = 0.1 + k * 0.02;
      const period = 12 + jitter(i + 5) * 8;
      return `.rb-broken .rb-piece[data-i="${i}"]{animation:rbb${i} ${dur}s ${f(d)}s both,rbd${i} ${f(period)}s ${f(d + dur)}s infinite linear}`;
    })
    .join("");
  return (
    pieceKeyframes("rbb", "broken") +
    driftKeyframes("rbd") +
    rules +
    `.rb-broken svg{pointer-events:none}.rb-broken button{position:relative;z-index:1}` +
    `.rb-broken .rb-core{animation:rb-core-in .6s ${EASE_OUT} both}` +
    `@keyframes rb-core-in{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}`
  );
}

/* ---------- Header lockup (supplied horizontal lockup SVG) ---------- */

export type LockupData = MarkData & { text: { standard: string; reversed: string } };
let lockupCache: LockupData | null = null;

/** The header lockup's cubes (grouped like the mark) and its wordmark <text>, kept separate. */
export function getLockup(): LockupData {
  if (lockupCache) return lockupCache;
  const s = parse(lockupStandardSvg);
  const r = parse(lockupReversedSvg);
  const coreIdx = s.cubes.reduce((best, c, i, arr) => (c.w > arr[best].w ? i : best), 0);
  const core = { x: s.cubes[coreIdx].cx, y: s.cubes[coreIdx].cy };
  const enrich = (cubes: typeof s.cubes): Cube[] =>
    cubes.map((c, i) => ({ html: c.html, cx: c.cx, cy: c.cy, core: i === coreIdx, d: Math.hypot(c.cx - core.x, c.cy - core.y), a: Math.atan2(c.cy - core.y, c.cx - core.x) }));
  // Use the page's loaded Inter for the wordmark.
  const text = (svg: string) =>
    svg.match(/<text[^>]*>[^<]*<\/text>/)![0].replace(/font-family="[^"]*"/, 'font-family="var(--font-inter), Inter, Helvetica, Arial, sans-serif"');
  lockupCache = { viewBox: s.viewBox, standard: enrich(s.cubes), reversed: enrich(r.cubes), core, text: { standard: text(lockupStandardSvg), reversed: text(lockupReversedSvg) } };
  return lockupCache;
}

/**
 * Header logo: a short version of the approved motion. The small blocks tumble in, orbit and lock,
 * then the wordmark slides in beside the mark. It holds on its first frame while the loader is up
 * (see IntroLoader) and plays once the page has fully loaded.
 */
export function headerCss() {
  const { standard, core } = getLockup();
  const dur = 1.3;
  let css = "";
  const pieces = standard.map((c, i) => ({ c, i })).filter(({ c }) => !c.core).sort((a, b) => b.c.d - a.c.d);
  pieces.forEach(({ c, i }, k) => {
    const d = Math.max(c.d, 8);
    css += keyframes(
      `rbh${i}`,
      c,
      [
        { t: 0, at: { r: d * 1.9 + 34, a: c.a - 2.2 }, rot: spin(i), opacity: 0, ease: "out" },
        { t: 0.3, at: { r: d * 1.6 + 18, a: c.a - 1.3 }, rot: spin(i) * 0.45, opacity: 1, ease: "linear" },
        { t: 0.62, at: { r: d * 1.15 + 4, a: c.a - 0.3 }, rot: spin(i) * 0.1, opacity: 1, ease: "out" },
        { t: 1, at: "home", opacity: 1 },
      ],
      core,
    );
    css += `.rb-head .rb-piece[data-i="${i}"]{animation:rbh${i} ${dur}s ${f(0.15 + k * 0.05)}s both}`;
  });
  css +=
    `.rb-head .rb-core{animation:rbh-core .6s ${EASE_OUT} both}` +
    `.rb-head .rbh-word{animation:rbh-word .6s ${EASE_OUT} ${f(dur - 0.15)}s both}` +
    `@keyframes rbh-core{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}` +
    `@keyframes rbh-word{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}`;
  return css;
}
