/*
 * Rubiks logo motion, in real 3D (Brand Guidelines v1.2 p.16, matched to rubiks-logo-animation.mp4).
 * Twelve cubes in space, drawn to a canvas through the logo's own isometric camera, so the last
 * frame is the supplied mark exactly. Plain script, no dependencies: it has to run before React does.
 *
 *   loader  the page-load animation (#rb-loader): "full" on the first visit, "reload" after that
 *   scene   the 404 / error mark: cubes circle the core, can be dragged, and can be solved
 */
(function () {
  if (window.RubiksMotion) return;
  var COS = Math.sqrt(3) / 2, CORE = 22, TAU = Math.PI * 2;
  var root = document.documentElement;
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };
  var out = function (u, p) { return 1 - Math.pow(1 - clamp(u, 0, 1), p || 3); };
  var inOut = function (u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  var mix = function (a, b, u) { return a + (b - a) * u; };
  var noise = function (i) { var x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  var reduced = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };

  /** Screen point (logo units, from the core's centre) at a given X+Y+Z depth → a point in space. */
  function unproject(x, y, depth) {
    var s = (y + depth) / 1.5, d = x / COS;
    return [(s + d) / 2, depth - s, (s - d) / 2];
  }

  /** Each supplied cube: screen centre, edge length, colours. Works out where it sits in space. */
  function load(canvas) {
    var data = JSON.parse(canvas.dataset.cubes);
    var list = data.map(function (c, i) {
      var core = c.core;
      // Height of the small cube's centre. The four at the back sit lower, and the tiny one on the top edge
      // higher, so that every cube overlaps its neighbours in the same order as in the logo.
      var y = core ? 0 : c.behind ? 10 : c.above ? 28 : 22;
      var p = core ? [0, 0, 0] : unproject(c.x, c.y, 2 * c.y + 3 * y);
      return {
        i: i, core: core, s: c.s, light: c.light, dark: c.dark, line: c.line, home: p,
        r: Math.hypot(p[0], p[2]), a: Math.atan2(p[2], p[0]), y: p[1],
        axis: (function () { var a = noise(i + 2) * TAU, z = noise(i + 9) * 1.2 - 0.6, k = Math.sqrt(1 - z * z); return [k * Math.cos(a), z, k * Math.sin(a)]; })(),
      };
    });
    // Big cubes lead, small ones follow.
    list.filter(function (c) { return !c.core; }).sort(function (a, b) { return b.s - a.s; }).forEach(function (c, k) { c.k = k; });
    return list;
  }

  /** Turn v by angle g about a unit axis. */
  function turn(v, n, g) {
    var c = Math.cos(g), s = Math.sin(g), d = (n[0] * v[0] + n[1] * v[1] + n[2] * v[2]) * (1 - c);
    return [
      v[0] * c + (n[1] * v[2] - n[2] * v[1]) * s + n[0] * d,
      v[1] * c + (n[2] * v[0] - n[0] * v[2]) * s + n[1] * d,
      v[2] * c + (n[0] * v[1] - n[1] * v[0]) * s + n[2] * d,
    ];
  }
  var UP = [0, -1, 0]; // turning about this takes the front of the cube to the left, as in the film
  // axis, side, colour index (0 left, 1 right, 2 top), corners
  var FACES = [];
  [[2, 0], [0, 1], [1, 2]].forEach(function (f) {
    [1, -1].forEach(function (side) {
      var u = (f[0] + 1) % 3, w = (f[0] + 2) % 3;
      FACES.push({ ax: f[0], side: side, col: f[1], pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) { var v = [0, 0, 0]; v[f[0]] = side; v[u] = q[0] * side; v[w] = q[1]; return v; }) });
    });
  });

  function Stage(canvas) {
    var ctx = canvas.getContext("2d"), cubes = load(canvas), w = 0, h = 0, dpr = 1;
    this.cubes = cubes;
    this.fit = function () {
      var nw = canvas.clientWidth, nh = canvas.clientHeight, nd = Math.min(window.devicePixelRatio || 1, 2);
      if (nw !== w || nh !== h || nd !== dpr) { w = nw; h = nh; dpr = nd; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    };
    /**
     * poses[i] = { p: centre in space, g: tumble angle, n: tumble axis, z: size, o: opacity }
     * view = { x, y: where the core's centre lands (px), k: px per logo unit, q: perspective (0 = the logo's flat camera) }
     */
    this.draw = function (poses, view) {
      this.fit();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = "round";
      var night = root.dataset.theme === "dark";
      var cam = function (v) { var m = view.k / (1 - (v[0] + v[1] + v[2]) * view.q); return [view.x + (v[0] - v[2]) * COS * m, view.y + ((v[0] + v[2]) / 2 - v[1]) * m]; };
      var core, front = [], back = [];
      cubes.forEach(function (c) { if (c.core) core = poses[c.i]; });
      cubes.forEach(function (c) {
        var pose = poses[c.i], p = pose.p;
        pose.at = cam(p);
        if (c.core) return;
        // In front if it is past any side of the core that faces us. Exact for solid cubes that don't touch.
        var v = turn(p, core.n, -core.g), m = turn([1, 1, 1], core.n, -core.g), edge = CORE * core.z;
        var ahead = [0, 1, 2].some(function (k) { return v[k] * (m[k] < 0 ? -1 : 1) > edge; });
        (ahead ? front : back).push(c);
      });
      var byDepth = function (a, b) { var p = poses[a.i].p, q = poses[b.i].p; return p[0] + p[1] + p[2] - q[0] - q[1] - q[2]; };
      var order = back.sort(byDepth).concat(cubes.filter(function (c) { return c.core; }), front.sort(byDepth));
      order.forEach(function (c) {
        var pose = poses[c.i], half = (c.s / 2) * pose.z;
        if (pose.o <= 0 || half <= 0) return;
        ctx.globalAlpha = pose.o;
        FACES.forEach(function (f) {
          var pts = f.pts.map(function (v) { var t = turn([v[0] * half, v[1] * half, v[2] * half], pose.n, pose.g); return cam([t[0] + pose.p[0], t[1] + pose.p[1], t[2] + pose.p[2]]); });
          var area = 0;
          for (var j = 0; j < 4; j++) { var a = pts[j], b = pts[(j + 1) % 4]; area += a[0] * b[1] - b[0] * a[1]; }
          if (area > -0.01) return; // faces away
          var fill = (night ? c.dark : c.light)[f.col], outlined = fill === "#FFFFFF";
          ctx.beginPath();
          pts.forEach(function (q, j) { if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
          ctx.closePath();
          ctx.fillStyle = fill;
          ctx.fill();
          ctx.strokeStyle = outlined ? "#4C1D95" : fill;
          ctx.lineWidth = outlined ? c.line * view.k * pose.z : 0.4; // the hairline closes seams between faces
          ctx.stroke();
        });
      });
      ctx.globalAlpha = 1;
    };
  }

  var ring = function (r, a, y) { return [r * Math.cos(a), y, r * Math.sin(a)]; };

  /* ---------- The approved film: Scatter 0 · Orbit 1.4 · Settle 2.8 · Lockup 4.5 ---------- */
  function film(c, t) {
    if (c.core) {
      var left = Math.pow(1 - clamp(t / 2.6, 0, 1), 1.95);
      return { p: [0, 0, 0], n: UP, g: -2.7 * left, z: mix(0.62, 1, out(t / 0.6)), o: clamp(t / 0.25, 0, 1) };
    }
    var t0 = 0.1 + c.k * 0.05, t1 = 2.4 + c.k * 0.04, f = Math.pow(1 - clamp((t - t0) / (t1 - t0), 0, 1), 2.1);
    return {
      p: ring(c.r + f * 52 + f * f * f * 170, c.a - f * 4.3, c.y + f * 16),
      n: c.axis, g: f * 5.5, z: mix(1, 0.8, f), o: clamp((t - t0) / 0.35, 0, 1),
    };
  }
  var filmDepth = function (t) { return 0.0024 * Math.pow(1 - clamp(t / 2.7, 0, 1), 0.8); };

  function loader() {
    var box = document.getElementById("rb-loader"), kind = root.dataset.intro;
    if (!box || (kind !== "full" && kind !== "reload") || document.querySelector(".rb-broken")) return;
    var canvas = box.querySelector("canvas"), mark = box.querySelector(".rbl-mark"), name = box.querySelector(".rbl-name"), desc = box.querySelector(".rbl-desc");
    var stage = new Stage(canvas), full = kind === "full", start = 0;
    function frame(now) {
      if (!start) { start = now; window.__rbIntroStart = Date.now(); }
      if (root.dataset.intro !== kind) return; // finished or skipped
      var s = (now - start) / 1000;
      var t = full ? s : 1.45 + s * 1.15; // a reload plays only the last of the orbit and the settle
      var b = mark.getBoundingClientRect();
      // 132.2 × 92 is the mark's artboard; the core's centre is at 56.1, 46 in it.
      var k = Math.min(b.width / 132.2, b.height / 92), x = b.left + b.width / 2 - 10 * k, y = b.top + b.height / 2;
      if (full) { // big and centred first, then it slides left and the name fades in beside it
        var u = inOut((t - 3.6) / 0.85), big = Math.min(1.5, (innerWidth * 0.8) / (132.2 * k));
        x = mix(innerWidth / 2, x, u);
        y = mix(innerHeight / 2, y, u);
        k *= mix(big, 1, u);
        name.style.opacity = out((t - 3.95) / 0.45, 2);
        desc.style.opacity = out((t - 4.3) / 0.4, 2);
      }
      var poses = stage.cubes.map(function (c) { var p = film(c, t); if (!full) p.o = clamp(s / 0.25, 0, 1); return p; });
      stage.draw(poses, { x: x, y: y, k: k, q: filmDepth(t) });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 404 and error pages: the cubes never lock by themselves ---------- */
  var GRAB = { mouse: 14, other: 26 }, SNAP = 18, HELD = 170;

  /** opts: { canvas, anchor, area, onCount(placed, total) } */
  function scene(opts) {
    var canvas = opts.canvas, area = opts.area, stage = new Stage(canvas), still = reduced();
    var small = stage.cubes.filter(function (c) { return !c.core; });
    var now = 0, raf = 0, dead = false, held = null, view = null, poses = [], coreTurn = still ? -0.45 : -2.2, waiting = [];
    var st = {}; // per cube: how it is moving
    small.forEach(function (c) { st[c.i] = { mode: "fly", since: 0, edge: !still }; });

    var placed = function () { return small.filter(function (c) { return st[c.i].mode === "home" || st[c.i].mode === "lock"; }).length; };
    var tell = function () { opts.onCount(placed(), small.length); };
    var ease = function (c, u, from, to) { return { p: from.p.map(function (v, j) { return mix(v, to.p[j], u); }), n: from.n, g: mix(from.g, to.g, u), z: mix(from.z, to.z, u), o: 1 }; };
    var atHome = function (c) { return { p: c.home, n: c.axis, g: 0, z: 1, o: 1 }; };

    /** A wide, slow ring round the core. Each cube has its own pace and tumble. */
    function flying(c, s) {
      var t = now - s.since, f = s.edge ? Math.pow(1 - clamp(t / (1.9 + c.k * 0.05), 0, 1), 2.2) : 0;
      var pace = 0.34 + noise(c.i + 5) * 0.16;
      var pose = {
        p: ring(c.r + 18 + noise(c.i) * 14 + f * 60 + f * f * f * 150, c.a + 0.9 + (noise(c.i + 7) - 0.5) * 1.4 + now * pace - f * 3.6, c.y + (noise(c.i + 3) - 0.6) * 26 + Math.sin(now * 0.7 + c.i) * 4),
        n: c.axis, g: 0.7 + c.i + now * (0.25 + noise(c.i + 11) * 0.3), z: 1, o: s.edge ? clamp((t - c.k * 0.04) / 0.35, 0, 1) : 1,
      };
      return s.edge ? pose : ease(c, out(t / 1.4), { p: c.home, n: c.axis, g: 0, z: 1 }, pose);
    }
    function poseOf(c) {
      if (c.core) return { p: [0, 0, 0], n: UP, g: coreTurn, z: 1, o: 1 };
      var s = st[c.i];
      if (s.mode === "fly") return flying(c, s);
      if (s.mode === "home") return atHome(c);
      if (s.mode === "lock") {
        var u = (now - s.since) / s.time;
        if (still || u >= 1) { s.mode = "home"; return atHome(c); }
        var e = out(u), full = Math.round(s.from.g / TAU) * TAU, pose = ease(c, e, s.from, { p: c.home, g: full, z: 1 });
        if (s.spin) { // it was circling: spiral in, the way it was already going
          pose.p = ring(mix(s.r, c.r, e), mix(s.a, s.aim, e), mix(s.from.p[1], c.y, e));
        }
        return pose;
      }
      return { p: unproject(s.x, s.y, HELD), n: c.axis, g: s.g, z: s.mode === "held" ? 1.12 : 1, o: 1 };
    }
    function lock(c, delay, time) {
      var s = st[c.i], from = poseOf(c), a = Math.atan2(from.p[2], from.p[0]), spin = s.mode === "fly", aim = c.a;
      while (aim < a - 0.2) aim += TAU;
      st[c.i] = { mode: "lock", since: now + delay, time: still ? 0.001 : time, from: from, spin: spin, r: Math.hypot(from.p[0], from.p[2]), a: a, aim: aim };
    }

    var first = 0, last = 0;
    function frame(ms) {
      if (dead) return;
      if (!first) first = ms;
      var t = (ms - first) / 1000, dt = Math.min(t - last, 0.1);
      last = t;
      now = still ? 3 : t;
      var solved = placed() === small.length;
      // The core eases to a slightly wrong angle and sways there; it only squares up when solved.
      var target = solved ? 0 : -0.42 + (still ? 0 : Math.sin(now * 0.5) * 0.1);
      coreTurn += (target - coreTurn) * (still ? 1 : 1 - Math.exp(-dt * 3));
      if (solved && Math.abs(coreTurn) < 0.002) coreTurn = 0;
      var c = canvas.getBoundingClientRect(), b = opts.anchor.getBoundingClientRect(), k = Math.min(b.width / 132.2, b.height / 92);
      view = { x: b.left - c.left + b.width / 2 - 6 * k, y: b.top - c.top + b.height / 2, k: k, q: 0 };
      poses = [];
      stage.cubes.forEach(function (q) { poses[q.i] = poseOf(q); });
      stage.draw(poses, view);
      if (waiting.length && solved && small.every(function (q) { return st[q.i].mode === "home"; })) waiting.splice(0).forEach(function (f) { f(); });
      raf = requestAnimationFrame(frame);
    }
    if (still) now = 3; // reduced motion: one settled, scattered pose

    /* Dragging: mouse, pen or finger. */
    function near(x, y, reach, target) {
      if (!view || (target instanceof Element && target.closest("a,button"))) return null;
      var c = canvas.getBoundingClientRect(), best = null, gap = reach;
      small.forEach(function (q) {
        var at = poses[q.i].at, d = Math.hypot(x - c.left - at[0], y - c.top - at[1]) - q.s * view.k * 0.8;
        if (d < gap) { best = q; gap = d; }
      });
      return best;
    }
    var units = function (e) {
      var c = canvas.getBoundingClientRect(), b = area.getBoundingClientRect();
      return [(clamp(e.clientX, b.left + 12, b.right - 12) - c.left - view.x) / view.k, (clamp(e.clientY, b.top + 12, b.bottom - 12) - c.top - view.y) / view.k];
    };
    function down(e) {
      if (held || e.button !== 0) return;
      var c = near(e.clientX, e.clientY, e.pointerType === "mouse" ? GRAB.mouse : GRAB.other, e.target);
      if (!c) return;
      e.preventDefault();
      var m = units(e), at = poses[c.i].at, x = (at[0] - view.x) / view.k, y = (at[1] - view.y) / view.k;
      st[c.i] = { mode: "held", x: x, y: y, g: poses[c.i].g };
      held = { c: c, id: e.pointerId, dx: x - m[0], dy: y - m[1] };
      area.style.cursor = "grabbing";
      root.style.userSelect = "none";
      tell();
    }
    function move(e) {
      if (!held) {
        if (e.pointerType === "mouse") area.style.cursor = area.contains(e.target) && near(e.clientX, e.clientY, GRAB.mouse, e.target) ? "grab" : "";
        return;
      }
      if (e.pointerId !== held.id) return;
      var m = units(e), s = st[held.c.i];
      s.x = m[0] + held.dx;
      s.y = m[1] + held.dy;
    }
    function up(e) {
      if (!held || (e && e.pointerId !== held.id)) return;
      var c = held.c, s = st[c.i], hx = (c.home[0] - c.home[2]) * COS, hy = (c.home[0] + c.home[2]) / 2 - c.home[1];
      held = null;
      area.style.cursor = "";
      root.style.userSelect = "";
      s.mode = "parked";
      if (Math.hypot(s.x - hx, s.y - hy) * view.k <= SNAP) { lock(c, 0, 0.35); tell(); }
    }
    // Stop the page scrolling only when a finger lands on a cube.
    function touch(e) { var t = e.touches[0]; if (held || near(t.clientX, t.clientY, GRAB.other, e.target)) e.preventDefault(); }

    area.addEventListener("pointerdown", down);
    area.addEventListener("touchstart", touch, { passive: false });
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    raf = requestAnimationFrame(frame);
    tell();

    return {
      /** Every loose cube spirals in and locks. Resolves once the logo is whole. */
      solve: function () {
        small.forEach(function (c) { var m = st[c.i].mode; if (m !== "home" && m !== "lock") lock(c, still ? 0 : c.k * 0.03, 1.1); });
        held = null;
        tell();
        return new Promise(function (done) { waiting.push(done); });
      },
      /** The cubes drift back out of the logo. */
      scramble: function () {
        small.forEach(function (c) { st[c.i] = { mode: "fly", since: still ? now - 9 : now, edge: false }; });
        tell();
      },
      /** For tests: where each loose cube and its place are, in page pixels. */
      spots: function () {
        var c = canvas.getBoundingClientRect();
        return small.map(function (q) { var at = poses[q.i].at; return { i: q.i, x: c.left + at[0], y: c.top + at[1], hx: c.left + view.x + (q.home[0] - q.home[2]) * COS * view.k, hy: c.top + view.y + ((q.home[0] + q.home[2]) / 2 - q.home[1]) * view.k, mode: st[q.i].mode }; });
      },
      destroy: function () {
        dead = true;
        cancelAnimationFrame(raf);
        up();
        area.style.cursor = "";
        area.removeEventListener("pointerdown", down);
        area.removeEventListener("touchstart", touch);
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
      },
    };
  }

  window.RubiksMotion = { scene: scene };
  dispatchEvent(new Event("rubiks-motion"));

  // The script can arrive before the loader's markup has been parsed.
  (function wait(tries) {
    if (document.getElementById("rb-loader")) loader();
    else if (tries && root.dataset.intro !== "skip") requestAnimationFrame(function () { wait(tries - 1); });
  })(600);
})();
