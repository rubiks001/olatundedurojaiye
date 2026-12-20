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

/**
 * The mark for public/rubiks-motion.js, which draws it in 3D: each cube's screen centre (from the core's
 * centre), edge length and colours, as [left, right, top] for the light and dark versions.
 * `behind` / `above` settle the one thing a flat drawing can't say: which cubes sit behind the core, or over its top edge.
 */
export function motionCubes(): string {
  const { standard, reversed, core } = getMark();
  const fills = (html: string) => Array.from(html.matchAll(/fill="([^"]+)"/g), (m) => m[1]);
  const coreAt = standard.findIndex((c) => c.core);
  return JSON.stringify(
    standard.map((c, i) => {
      const ys = Array.from(c.html.matchAll(/points="([^"]+)"/g)).flatMap((m) => m[1].trim().split(/\s+/).map((xy) => Number(xy.split(",")[1])));
      const x = +(c.cx - core.x).toFixed(2), y = +(c.cy - core.y).toFixed(2);
      return {
        x,
        y,
        s: +((Math.max(...ys) - Math.min(...ys)) / 2).toFixed(2),
        core: c.core || undefined,
        behind: i < coreAt && y < -20 ? true : undefined,
        above: i > coreAt && y < -20 && x < 40 ? true : undefined,
        line: Number(c.html.match(/stroke-width="([^"]+)"/)?.[1] ?? 1),
        light: fills(c.html),
        dark: fills(reversed[i].html),
      };
    }),
  );
}

/* ---------- Header logo motion (the rest lives in public/rubiks-motion.js) ----------
 * Ease out, no bounce. Things move inwards. The small blocks tumble as they orbit, then unwind to 0° as they lock.
 */

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const f = (n: number) => n.toFixed(2);

/** Seeded jitter so the motion is identical on server, client and every visit. */
function jitter(i: number) {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return x - Math.floor(x);
}

type Polar = { r: number; a: number };
type Step = { t: number; at: Polar | "home"; rot?: number; opacity?: number; ease?: "out" | "linear" };
type Point = { x: number; y: number };

function transformFor(c: Cube, p: Polar | "home", rot: number, core: Point) {
  const r = ` rotate(${f(rot)}deg)`;
  if (p === "home") return `translate(0px,0px)${r}`;
  return `translate(${f(core.x + p.r * Math.cos(p.a) - c.cx)}px,${f(core.y + p.r * Math.sin(p.a) - c.cy)}px)${r}`;
}

/** How far each small block tumbles on its way in (deg). Clockwise, with the orbit. */
const spin = (i: number) => -(300 + jitter(i + 3) * 240);

function keyframes(name: string, c: Cube, steps: Step[], core: Point) {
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
