/*
 * The homepage hero: "Beautiful chaos, engineered." One big cube and 40 small ones swirl loose, then build a chip
 * (hardware), a laptop (software) and a neural network (AI) out of the same pieces. Drawn with WebGL2 in one
 * instanced call, through the logo's isometric camera, in the logo's colours.
 */
type V3 = [number, number, number];
type Q = [number, number, number, number];
type Ink = keyof typeof INKS;
/** A box at rest: centre, size, turn, and its ±Z, ±X and ±Y faces (left, right and top from the front). */
type Pose = { p: V3; s: V3; q: Q; ink: [Ink, Ink, Ink] };
type Box = { p: V3; v: V3; q: Q; w: V3; s: V3; c: number[]; wait: number; pose: Pose };

export const FORMS = ["Chaos", "Hardware", "Software", "AI"] as const;
export type HeroScene = { go(form: number): void; pause(on: boolean): void; destroy(): void };

const SMALL = 40, TAU = Math.PI * 2, STAY = [4.5, 6.5, 6.5, 6.5];
/** Light and dark versions, as in the supplied marks. The last three are for code on the laptop's screen. */
const INKS = {
  deep: ["#4C1D95", "#C4B5FD"], purple: ["#7C3AED", "#E4DCFF"], blue: ["#0A5CFF", "#9DBBFF"], white: ["#FFFFFF", "#FFFFFF"],
  code: ["#F3EFFD", "#1A1033"], code2: ["#9DBBFF", "#0A5CFF"], code3: ["#C4B5FD", "#7C3AED"],
} as const;
const LOOKS: Pose["ink"][] = [["deep", "purple", "white"], ["blue", "purple", "white"], ["deep", "purple", "blue"], ["deep", "blue", "purple"]];
const CORE = LOOKS[0];

const NONE: Q = [0, 0, 0, 1];
const noise = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const about = (n: V3, g: number): Q => { const s = Math.sin(g / 2); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(g / 2)]; };
const join = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
function towards(a: Q, b: Q, u: number): Q {
  const k = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -u : u;
  const q = a.map((n, i) => n * (1 - u) + b[i] * k) as Q, l = Math.hypot(...q) || 1;
  return q.map((n) => n / l) as Q;
}
const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const at = (p: V3, s: V3, ink: Pose["ink"], q: Q = NONE): Pose => ({ p, s, q, ink });

/* ---------- The four arrangements. Each returns the core first, then 40 small boxes. t = seconds since it began. ---------- */

function chaos(t: number): Pose[] {
  const out = [at([0, 0, 0], [4.4, 4.4, 4.4], CORE, about([0, 1, 0], -0.25 + Math.sin(t * 0.4) * 0.2))];
  for (let i = 0; i < SMALL; i++) {
    const s = 0.35 + noise(i) ** 2 * 0.85, r = 4 + noise(i + 50) * 2.7, a = noise(i + 90) * TAU + t * (0.22 + noise(i + 7) * 0.25);
    const axis = unit([noise(i + 1) - 0.5, noise(i + 2) - 0.5, noise(i + 3) - 0.5]);
    out.push(at([r * Math.cos(a), (noise(i + 30) - 0.5) * 6 + Math.sin(t * 0.8 + i) * 0.3, r * Math.sin(a)], [s, s, s], LOOKS[i % 4], about(axis, i + t * (0.4 + noise(i + 11) * 0.6))));
  }
  return out;
}

