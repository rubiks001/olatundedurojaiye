/*
 * Rubiks logo motion, in real 3D (Brand Guidelines v1.2 p.16, matched to rubiks-logo-animation.mp4).
 * Twelve cubes in space, drawn to a canvas through the logo's own isometric camera, so the last
 * frame is the supplied mark exactly. Plain script, no dependencies: it has to run before React does.
 *
 *   loader  the page-load animation (#rb-loader): "full" on the first visit, "reload" after that
 * Light on weak devices: html[data-lite] (set before first paint from the device's own hints, or here when
 * frames keep arriving late) means fewer pixels, no blur and half the frames while nothing is being touched.
 *
 *   clip    an animation inside a page: the loader's two (Rubiks brand page), "sent" (contact form) and "offline"
 *   scene   the 404 / error mark: cubes circle the core and can be dragged, the core can be spun, and it can all be solved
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
  var lite = function () { return "lite" in root.dataset; };
  var reduced = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };

  /** Feed it every frame's time. When half of the last 40 frames were late, it switches this visit to lite. */
  function watch() {
    var last = 0, seen = 0, late = 0;
    return function (ms) {
      var gap = ms - last;
      last = ms;
      if (lite() || gap > 1000 || gap === ms) return; // a long gap is a hidden tab or a pause, not a slow device
      seen++;
      if (gap > 26) late++;
      if (seen < 40) return;
      if (late >= 20) {
        root.dataset.lite = "";
        try { sessionStorage.setItem("rb-lite", "1"); } catch (e) { void e; }
      }
      seen = late = 0;
    };
  }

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

  /* Turns, as quaternions [x, y, z, w]. */
  var NONE = [0, 0, 0, 1];
  var about = function (n, g) { var s = Math.sin(g / 2); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(g / 2)]; };
  var undo = function (q) { return [-q[0], -q[1], -q[2], q[3]]; };
  /** Turn b first, then a. */
  function join(a, b) {
    return [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
    ];
  }
  function turn(v, q) {
    var x = 2 * (q[1] * v[2] - q[2] * v[1]), y = 2 * (q[2] * v[0] - q[0] * v[2]), z = 2 * (q[0] * v[1] - q[1] * v[0]);
    return [v[0] + q[3] * x + q[1] * z - q[2] * y, v[1] + q[3] * y + q[2] * x - q[0] * z, v[2] + q[3] * z + q[0] * y - q[1] * x];
  }
  var alike = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; };
  /** Part of the way from turn a to turn b, the short way round. */
  function between(a, b, u) {
    var d = alike(a, b), k = d < 0 ? -1 : 1, g = Math.acos(Math.min(1, Math.abs(d))), s = Math.sin(g);
    var p = s < 1e-4 ? 1 - u : Math.sin((1 - u) * g) / s, w = (s < 1e-4 ? u : Math.sin(u * g) / s) * k;
    var q = [0, 1, 2, 3].map(function (j) { return a[j] * p + b[j] * w; }), l = Math.hypot(q[0], q[1], q[2], q[3]);
    return q.map(function (n) { return n / l; });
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
      var nw = canvas.clientWidth, nh = canvas.clientHeight, nd = Math.min(window.devicePixelRatio || 1, lite() ? 1.5 : 2);
      // However big the screen, never push more than this many pixels a frame.
      nd = Math.min(nd, Math.max(lite() ? 0.75 : 1, Math.sqrt((lite() ? 1.5e6 : 6e6) / (nw * nh || 1))));
      if (nw !== w || nh !== h || nd !== dpr) { w = nw; h = nh; dpr = nd; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    };
    /**
     * poses[i] = { p: centre in space, q: turn, z: size, o: opacity }
     * view = { x, y: where the core's centre lands (px), k: px per logo unit, q: perspective (0 = the logo's flat camera) }
     */
    this.draw = function (poses, view, ghost) {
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
        var v = turn(p, undo(core.q)), m = turn([1, 1, 1], undo(core.q)), edge = CORE * core.z;
        var ahead = [0, 1, 2].some(function (k) { return v[k] * (m[k] < 0 ? -1 : 1) > edge; });
        pose.ahead = ahead;
        (ahead ? front : back).push(c);
      });
      var byDepth = function (a, b) { var p = poses[a.i].p, q = poses[b.i].p; return p[0] + p[1] + p[2] - q[0] - q[1] - q[2]; };
      var order = back.sort(byDepth).concat(cubes.filter(function (c) { return c.core; }), front.sort(byDepth));
      if (ghost) order.push(ghost.c);
      order.forEach(function (c, n) {
        var pose = ghost && n === order.length - 1 ? ghost.pose : poses[c.i], half = (c.s / 2) * pose.z;
        if (pose.o <= 0 || half <= 0) return;
        ctx.globalAlpha = pose.o;
        FACES.forEach(function (f) {
          var pts = f.pts.map(function (v) { var t = turn([v[0] * half, v[1] * half, v[2] * half], pose.q); return cam([t[0] + pose.p[0], t[1] + pose.p[1], t[2] + pose.p[2]]); });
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
      return { p: [0, 0, 0], q: about(UP, -2.7 * left), z: mix(0.62, 1, out(t / 0.6)), o: clamp(t / 0.25, 0, 1) };
    }
    var t0 = 0.1 + c.k * 0.05, t1 = 2.4 + c.k * 0.04, f = Math.pow(1 - clamp((t - t0) / (t1 - t0), 0, 1), 2.1);
    return {
      p: ring(c.r + f * 52 + f * f * f * 170, c.a - f * 4.3, c.y + f * 16),
      q: about(c.axis, f * 5.5), z: mix(1, 0.8, f), o: clamp((t - t0) / 0.35, 0, 1),
    };
  }
  var filmDepth = function (t) { return 0.0024 * Math.pow(1 - clamp(t / 2.7, 0, 1), 0.8); };

  /* ---------- Reload: the small cubes keep circling, the core turns slowly the other way, until it has faded out ---------- */
  var LAP = 2.6, CORE_LAP = 6; // seconds a turn
  /** How far round, from the clock, so a second reload carries on where the last one was. */
  var lap = function (time) { return TAU * ((Date.now() / 1000 / time) % 1); };
  function circling(c, s) {
    var o = clamp(s / 0.25, 0, 1);
    if (reduced()) return { p: c.home, q: NONE, z: 1, o: o };
    if (c.core) return { p: [0, 0, 0], q: about(UP, -lap(CORE_LAP)), z: 1, o: o };
    // Far enough out to clear the core's corners as they swing past.
    var r = Math.max(c.r + 4, CORE * Math.SQRT2 + c.s * 0.87 + 2) + noise(c.i) * 5;
    return { p: ring(r, c.a + lap(LAP), c.y), q: about(c.axis, lap(LAP) * (c.i % 2 ? 1 : -1)), z: 1, o: o };
  }

  /* ---------- Message sent: the logo gathers, one cube shoots off with the message, and a new one takes its place ---------- */
  var SENT = 3;
  var flat = function (p) { return [(p[0] - p[2]) * COS, (p[0] + p[2]) / 2 - p[1]]; };
  /** The cube nearest the top right, which has a clear way out. */
  function messenger(cubes) {
    var reach = function (c) { var f = flat(c.home); return f[0] - f[1]; };
    return cubes.filter(function (c) { return !c.core; }).reduce(function (a, b) { return reach(b) > reach(a) ? b : a; });
  }
  function sending(c, s, carrier) {
    if (reduced()) return { p: c.home, q: NONE, z: 1, o: 1 };
    var wind = Math.sin(clamp((s - 0.85) / 0.45, 0, 1) * Math.PI) * 0.3; // the core draws back, then lets go
    var kick = s > 1.2 ? Math.sin((s - 1.2) * 11) * Math.exp(-(s - 1.2) * 4) : 0;
    if (c.core) return { p: [0, 0, 0], q: about(UP, wind - kick * 0.12), z: mix(0.7, 1, out(s / 0.5)), o: clamp(s / 0.2, 0, 1) };
    var f = Math.pow(1 - clamp((s - c.k * 0.02) / 0.75, 0, 1), 2.2), o = clamp((s - c.k * 0.02) / 0.25, 0, 1);
    if (c !== carrier || s < 1.2) {
      var r = c.r + f * 40 + Math.max(0, kick) * 5;
      return { p: ring(r, c.a - f * 2.2 - wind * 0.6, c.y + f * 10), q: about(c.axis, f * 3), z: 1, o: o };
    }
    var u = (s - 1.2) / 0.75;
    if (u < 1) {
      var at = flat(c.home), d = u * u * 300;
      return { p: unproject(at[0] + d, at[1] - d * 0.55, at[1] * 2 + 3 * c.y + d), q: about(c.axis, u * u * 7), z: 1, o: clamp((1 - u) * 4, 0, 1) };
    }
    var g = clamp((s - 2.15) / 0.5, 0, 1); // the new cube pops up in the empty place
    return { p: c.home, q: about(UP, (1 - out(g)) * 1.5), z: out(g) + Math.sin(g * Math.PI) * 0.18, o: g > 0 ? 1 : 0 };
  }

  /* ---------- No internet: the small cubes keep reaching for the core and never connect, until the connection is back ---------- */
  var MEND = 0.9;
  /** since = seconds since the connection came back, or less than 0 while there is none. */
  function reaching(c, s, since) {
    var calm = reduced(), back = since < 0 ? 0 : calm ? 1 : inOut(since / MEND), o = calm ? 1 : clamp(s / 0.3, 0, 1);
    var q = about(UP, (calm ? -0.2 : Math.sin(s * 0.9) * 0.16) * (1 - back));
    if (c.core) return { p: [0, 0, 0], q: q, z: 1 + (back < 1 ? 0 : 0.07 * Math.sin(clamp((since - MEND) / 0.3, 0, 1) * Math.PI)), o: o };
    var t = calm ? 0 : ((s + 2.2 - c.k * 0.05) % 2.8) / 2.8, pull = t < 0.45 ? inOut(t / 0.45) : t < 0.56 ? 1 - 0.18 * Math.abs(Math.sin((t - 0.45) * 57)) : 1 - out((t - 0.56) / 0.44);
    var far = (4 + (1 - pull) * (15 + noise(c.i) * 9)) * (1 - back), n = Math.hypot(c.home[0], c.home[1], c.home[2]);
    return { p: turn(c.home.map(function (v) { return v * (1 + far / n); }), q), q: join(q, about(c.axis, (1 - pull) * 0.5 * (1 - back))), z: 1, o: o };
  }

  /** One frame, s seconds in. `full` is the film; otherwise `pose` places each cube, or they circle. els = { mark, name, desc }: where the mark ends up, and the text beside it. */
  function paint(stage, canvas, els, full, s, pose) {
    var b = els.mark.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    // 132.2 × 92 is the mark's artboard; the core's centre is at 56.1, 46 in it.
    var k = Math.min(b.width / 132.2, b.height / 92), x = b.left - c.left + b.width / 2 - 10 * k, y = b.top - c.top + b.height / 2;
    if (full) { // big and centred first, then it slides left and the name fades in beside it
      var u = inOut((s - 3.6) / 0.85), big = Math.min(1.5, (c.width * 0.8) / (132.2 * k));
      x = mix(c.width / 2, x, u);
      y = mix(c.height / 2, y, u);
      k *= mix(big, 1, u);
      els.name.style.opacity = out((s - 3.95) / 0.45, 2);
      els.desc.style.opacity = out((s - 4.3) / 0.4, 2);
    }
    var poses = stage.cubes.map(function (c) { return full ? film(c, s) : (pose || circling)(c, s); });
    stage.draw(poses, { x: x, y: y, k: k, q: full ? filmDepth(s) : 0 });
  }

  function loader() {
    var box = document.getElementById("rb-loader"), kind = root.dataset.intro;
    if (!box || (kind !== "full" && kind !== "reload") || document.querySelector(".rb-broken")) return;
    var canvas = box.querySelector("canvas"), els = { mark: box.querySelector(".rbl-mark"), name: box.querySelector(".rbl-name"), desc: box.querySelector(".rbl-desc") };
    var stage = new Stage(canvas), start = 0, pace = watch();
    function frame(now) {
      if (!start) { start = now; window.__rbIntroStart = Date.now(); }
      if (root.dataset.intro !== kind) { canvas.width = canvas.height = 0; return; } // finished or skipped: free its memory
      pace(now);
      paint(stage, canvas, els, kind === "full", (now - start) / 1000);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /**
   * An animation inside a page. opts: { canvas, mark, name, desc, full, kind }. `full` is the film and kind "sent" is
   * the message leaving: both play once. Kind "offline" runs until mend(). With neither, the cubes circle until paused.
   */
  function clip(opts) {
    var stage = new Stage(opts.canvas), length = opts.full ? 5 : opts.kind === "sent" ? SENT : reduced() ? 1 : Infinity, at = -1, start = 0, raf = 0, held = false;
    var carrier = messenger(stage.cubes), mended = -1, endless = length;
    var pose = opts.kind === "sent" ? function (c, s) { return sending(c, s, carrier); } : opts.kind === "offline" ? function (c, s) { return reaching(c, s, mended < 0 ? -1 : s - mended); } : null;
    function frame(ms) {
      raf = 0;
      if (at < 0) return; // not played yet
      if (!start) start = ms - at * 1000;
      at = Math.min(length, (ms - start) / 1000);
      paint(stage, opts.canvas, opts, opts.full, at, pose);
      if (at < length && !held) raf = requestAnimationFrame(frame);
    }
    function redraw() { if (!raf) raf = requestAnimationFrame(frame); }
    var sized = new ResizeObserver(redraw), theme = new MutationObserver(redraw);
    sized.observe(opts.canvas);
    theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return {
      play: function () { held = false; mended = -1; length = endless; at = reduced() ? length : 0; start = 0; redraw(); },
      /** Carries on from where pause() stopped it. */
      resume: function () { held = false; start = 0; redraw(); },
      /** "offline" only: the connection is back, so the cubes lock home. */
      mend: function () { if (mended >= 0) return; mended = Math.max(0, at); if (!reduced()) length = mended + MEND + 0.4; redraw(); },
      pause: function () { held = true; cancelAnimationFrame(raf); raf = 0; },
      destroy: function () { cancelAnimationFrame(raf); raf = 1; sized.disconnect(); theme.disconnect(); },
    };
  }

  /* ---------- 404 and error pages: the cubes never lock by themselves ---------- */
  var GRAB = { mouse: 14, other: 26 }, SNAP = 20, HELD = 170, RIGHT = [Math.SQRT1_2, 0, -Math.SQRT1_2];
  // Opposite faces match, so the bare core looks the same after these half turns.
  var SAME = [NONE, [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]];

  /** opts: { canvas, anchor, area, onCount(placed, total) } */
  function scene(opts) {
    var canvas = opts.canvas, area = opts.area, stage = new Stage(canvas), still = reduced();
    var small = stage.cubes.filter(function (c) { return !c.core; });
    var now = 0, raf = 0, dead = false, held = null, view = null, poses = [], waiting = [];
    var core = about(UP, still ? -0.42 : -2.2), spin = [0, 0, 0], pushed = [0, 0, 0]; // the core's turn, its speed, and the pull since the last frame
    var st = {}; // per cube: how it is moving
    small.forEach(function (c) { st[c.i] = { mode: "fly", since: 0, edge: !still }; });

    var fixed = function (c) { var m = st[c.i].mode; return m === "home" || m === "lock"; };
    var placed = function () { return small.filter(fixed).length; };
    var tell = function () { opts.onCount(placed(), small.length); };
    /** A cube's own place. It is fixed to the core, so it turns with it. */
    var place = function (c) { return turn(c.home, core); };

    /** A wide, slow ring round the core. Each cube has its own pace and tumble. */
    function ringing(c, f) {
      return {
        p: ring(c.r + 18 + noise(c.i) * 14 + f * 60 + f * f * f * 150, c.a + 0.9 + (noise(c.i + 7) - 0.5) * 1.4 + now * (0.34 + noise(c.i + 5) * 0.16) - f * 3.6, c.y + (noise(c.i + 3) - 0.6) * 26 + Math.sin(now * 0.7 + c.i) * 4),
        q: about(c.axis, 0.7 + c.i + now * (0.25 + noise(c.i + 11) * 0.3)), z: 1, o: 1,
      };
    }
    function poseOf(c) {
      if (c.core) return { p: [0, 0, 0], q: core, z: 1, o: 1 };
      var s = st[c.i], t = now - s.since, pose;
      if (s.mode === "fly") {
        pose = ringing(c, s.edge ? Math.pow(1 - clamp(t / (1.9 + c.k * 0.05), 0, 1), 2.2) : 0);
        if (s.edge) pose.o = clamp((t - c.k * 0.04) / 0.35, 0, 1);
        if (s.gap && t < s.time) { // let go: it carries on from there and drifts back into its ring
          var u = t / s.time, w = 1 - u * u * (3 - 2 * u), push = t * Math.exp(-2.2 * t) * w;
          pose.p = pose.p.map(function (v, j) { return v + s.gap[j] * w + s.throw[j] * push; });
          pose.q = join(pose.q, between(NONE, s.twist, w));
          pose.z = mix(1, s.z, w);
        }
        return pose;
      }
      if (s.mode === "held" || s.mode === "parked") return { p: unproject(s.x, s.y, HELD), q: join(about(c.axis, still ? 0 : t * 0.6), s.q), z: s.mode === "held" ? 1.12 : 1, o: 1 };
      var e = s.mode === "home" || still ? 1 : out(t / s.time);
      if (s.mode === "lock" && (still || t >= s.time)) s.mode = "home";
      if (e >= 1) return { p: place(c), q: core, z: 1, o: 1 };
      // On its way home, worked out as if the core were square, then turned with it.
      var p = s.circling ? ring(mix(s.r, c.r, e), mix(s.a, s.aim, e), mix(s.p[1], c.y, e)) : s.p.map(function (v, j) { return mix(v, c.home[j], e); });
      return { p: turn(p, core), q: join(core, between(s.q, NONE, e)), z: mix(s.z, 1, e), o: 1 };
    }
    function lock(c, delay, time) {
      var from = poseOf(c), p = turn(from.p, undo(core)), a = Math.atan2(p[2], p[0]), aim = c.a;
      while (aim < a - 0.2) aim += TAU;
      st[c.i] = { mode: "lock", since: now + delay, time: time, p: p, q: join(undo(core), from.q), z: from.z, circling: st[c.i].mode === "fly", r: Math.hypot(p[0], p[2]), a: a, aim: aim };
    }
    /** Back into orbit, starting from wherever it is, with a push. */
    function release(c, push, time) {
      var from = poseOf(c), to = ringing(c, 0);
      st[c.i] = { mode: "fly", since: now, time: still ? 0 : time, throw: push, gap: from.p.map(function (v, j) { return v - to.p[j]; }), twist: join(undo(to.q), from.q), z: from.z };
    }

    function turnCore(dt) {
      var solved = placed() === small.length, i;
      if (held && held.core) { // follow the pointer, and remember how fast
        core = nudge(core, pushed);
        for (i = 0; i < 3; i++) { spin[i] = clamp(mix(spin[i], pushed[i] / Math.max(dt, 0.008), 0.35), -14, 14); pushed[i] = 0; }
        return;
      }
      if (still) { if (solved) core = NONE; return; }
      core = nudge(core, spin.map(function (v) { return v * dt; }));
      var speed = Math.hypot(spin[0], spin[1], spin[2]), slow = Math.exp(-dt * (solved && waiting.length ? 8 : 0.9));
      for (i = 0; i < 3; i++) spin[i] *= slow;
      // As it slows, it eases to a slightly wrong angle and sways there. It only squares up when solved.
      var rest = solved ? NONE : about(UP, -0.42 + Math.sin(now * 0.5) * 0.1);
      if (!placed()) rest = SAME.map(function (h) { return join(rest, h); }).reduce(function (a, b) { return Math.abs(alike(b, core)) > Math.abs(alike(a, core)) ? b : a; });
      core = between(core, rest, (1 - Math.exp(-dt * 3)) * clamp(1.15 - speed / 1.6, 0, 1));
      if (solved && speed < 0.02 && Math.abs(alike(core, NONE)) > 0.9999995) core = NONE;
    }
    /** v = [unused, pull to the right, pull down], in radians. */
    function nudge(q, v) { return join(about(RIGHT, v[2]), join(about([0, 1, 0], v[1]), q)); }

    var first = 0, last = 0, drawn = 0, shown = true, pace = watch();
    /** Nothing would change on screen: solved and square, or reduced motion with nothing in hand. */
    function resting() {
      if (held || waiting.length) return false;
      return still || (core === NONE && small.every(function (q) { return st[q.i].mode === "home"; }));
    }
    function wake() { if (!raf && !dead) { last = -1; raf = requestAnimationFrame(frame); } }
    function frame(ms) {
      raf = 0;
      if (dead) return;
      if (!first) first = ms;
      if (last < 0) { first += Math.max(0, ms - drawn - 16); last = (drawn - first) / 1000; } // carry on from where it paused
      else pace(ms);
      // 60 a second is plenty on fast screens. Lite devices get 30 while the cubes only circle.
      var busy = held || waiting.length || Math.abs(spin[1]) + Math.abs(spin[2]) > 0.5;
      if (drawn && ms - drawn < (lite() && !busy ? 30 : 10)) { raf = requestAnimationFrame(frame); return; }
      var t = (ms - first) / 1000, dt = clamp(t - last, 0, 0.1);
      last = t;
      drawn = ms;
      now = still ? 3 : t;
      turnCore(dt);
      if (held && !held.core) { // how fast it is being moved, for the throw
        var s = st[held.c.i], d = Math.max(dt, 0.008);
        held.vx = mix(held.vx, (s.x - held.lx) / d, 0.35);
        held.vy = mix(held.vy, (s.y - held.ly) / d, 0.35);
        held.lx = s.x;
        held.ly = s.y;
      }
      var c = canvas.getBoundingClientRect(), b = opts.anchor.getBoundingClientRect(), k = Math.min(b.width / 132.2, b.height / 92);
      view = { x: b.left - c.left + b.width / 2 - 6 * k, y: b.top - c.top + b.height / 2, k: k, q: 0 };
      poses = [];
      stage.cubes.forEach(function (q) { poses[q.i] = poseOf(q); });
      // While a cube is held, a faint copy shows where it belongs.
      stage.draw(poses, view, held && !held.core ? { c: held.c, pose: { p: place(held.c), q: core, z: 1, o: 0.28 } } : null);
      if (waiting.length && small.every(function (q) { return st[q.i].mode === "home"; })) waiting.splice(0).forEach(function (f) { f(); });
      // Off screen or finished: stop until something wakes it.
      if ((shown || held || waiting.length) && !resting()) raf = requestAnimationFrame(frame);
    }
    if (still) now = 3; // reduced motion: one settled, scattered pose

    /* Dragging: mouse, pen or finger. */
    var big = stage.cubes.filter(function (c) { return c.core; })[0];
    /** The small cube under the pointer, or the core, or nothing. */
    function near(x, y, reach, target) {
      if (!view || (target instanceof Element && target.closest("a,button"))) return null;
      var c = canvas.getBoundingClientRect(), best = null, gap = reach;
      var onCore = Math.hypot(x - c.left - view.x, y - c.top - view.y) < 36 * view.k;
      small.forEach(function (q) {
        var pose = poses[q.i], d = Math.hypot(x - c.left - pose.at[0], y - c.top - pose.at[1]) - q.s * view.k * 0.8;
        if (onCore && (!pose.ahead || d > 3)) return; // behind the core, or a near miss: they mean the core
        if (d < gap) { best = q; gap = d; }
      });
      return best || (onCore ? big : null);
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
      wake();
      area.style.cursor = "grabbing";
      root.style.userSelect = "none";
      if (c.core) {
        held = { core: true, id: e.pointerId, x: e.clientX, y: e.clientY };
        spin = [0, 0, 0];
        return;
      }
      var m = units(e), pose = poses[c.i], x = (pose.at[0] - view.x) / view.k, y = (pose.at[1] - view.y) / view.k;
      st[c.i] = { mode: "held", since: now, x: x, y: y, q: pose.q };
      held = { c: c, id: e.pointerId, dx: x - m[0], dy: y - m[1], lx: x, ly: y, vx: 0, vy: 0 };
      tell();
    }
    function move(e) {
      if (!held) {
        if (e.pointerType === "mouse") area.style.cursor = area.contains(e.target) && near(e.clientX, e.clientY, GRAB.mouse, e.target) ? "grab" : "";
        return;
      }
      if (e.pointerId !== held.id) return;
      if (held.core) {
        pushed[1] += (e.clientX - held.x) / (40 * view.k);
        pushed[2] += (e.clientY - held.y) / (40 * view.k);
        held.x = e.clientX;
        held.y = e.clientY;
        return;
      }
      var m = units(e), s = st[held.c.i];
      s.x = m[0] + held.dx;
      s.y = m[1] + held.dy;
    }
    function up(e) {
      if (!held || (e && e.pointerId !== held.id)) return;
      var h = held;
      held = null;
      wake();
      area.style.cursor = "";
      root.style.userSelect = "";
      if (h.core) return; // it keeps the speed it was given
      var s = st[h.c.i], at = flat(place(h.c));
      if (Math.hypot(s.x - at[0], s.y - at[1]) * view.k <= SNAP) { lock(h.c, 0, 0.35); tell(); return; }
      if (still) { s.mode = "parked"; return; }
      var fast = Math.min(1, 380 / (Math.hypot(h.vx, h.vy) || 1));
      release(h.c, unproject(h.vx * fast, h.vy * fast, 0), 2.6);
    }
    // Stop the page scrolling only when a finger lands on a cube.
    function touch(e) { var t = e.touches[0]; if (held || near(t.clientX, t.clientY, GRAB.other, e.target)) e.preventDefault(); }

    area.addEventListener("pointerdown", down);
    area.addEventListener("touchstart", touch, { passive: false });
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    var seen = new IntersectionObserver(function (list) { shown = list[list.length - 1].isIntersecting; if (shown) wake(); });
    var sized = new ResizeObserver(wake), theme = new MutationObserver(wake);
    seen.observe(canvas);
    sized.observe(canvas);
    theme.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-lite"] });
    raf = requestAnimationFrame(frame);
    tell();

    return {
      /** Every loose cube spirals in and locks. Resolves once the logo is whole. */
      solve: function () {
        held = null;
        small.forEach(function (c) { if (!fixed(c)) lock(c, c.k * 0.03, 1.1); });
        tell();
        wake();
        return new Promise(function (done) { waiting.push(done); });
      },
      /** The cubes drift back out of the logo. */
      scramble: function () {
        small.forEach(function (c) { release(c, [0, 0, 0], 1.8); });
        tell();
        wake();
      },
      /** For tests: where each cube and its place are, in page pixels, and how the core is turned. */
      spots: function () {
        var c = canvas.getBoundingClientRect(), px = function (p) { return [c.left + view.x + p[0] * view.k, c.top + view.y + p[1] * view.k]; };
        return { core: { x: c.left + view.x, y: c.top + view.y, q: core }, cubes: small.map(function (q) { var a = px(flat(poses[q.i].p)), h = px(flat(place(q))); return { i: q.i, x: a[0], y: a[1], hx: h[0], hy: h[1], mode: st[q.i].mode, ahead: poses[q.i].ahead }; }) };
      },
      destroy: function () {
        dead = true;
        cancelAnimationFrame(raf);
        seen.disconnect();
        sized.disconnect();
        theme.disconnect();
        held = null;
        area.style.cursor = "";
        root.style.userSelect = "";
        area.removeEventListener("pointerdown", down);
        area.removeEventListener("touchstart", touch);
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
      },
    };
  }

  window.RubiksMotion = { scene: scene, clip: clip };
  dispatchEvent(new Event("rubiks-motion"));

  // The script can arrive before the loader's markup has been parsed.
  (function wait(tries) {
    if (document.getElementById("rb-loader")) loader();
    else if (tries && root.dataset.intro !== "skip") requestAnimationFrame(function () { wait(tries - 1); });
  })(600);
})();