function chip(t: number): Pose[] {
  const out = [at([0, 0, 0], [5, 0.8, 5], CORE), at([0, 0.56, 0], [2.4, 0.32, 2.4], LOOKS[2])];
  for (let side = 0; side < 4; side++) {
    const along = side % 2 === 0, sign = side < 2 ? 1 : -1;
    const put = (far: number, off: number, y: number, long: number, wide: number, high: number, ink: Pose["ink"]) =>
      out.push(at(along ? [far * sign, y, off] : [off, y, far * sign], along ? [long, high, wide] : [wide, high, long], ink));
    for (let k = -2; k <= 2; k++) put(2.8, k * 0.9, -0.15, 0.6, 0.42, 0.24, LOOKS[1]);
    for (const k of [-0.9, 0.9]) {
      const beat = Math.max(0, Math.sin(t * 2.6 - side * 1.5 - k)) ** 6; // a signal reaches each part in turn
      put(3.95, k, -0.3, 1.8, 0.14, 0.1, ["blue", "blue", "blue"]);
      put(5.2, k, 0.1 + beat * 0.45, 0.85, 0.85, 0.85, LOOKS[k > 0 ? 3 : 2]);
    }
  }
  for (const [x, z] of [[4.3, 4.3], [-4.3, 4.3], [4.3, -4.3]]) out.push(at([x, 0.3, z], [0.8, 1.4, 0.8], LOOKS[0]));
  return out;
}

const ROWS = [[0, 1.1, 2.2, 1.3], [0.6, 0.8, 1.7, 1], [0.6, 1.6, 0.9, 1.5], [1.2, 1.2, 1.5, 0.7], [0.6, 0.7, 2.1, 0.9], [0, 0.9, 0.5, 0.6]];
function laptop(t: number): Pose[] {
  const back = -1.9, face = back + 0.26;
  const out = [at([0, 1.2, back], [6.8, 4.5, 0.35], CORE), at([0, -1.25, 0.2], [6.8, 0.35, 4.5], CORE), at([0, 3.05, face], [6.3, 0.42, 0.14], ["purple", "purple", "white"])];
  for (let i = 0; i < 3; i++) out.push(at([-2.8 + i * 0.4, 3.05, face + 0.1], [0.2, 0.2, 0.2], [(["white", "code2", "code3"] as const)[i], "deep", "deep"]));
  // Code types itself in, holds, then starts over.
  const typed = (t % 9) * 5.5;
  let seg = 0, cursor: V3 = [-2.9, 2.35, face + 0.04];
  ROWS.forEach(([indent, ...words], r) => {
    let x = -2.9 + indent;
    words.forEach((w, k) => {
      const full = w * 0.95, long = full * clamp(typed - seg++), y = 2.35 - r * 0.52;
      out.push(at([x + long / 2, y, face], [Math.max(long, 0.001), 0.26, 0.14], [(["code3", "code", "code2"] as const)[(r + k) % 3], "deep", "deep"]));
      if (long > 0) cursor = [x + long + 0.16, y, face + 0.04];
      x += full + 0.2;
    });
  });
  out.push(at(cursor, [0.12, t % 1 < 0.6 || typed < 18 ? 0.4 : 0.001, 0.14], ["code", "code", "code"]));
  for (let i = 0; i < 16; i++) {
    const down = typed < 18 && Math.floor(t * 11) % 16 === (i * 7) % 16 ? 0.1 : 0;
    out.push(i < 15 ? at([-2.4 + (i % 5) * 1.2, -1 - down, -1 + Math.floor(i / 5) * 0.95], [0.95, 0.16, 0.7], LOOKS[i % 7 === 3 ? 2 : 0]) : at([0, -1 - down, 1.8], [3.4, 0.16, 0.55], LOOKS[2]));
  }
  return out;
}

function network(t: number): Pose[] {
  const spot = (u: number, y: number): V3 => [u * Math.SQRT1_2, y, -u * Math.SQRT1_2]; // flat on to the camera
  const L = [[3.6, 1.2, -1.2, -3.6].map((y) => spot(-5, y)), [spot(0, 0), spot(0, 3.9), spot(0, -3.9)], [3.6, 1.2, -1.2, -3.6].map((y) => spot(5, y))];
  const beat = (x: number) => 1 + 0.22 * Math.max(0, Math.cos((t * 0.5 - x) * TAU)) ** 8; // nodes swell as signals arrive
  const node = (p: V3, s: number, ink: Pose["ink"]) => at(p, [s, s, s], ink);
  const out = [node(L[1][0], 2.5 * beat(0.5), CORE)];
  L[0].forEach((p, i) => out.push(node(p, 1.05 * beat(0), LOOKS[i % 2 ? 1 : 0])));
  [1, 2].forEach((i) => out.push(node(L[1][i], 1.25 * beat(0.5), LOOKS[3])));
  L[2].forEach((p, i) => out.push(node(p, 1.05 * beat(1), LOOKS[i % 2 ? 2 : 0])));
  const rod = (a: V3, b: V3, ink: Ink) => {
    const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], long = Math.hypot(...d), n = unit(d), g = Math.acos(clamp(n[0], -1, 1));
    out.push(at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [long, 0.09, 0.09], [ink, ink, ink], about(unit([0, -n[2], n[1]]), g)));
  };
  for (const mid of L[1]) for (let i = 0; i < 4; i++) { rod(L[0][i], mid, "purple"); rod(mid, L[2][i], "blue"); }
  for (let i = 0; i < 6; i++) {
    const turn = Math.floor(t * 0.5), u = (t * 0.5) % 1, a = L[0][(i + turn) % 4], b = L[1][i % 3], c = L[2][(i * 3 + turn) % 4];
    const [from, to, k] = u < 0.5 ? [a, b, u * 2] : [b, c, u * 2 - 1];
    out.push(node([0, 1, 2].map((j) => from[j] + (to[j] - from[j]) * k) as V3, 0.42, ["blue", "blue", "white"]));
  }
  return out;
}

const BUILD = [chaos, chip, laptop, network];
/** A good moment to stand still at, for reduced motion. */
const POSED = [2, 1, 4, 0.6];

/* ---------- Drawing ---------- */

const VERT = `#version 300 es
in vec3 corner; in vec3 normal; in vec3 pos; in vec4 rot; in vec3 size; in vec3 inkZ; in vec3 inkX; in vec3 inkY;
uniform vec4 view; uniform vec2 scale; uniform vec2 shift;
out vec3 ink; out vec3 local; flat out vec3 hold; flat out vec3 face;
vec3 spin(vec3 v, vec4 q){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
void main(){
  vec3 p = spin(spin(corner*size, rot) + pos, view);
  float x = (p.x - p.z)*0.70710678, y = (2.0*p.y - p.x - p.z)*0.40824829, d = (p.x + p.y + p.z)*0.57735027;
  gl_Position = vec4(vec2(x, y)*scale + shift, -d/40.0, 1.0);
  vec3 n = abs(normal);
  ink = inkZ*n.z + inkX*n.x + inkY*n.y;
  local = corner*size; hold = size*0.5; face = n;
}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 ink; in vec3 local; flat in vec3 hold; flat in vec3 face; uniform float show; uniform float line; out vec4 color;
void main(){
  vec3 gap = hold - abs(local) + face*1e3;           // distance to the face's own edges
  float edge = min(gap.x, min(gap.y, gap.z)), soft = fwidth(edge);
  float white = step(0.985, min(ink.r, min(ink.g, ink.b)));   // white faces get the logo's purple outline
  vec3 c = mix(ink, vec3(0.298, 0.114, 0.584), white*(1.0 - smoothstep(line - soft, line + soft, edge)));
  color = vec4(c*show, show);
}`;

function cubeMesh() {
  const out: number[] = [];
  for (let axis = 0; axis < 3; axis++) for (const side of [1, -1]) {
    const a = (axis + 1) % 3, b = (axis + 2) % 3;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      const p = [0, 0, 0], n = [0, 0, 0];
      p[axis] = side / 2; p[a] = u / 2; p[b] = v / 2; n[axis] = side;
      out.push(...p, ...n);
    }
  }
  return new Float32Array(out);
}

/** Starts the scene. Returns null without WebGL2, so the caller can show the plain logo instead. */
export function heroCubes(canvas: HTMLCanvasElement, area: HTMLElement, onForm: (form: number, byHand: boolean) => void): HeroScene | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
  if (!gl) return null;
  const root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = () => "lite" in root.dataset;

  const program = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const uni = (n: string) => gl.getUniformLocation(program, n);
  const uView = uni("view"), uScale = uni("scale"), uShift = uni("shift"), uShow = uni("show"), uLine = uni("line");
  const attr = (name: string, n: number, stride: number, offset: number, each: number) => {
    const l = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride * 4, offset * 4); gl.vertexAttribDivisor(l, each);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cubeMesh(), gl.STATIC_DRAW);
  attr("corner", 3, 6, 0, 0); attr("normal", 3, 6, 3, 0);
  const data = new Float32Array((SMALL + 1) * 19);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  ([["pos", 3, 0], ["rot", 4, 3], ["size", 3, 7], ["inkZ", 3, 10], ["inkX", 3, 13], ["inkY", 3, 16]] as const).forEach(([n, c, o]) => attr(n, c, 19, o, 1));
  gl.enable(gl.DEPTH_TEST);

  const rgb = (ink: Ink) => { const h = INKS[ink][root.dataset.theme === "dark" ? 1 : 0]; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
  const paint = (pose: Pose) => pose.ink.flatMap(rgb);

  let form = 0, t = still ? POSED[0] : 0, stay = 0, raf = 0, last = 0, drawn = 0, born = 0;
  let shown = true, ready = root.dataset.intro === "skip" || !root.dataset.intro, frozen = false, touring = !still, dead = false, gone = false;
  let yaw = 0, pitch = 0, yawSpeed = 0, held: { id: number; x: number; y: number; far: number } | null = null, mouse: { x: number; y: number } | null = null;
  let burst = 0, scale = 1, w = 0, h = 0;
  const boxes: Box[] = chaos(t).map((pose) => ({ p: [...pose.p], v: [0, 0, 0], q: pose.q, w: [0, 0, 0], s: [...pose.s], c: paint(pose), wait: 0, pose }));

  const view = () => join(about([Math.SQRT1_2, 0, -Math.SQRT1_2], pitch), about([0, 1, 0], yaw));
  function draw(show: number) {
    const nw = canvas.clientWidth, nh = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, lite() ? 1 : 2);
    if (!nw || !nh || gone) return;
    if (canvas.width !== Math.round(nw * dpr) || canvas.height !== Math.round(nh * dpr)) { canvas.width = Math.round(nw * dpr); canvas.height = Math.round(nh * dpr); }
    w = nw; h = nh;
    scale = Math.min(area.clientWidth / 14.4, area.clientHeight / 11.6); // px per unit
    boxes.forEach((b, i) => data.set([...b.p, ...b.q, ...b.s, ...b.c], i * 19));
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    gl!.uniform4fv(uView, view()); gl!.uniform2f(uScale, (2 * scale) / w, (2 * scale) / h); gl!.uniform2f(uShift, 0, 0);
    gl!.uniform1f(uShow, show); gl!.uniform1f(uLine, Math.max(0.05, 1.1 / scale));
    gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, data);
    gl!.drawArraysInstanced(gl!.TRIANGLES, 0, 36, boxes.length);
  }

  function begin(next: number, byHand: boolean) {
    form = next; stay = 0; t = still ? POSED[next] : 0;
    boxes.forEach((b, i) => {
      b.wait = i ? noise(i + 70) * 0.55 : 0.1;
      const sweep = 1.4 + noise(i + 20); // set off round the middle, so paths curve in
      if (i) { b.v[0] += b.p[2] * sweep; b.v[2] -= b.p[0] * sweep; }
    });
    onForm(form, byHand);
    if (still) snap(); else wake();
  }
  function snap() {
    BUILD[form](t).forEach((pose, i) => Object.assign(boxes[i], { p: [...pose.p], q: pose.q, s: [...pose.s], c: paint(pose), pose }));
    draw(1);
  }

  /** Everything flies apart, then comes back together as the next thing. */
  function shatter() {
    if (still) return begin((form + 1) % BUILD.length, true);
    touring = false;
    burst = 0.5;
    boxes.forEach((b, i) => {
      const out = unit([b.p[0] + noise(i + 5) - 0.5, b.p[1] + noise(i + 6) - 0.3, b.p[2] + noise(i + 8) - 0.5]), k = i ? 11 + noise(i + 9) * 11 : 0;
      for (let j = 0; j < 3; j++) { b.v[j] += out[j] * k; b.w[j] = (noise(i * 3 + j) - 0.5) * (i ? 22 : 5); }
    });
    wake();
  }

  function step(dt: number) {
    if (!frozen) { t += dt; stay += dt; }
    if (burst > 0 && (burst -= dt) <= 0) begin((form + 1) % BUILD.length, true);
    else if (touring && !frozen && !held && stay > STAY[form]) begin((form + 1) % BUILD.length, false);
    if (!held) {
      yaw += yawSpeed * dt; yawSpeed *= Math.exp(-1.6 * dt);
      if (Math.abs(yaw) > Math.PI) yaw -= Math.sign(yaw) * TAU;
      const home = clamp(1 - Math.abs(yawSpeed) / 0.8) * (1 - Math.exp(-1.5 * dt)); // once slow, it drifts back to the front
      yaw += ((frozen ? 0 : Math.sin(t * 0.45) * 0.12) - yaw) * home; pitch -= pitch * home;
    }
    const want = BUILD[form](t), v = view();
    // Screen directions, back in the scene's own space.
    const back: Q = [-v[0], -v[1], -v[2], v[3]];
    const into = (a: V3): V3 => { const r = join(join(back, [...a, 0]), v); return [r[0], r[1], r[2]]; };
    const right = into([Math.SQRT1_2, 0, -Math.SQRT1_2]), up = into([-0.40824829, 0.81649658, -0.40824829]);
    const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let fastest = 0;
    boxes.forEach((b, i) => {
      if ((b.wait -= dt) <= 0) b.pose = want[i];
      const to = b.pose, pull = burst > 0 ? 0 : 46, drag = burst > 0 ? 2.2 : 13.2;
      if (mouse && !held && i) { // the pointer pushes small pieces out of its way
        const x = dot(b.p, right) - mouse.x, y = dot(b.p, up) - mouse.y, d = Math.hypot(x, y) || 0.01;
        if (d < 2.1) {
          const k = ((1 - d / 2.1) * 150 * dt) / d;
          for (let j = 0; j < 3; j++) { b.v[j] += (right[j] * x + up[j] * y) * k; b.w[j] += (noise(i * 3 + j) - 0.5) * 26 * dt; }
        }
      }
      const slow = Math.exp(-drag * dt), ease = 1 - Math.exp(-7 * dt), l = Math.hypot(...b.w);
      for (let j = 0; j < 3; j++) {
        b.v[j] = (b.v[j] + (to.p[j] - b.p[j]) * pull * dt) * slow;
        b.p[j] += b.v[j] * dt;
        b.s[j] += (to.s[j] - b.s[j]) * ease;
        b.w[j] *= Math.exp(-2.6 * dt);
      }
      if (l > 0.01) b.q = join(about(unit(b.w), l * dt), b.q);
      if (burst <= 0) b.q = towards(b.q, to.q, (1 - Math.exp(-8 * dt)) * clamp(1.2 - l / 5));
      const c = paint(to);
      for (let j = 0; j < 9; j++) b.c[j] += (c[j] - b.c[j]) * ease;
      fastest = Math.max(fastest, Math.hypot(...b.v), l, Math.abs(c[0] - b.c[0]) * 9, Math.abs(to.s[0] - b.s[0]));
    });
    return fastest;
  }

  let slowFrames = 0;
  function frame(ms: number) {
    raf = 0;
    if (dead) return;
    if (last && ms - last > 26 && ms - last < 1000) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 40) root.dataset.lite = ""; // keeps arriving late: fewer pixels and frames from here on
    last = ms;
    if (drawn && ms - drawn < (lite() && !held && !mouse && !burst ? 30 : 10)) return wake();
    const dt = clamp((ms - drawn) / 1000, 0.001, 0.04);
    drawn = ms;
    if (!born) born = ms;
    const fastest = step(dt), show = clamp((ms - born) / 500);
    draw(show);
    const resting = frozen && fastest < 0.02 && !held && burst <= 0 && Math.abs(yaw) + Math.abs(yawSpeed) + Math.abs(pitch) < 0.002 && show === 1;
    if (shown && !resting) wake();
  }
  function wake() { if (!raf && !dead && !still && ready && shown) raf = requestAnimationFrame(frame); }

  /* Mouse, pen and finger. Sideways drags turn it; up and down still scrolls the page on phones. */
  const spot = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); return { x: (e.clientX - b.left - b.width / 2) / scale, y: -(e.clientY - b.top - b.height / 2) / scale }; };
  function down(e: PointerEvent) {
    if (held || e.button !== 0) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 };
    yawSpeed = 0;
    area.setPointerCapture(e.pointerId);
    area.style.cursor = "grabbing";
    wake();
  }
  function move(e: PointerEvent) {
    if (held) {
      if (e.pointerId !== held.id) return;
      const dx = e.clientX - held.x, dy = e.clientY - held.y;
      held.x = e.clientX; held.y = e.clientY; held.far += Math.hypot(dx, dy);
      if (held.far < 6) return;
      yaw += dx * 0.011; yawSpeed = clamp(yawSpeed * 0.6 + dx * 0.011 * 60 * 0.4, -9, 9);
      if (e.pointerType === "mouse") pitch = clamp(pitch + dy * 0.006, -0.5, 0.6);
      if (still) draw(1);
    } else if (e.pointerType === "mouse") mouse = spot(e);
    wake();
  }
  function up(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    const tap = held.far < 6 && e.type === "pointerup";
    held = null;
    area.style.cursor = "";
    if (tap) shatter(); else wake();
  }
  const leave = () => { mouse = null; wake(); };
  area.addEventListener("pointerdown", down);
  area.addEventListener("pointermove", move);
  area.addEventListener("pointerup", up);
  area.addEventListener("pointercancel", up);
  area.addEventListener("pointerleave", leave);

  const seen = new IntersectionObserver((l) => { shown = l[l.length - 1].isIntersecting; if (shown) { drawn = last = 0; wake(); } });
  seen.observe(canvas);
  const redraw = () => { if (still) snap(); else if (!raf && born) { draw(1); wake(); } };
  const sized = new ResizeObserver(redraw);
  sized.observe(area);
  // Wait for the loader to leave, and follow the theme.
  const watch = new MutationObserver((l) => {
    if (!ready && root.dataset.intro === "skip") { ready = true; wake(); }
    if (l.some((m) => m.attributeName === "data-theme")) {
      boxes.forEach((b) => { b.c = paint(b.pose); }); // at once: the page's own theme animation does the changing
      redraw();
    }
  });
  watch.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-intro"] });
  const lost = (e: Event) => { e.preventDefault(); gone = true; };
  canvas.addEventListener("webglcontextlost", lost);
  onForm(0, false);
  if (still) snap(); else wake();

  return {
    go(next) { touring = false; burst = 0; begin(next, true); },
    pause(on) { frozen = on; if (!on) { touring = true; stay = 0; } wake(); },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      seen.disconnect(); sized.disconnect(); watch.disconnect();
      area.removeEventListener("pointerdown", down); area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerup", up); area.removeEventListener("pointercancel", up); area.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", lost);
    },
  };
}
