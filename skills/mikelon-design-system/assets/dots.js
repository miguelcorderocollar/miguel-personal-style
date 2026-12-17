// Miguel personal style: graphics drawn as dots on a fixed grid.
//
// One rule: the grid never moves. A graphic is a function that says how big each dot is.
// Light, form and time may change; a dot only grows or shrinks where it stands.
// Colours come from the kit variables on the canvas (--mcc-ink, --mcc-accent, --mcc-paper),
// so the same graphic works on black and on white paper.
//
// Quick start, no script to write:
//   <canvas data-mcc-dots="sphere" data-light="pointer" data-accent="scan"></canvas>
//   <canvas data-mcc-dots="photo" data-src="portrait.jpg"></canvas>
//   <canvas data-mcc-dots="corner" data-drift></canvas>
//   <canvas data-mcc-dots="mark" data-glyph="arrow"></canvas>
//   <canvas data-mcc-dots="ground"></canvas>
//   <script type="module">import {mount} from './dots.js'; mount();</script>
// Give each canvas a size in CSS. See references/usage.md for the full list of options.

const TAU = Math.PI * 2;

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const ease = t => 1 - Math.pow(1 - clamp(t), 3);
export const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
// Options set to undefined fall back to the default.
const merge = (defaults, options) => { const o = {...defaults}; for (const k in options) if (options[k] !== undefined) o[k] = options[k]; return o; };
export const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

/**
 * dots(canvas, options) starts a renderer and returns {stop, pause, play, replay, refresh, svg}.
 *
 *   cell     grid pitch in CSS px. 6 beside text, 11 for video and covers.
 *   shade    (x, y, env, i, j) => brightness 0..1 at that cell, or -1 where there is no subject
 *   direct   true when shade returns the amount of ink itself (textures), not brightness
 *   accent   how many of the strongest dots are orange (a number), or (x, y, env, i, j) => true
 *   toward   (env) => [x, y]: pulls the orange dots toward that side (forms pass the light)
 *   enter    true (default): every dot swells in, about 0.6 s. replay() runs it again
 *   animate  false draws one frame, at `still` seconds
 *   pointerTarget  element whose pointer position is reported in env.pointer (default: the canvas)
 *   before   (env) => run once per frame, before any dot
 *   after    (ctx, env) => draw on top
 */
export function dots(canvas, options = {}) {
  const o = merge({cell: 6, max: 0.5, min: 0.06, jitter: 0.1, still: 2, animate: true, enter: true}, options);
  const ctx = canvas.getContext('2d');
  const moving = o.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = {x: null, y: null};
  let w = 0, h = 0, dpr = 1, raf = 0, start = performance.now(), last = 0, tick = 0, visible = true, stopped = false, paused = false, heldAt = 0;
  let ink = '#d3d3d3', accent = '#ff8561', paper = '#000000', onLight = false;
  let buf = new Float32Array(0), count = 0, limit = Infinity;

  function colours() {
    const cs = getComputedStyle(canvas);
    ink = cs.getPropertyValue('--mcc-ink').trim() || ink;
    accent = cs.getPropertyValue('--mcc-accent').trim() || accent;
    paper = cs.getPropertyValue('--mcc-paper').trim() || paper;
    const hex = paper.length === 4 ? '#' + [...paper.slice(1)].map(c => c + c).join('') : paper;
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
    onLight = m ? (parseInt(m[1], 16) + parseInt(m[2], 16) + parseInt(m[3], 16)) / 3 > 128 : false;
  }
  function env(t = 0) {
    const c = o.cell, cols = Math.max(1, Math.floor(w / c)), rows = Math.max(1, Math.floor(h / c));
    return {t, w, h, cell: c, cols, rows, ox: (w - cols * c) / 2 + c / 2, oy: (h - rows * c) / 2 + c / 2, pointer, onLight, ink, accent, paper};
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
    o.resize?.(env());
  }

  // Fills `buf` with x, y, radius, score for every visible dot. Dots scoring at least `limit` are orange.
  function compute(t) {
    const e = env(t), c = o.cell;
    o.before?.(e);
    if (buf.length < e.cols * e.rows * 4) buf = new Float32Array(e.cols * e.rows * 4);
    count = 0; limit = Infinity;
    const entering = o.enter && moving && t < 0.8;
    const pick = typeof o.accent === 'function' ? o.accent : null;
    const pull = typeof o.accent === 'number' && o.accent > 0 ? o.toward?.(e) || [0, 0] : null;
    const half = Math.min(w, h) / 2;
    for (let j = 0; j < e.rows; j++) for (let i = 0; i < e.cols; i++) {
      const x = e.ox + i * c, y = e.oy + j * c;
      const b = o.shade(x, y, e, i, j);
      if (b < 0) continue;
      // On black paper pale dots are light, so size follows brightness. On white paper ink is shadow.
      let v = clamp(onLight && !o.direct ? 1 - b * 0.92 : b);
      if (entering) v *= ease((t - hash(j, i) * 0.3) / 0.4);
      if (v < o.min) continue;
      buf[count++] = x; buf[count++] = y;
      buf[count++] = c * o.max * v * (1 - o.jitter + o.jitter * 2 * hash(i, j));
      buf[count++] = pick ? (pick(x, y, e, i, j) ? 1 : -1) : pull ? b + 0.2 * ((x - w / 2) * pull[0] + (y - h / 2) * pull[1]) / half : -1;
    }
    if (pick) limit = 0;
    else if (pull) {
      const scores = new Float32Array(count / 4);
      for (let k = 0; k < scores.length; k++) scores[k] = buf[k * 4 + 3];
      scores.sort();
      limit = scores[Math.max(0, scores.length - Math.round(o.accent))] ?? Infinity;
    }
    // An orange dot keeps a readable size even where the ink dots are small (highlights on white paper).
    if (limit !== Infinity) for (let k = 0; k < count; k += 4) if (buf[k + 3] >= limit) buf[k + 2] = Math.max(buf[k + 2], c * 0.3);
    return e;
  }
  function draw(t) {
    const e = compute(t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const orange of [false, true]) {
      ctx.fillStyle = orange ? accent : ink;
      ctx.beginPath();
      for (let k = 0; k < count; k += 4) {
        if ((buf[k + 3] >= limit) !== orange) continue;
        ctx.moveTo(buf[k] + buf[k + 2], buf[k + 1]);
        ctx.arc(buf[k], buf[k + 1], buf[k + 2], 0, TAU);
      }
      ctx.fill();
    }
    o.after?.(ctx, e);
  }
  function frame(now) {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    if (!visible || paused || now - last < 33) return;
    last = now;
    if (++tick % 30 === 0) colours();
    draw((now - start) / 1000);
  }
  const still = () => draw(o.still);
  const move = event => { const r = canvas.getBoundingClientRect(); pointer.x = event.clientX - r.left; pointer.y = event.clientY - r.top; };
  const leave = () => { pointer.x = pointer.y = null; };
  const target = o.pointerTarget || canvas;
  target.addEventListener('pointermove', move); target.addEventListener('pointerleave', leave);
  const ro = new ResizeObserver(() => { resize(); if (!moving) still(); });
  ro.observe(canvas);
  const io = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; });
  io.observe(canvas);
  colours(); resize();
  if (moving) raf = requestAnimationFrame(frame); else still();

  return {
    stop() { stopped = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); target.removeEventListener('pointermove', move); target.removeEventListener('pointerleave', leave); },
    /** Holds the current frame; play() carries on from it. */
    pause() { if (!paused) { paused = true; heldAt = performance.now(); } },
    play() { if (paused) { paused = false; start += performance.now() - heldAt; } },
    /** Runs the entrance again. */
    replay() { start = performance.now(); if (!moving) still(); },
    /** Reads the colours again, after a theme change. */
    refresh() { colours(); if (!moving) still(); },
    /** One frame as an SVG string with a transparent background, for a still asset. */
    svg(t = o.still) {
      compute(t);
      const group = orange => { let s = ''; for (let k = 0; k < count; k += 4) if ((buf[k + 3] >= limit) === orange) s += `<circle cx="${buf[k].toFixed(1)}" cy="${buf[k + 1].toFixed(1)}" r="${buf[k + 2].toFixed(2)}"/>`; return s; };
      const orange = group(true);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}"><g fill="${ink}">${group(false)}</g>${orange ? `<g fill="${accent}">${orange}</g>` : ''}</svg>`;
    }
  };
}

/* ---------- Forms: solid shapes lit by one light ---------- */

// Each shape is a distance function in its own space (it fits inside a radius of about 1)
// and a pose: the angles it holds at time t, as [x, y, z] in radians. `light` and `fill` are optional defaults.
export const shapes = {
  // What each form stands for is in the style guide: sphere Notes, cube Projects, cone Trends, ring People,
  // diamond Quotes, cylinder Tools. The sphere's tilt only matters to the orange scan, which circles it like a ring.
  sphere: {pose: () => [0.5, 0, 0.25], light: 'orbit'},
  cube: {
    sdf(x, y, z) { x = Math.abs(x) - 0.6; y = Math.abs(y) - 0.6; z = Math.abs(z) - 0.6; return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0); },
    pose: t => [0.56, t * 0.35, 0],
    // Flat faces need more fill than a round form, or the two side faces merge into the paper.
    fill: 0.32
  },
  cylinder: {
    sdf(x, y, z) { const a = Math.hypot(x, z) - 0.5, b = Math.abs(y) - 0.66; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)); },
    pose: () => [0.5, 0, 0.12], light: 'orbit'
  },
  cone: {
    // Tip at the top of the screen (y runs downwards).
    sdf(x, y, z) {
      const qx = Math.hypot(x, z), h = 0.66, r = 0.62, k = 2 * h;
      const cax = qx - Math.min(qx, y < 0 ? 0 : r), cay = Math.abs(y) - h;
      const t = clamp(((r - qx) * r + (h - y) * k) / (r * r + k * k));
      const cbx = qx - r + r * t, cby = y - h + k * t;
      return (cbx < 0 && cay < 0 ? -1 : 1) * Math.sqrt(Math.min(cax * cax + cay * cay, cbx * cbx + cby * cby));
    },
    pose: () => [0.4, 0, -0.1], light: 'orbit'
  },
  ring: {
    sdf: (x, y, z) => Math.hypot(Math.hypot(x, z) - 0.6, y) - 0.25,
    pose: () => [1.0, 0, 0.22], light: 'orbit'
  },
  diamond: {
    sdf: (x, y, z) => (Math.abs(x) + Math.abs(y) + Math.abs(z) - 0.95) * 0.57735,
    pose: t => [0.3, t * 0.35, 0], fill: 0.32
  }
};

const rotation = ([ax, ay, az]) => {
  const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az);
  // Rx · Ry · Rz, row by row. Takes a point from the shape's space to the screen's.
  return [cy * cz, -cy * sz, sy, sx * sy * cz + cx * sz, -sx * sy * sz + cx * cz, -sx * cy, -cx * sy * cz + sx * sz, cx * sy * sz + sx * cz, cx * cy];
};

// One light, plus a little from where you stand (`fill`) so no visible face goes black. (nx, ny) across the screen, nz toward you.
const lit = (nx, ny, nz, L, ambient, fill = 0.16) => ambient + (1 - ambient) * clamp((1 - fill) * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) + fill * Math.max(0, nz));

// The last surface point found: its normal as seen (x right, y down, z toward you) and its place in the shape's own space.
const hit = {nx: 0, ny: 0, nz: 1, ox: 0, oy: 0, oz: 0};

// Finds the surface of a shape at screen offset (px, py), in units of its radius. The viewer looks along +z.
function cast(sdf, m, px, py) {
  if (px * px + py * py > 1.21) return false;
  if (!sdf) {
    const d = px * px + py * py;
    if (d > 1) return false;
    const z = -Math.sqrt(1 - d);
    hit.nx = px; hit.ny = py; hit.nz = -z;
    hit.ox = m[0] * px + m[3] * py + m[6] * z; hit.oy = m[1] * px + m[4] * py + m[7] * z; hit.oz = m[2] * px + m[5] * py + m[8] * z;
    return true;
  }
  // The ray starts in front of the shape and travels along +z; both are moved into the shape's space.
  const dx = m[6], dy = m[7], dz = m[8];
  let x = m[0] * px + m[3] * py - dx * 1.3, y = m[1] * px + m[4] * py - dy * 1.3, z = m[2] * px + m[5] * py - dz * 1.3, travelled = 0;
  for (let step = 0; step < 48; step++) {
    const d = sdf(x, y, z);
    if (d < 0.004) {
      const k = 0.002;
      const nx = sdf(x + k, y, z) - sdf(x - k, y, z), ny = sdf(x, y + k, z) - sdf(x, y - k, z), nz = sdf(x, y, z + k) - sdf(x, y, z - k);
      const l = Math.hypot(nx, ny, nz) || 1;
      hit.nx = (m[0] * nx + m[1] * ny + m[2] * nz) / l; hit.ny = (m[3] * nx + m[4] * ny + m[5] * nz) / l; hit.nz = -(m[6] * nx + m[7] * ny + m[8] * nz) / l;
      hit.ox = x; hit.oy = y; hit.oz = z;
      return true;
    }
    travelled += d;
    if (travelled > 2.8) return false;
    x += dx * d; y += dy * d; z += dz * d;
  }
  return false;
}

/** A light direction that circles slowly. `speed` in turns per second. */
export function orbit(t, speed = 0.06, tilt = 0.55, phase = 0.9) {
  const a = phase + t * speed * TAU;
  return unit([Math.cos(a) * tilt, Math.sin(a) * tilt, 0.62]);
}

/**
 * solid(options) describes one lit shape as something dots() can draw: {before, shade, toward, geometry}.
 * form() is the short way to use it; reach for solid() to combine a shape with something else.
 * `geometry` holds, for every cell of the grid after each frame: b (brightness, -1 where the shape is not),
 * nx, ny, nz (the surface normal as seen) and oy (height in the shape's own space), plus cols, rows, L, cx, cy, R,
 * and lo and hi (the top and bottom of the shape in its own space).
 */
export function solid(options = {}) {
  const shape = shapes[options.shape] || shapes.sphere;
  const o = merge({size: 0.42, at: [0.5, 0.5], turn: true, ambient: 0.1, light: shape.light || 'fixed', pose: shape.pose}, options);
  const pose = typeof o.pose === 'function' ? o.pose : () => o.pose;
  const fixed = Array.isArray(o.light) ? unit(o.light) : unit([0.45, -0.6, 0.66]);
  const G = {cols: 0, rows: 0, b: new Float32Array(0), nx: null, ny: null, nz: null, oy: null, L: fixed, cx: 0, cy: 0, R: 1, lo: -1, hi: 1};
  let L = o.light === 'fixed' || Array.isArray(o.light) ? fixed : orbit(0);
  return {
    geometry: G,
    toward: () => L,
    shade: (x, y, e, i, j) => G.b[i + j * G.cols],
    before(e) {
      const cx = e.w * o.at[0], cy = e.h * o.at[1], R = Math.min(e.w, e.h) * o.size, n = e.cols * e.rows;
      if (o.light === 'orbit' || o.light === 'pointer') {
        let goal = orbit(e.t);
        if (o.light === 'pointer' && e.pointer.x != null) goal = unit([(e.pointer.x - cx) / R * 0.6, (e.pointer.y - cy) / R * 0.6, 0.62]);
        L = unit([L[0] + (goal[0] - L[0]) * 0.12, L[1] + (goal[1] - L[1]) * 0.12, L[2] + (goal[2] - L[2]) * 0.12]);
      }
      const m = rotation(pose(o.turn ? e.t : 0));
      if (G.b.length !== n) for (const key of ['b', 'nx', 'ny', 'nz', 'oy']) G[key] = new Float32Array(n);
      Object.assign(G, {cols: e.cols, rows: e.rows, L, cx, cy, R});
      let lo = Infinity, hi = -Infinity;
      for (let j = 0, k = 0; j < e.rows; j++) for (let i = 0; i < e.cols; i++, k++) {
        if (!cast(shape.sdf, m, (e.ox + i * e.cell - cx) / R, (e.oy + j * e.cell - cy) / R)) { G.b[k] = -1; continue; }
        G.b[k] = lit(hit.nx, hit.ny, hit.nz, L, o.ambient, shape.fill);
        G.nx[k] = hit.nx; G.ny[k] = hit.ny; G.nz[k] = hit.nz; G.oy[k] = hit.oy;
        if (hit.oy < lo) lo = hit.oy;
        if (hit.oy > hi) hi = hit.oy;
      }
      if (lo <= hi) { G.lo = lo; G.hi = hi; }
      o.before?.(e);
    }
  };
}

const wave01 = u => 1 - Math.abs(1 - ((u % 2) + 2) % 2);

/**
 * form(canvas, options) draws one solid shape.
 *
 *   shape    a name from `shapes` (default 'sphere')
 *   light    'orbit' (circles slowly), 'pointer' (follows the pointer, circles when it leaves),
 *            'fixed' (upper right) or a direction [x, y, z]. Default: 'orbit' for round shapes, 'fixed' for flat-faced ones
 *   turn     false holds the shape still (default true)
 *   size     radius as a share of the smaller side (default 0.42); `at` is its centre, [0.5, 0.5]
 *   accent   'scan': one orange slice travels through the whole shape, from one end to the other and back.
 *            This is the orange of the system. Also accepted: a number (that many of the brightest dots),
 *            or (x, y, env, i, j, geometry) => true for a rule of your own. Default: none
 *   scanAt   holds the scan in one place for a still: 0 is one end of the shape, 1 the other
 * plus every option of dots().
 */
export function form(canvas, options = {}) {
  const subject = solid(options), G = subject.geometry, rule = options.accent;
  let accent = rule;
  if (rule === 'scan') accent = (x, y, e, i, j) => {
    // Two dots thick. It runs a little past both ends, so the shape is fully crossed and briefly clean.
    const half = e.cell / G.R * 1.05, place = options.scanAt ?? wave01(e.t / (options.scanPace ?? 8));
    return Math.abs(G.oy[i + j * G.cols] - (G.lo - half + (G.hi - G.lo + 2 * half) * place)) < half;
  };
  else if (typeof rule === 'function') accent = (x, y, e, i, j) => rule(x, y, e, i, j, G);
  return dots(canvas, {...options, ...subject, accent});
}

/* ---------- Pictures: a photograph on the same grid ---------- */

/**
 * picture(canvas, src, options) redraws an image as dots, fitted to cover the canvas.
 * Use an ordinary photograph; contrast helps. `gamma` below 1 lifts the mid-tones (default 0.72).
 */
export function picture(canvas, src, options = {}) {
  const o = merge({cell: 5, jitter: 0.06, gamma: 0.72}, options);
  const img = new Image();
  let data = null, cols = 0, rows = 0, handle = null;
  const fit = e => {
    if (!img.complete || !img.naturalWidth) return;
    cols = e.cols; rows = e.rows;
    const c = document.createElement('canvas'); c.width = cols; c.height = rows;
    const g = c.getContext('2d', {willReadFrequently: true});
    const s = Math.max(cols / img.naturalWidth, rows / img.naturalHeight), sw = cols / s, sh = rows / s;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, cols, rows);
    const px = g.getImageData(0, 0, cols, rows).data;
    data = new Float32Array(cols * rows);
    for (let k = 0; k < data.length; k++) data[k] = Math.pow((px[k * 4] * 0.299 + px[k * 4 + 1] * 0.587 + px[k * 4 + 2] * 0.114) / 255, o.gamma);
  };
  let latest = null;
  img.onload = () => { if (latest) fit(latest); handle?.replay(); };
  img.src = src;
  handle = dots(canvas, {
    ...o,
    resize(e) { latest = e; fit(e); o.resize?.(e); },
    shade: (x, y, e, i, j) => data && i < cols && j < rows ? data[i + j * cols] : -1
  });
  return handle;
}

/* ---------- Fields: texture for the empty part of a page ---------- */

// Each field returns the amount of ink (0..1) at a point.
const noise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
};

export const fields = {
  /** Dots gather toward one corner and leave the rest of the paper clean. `at` is the corner, [1, 1] is bottom right. */
  corner(x, y, e, o) {
    const [cx, cy] = o.at || [1, 1], reach = o.reach ?? 0.9;
    const d = Math.hypot((x / e.w - cx) * (e.w / e.h), y / e.h - cy);
    const v = clamp(1 - d / reach) ** 1.6;
    // With `drift`, a slow swell passes through the field. The dots stay put.
    return o.drift ? v * (0.72 + 0.28 * Math.sin(x * 0.012 - y * 0.009 + e.t * 0.5)) : v;
  },
  /** A plain fade from the left edge to the right. It does not move. */
  fade(x, y, e) { return clamp(x / e.w) ** 1.5; },
  /** Rings that open from one point. `at` is that point, [0.5, 0.5] is the centre. */
  ripple(x, y, e, o) {
    const [cx, cy] = o.at || [0.5, 0.5];
    const d = Math.hypot((x / e.w - cx) * (e.w / e.h), y / e.h - cy);
    return (0.5 + 0.5 * Math.sin(d * 36 - e.t * 1.5)) * clamp(1 - d / 0.62) ** 1.1;
  },
  /** Slow horizontal waves, heavier toward the bottom. */
  tide(x, y, e) {
    const u = x / e.w, v = y / e.h;
    return (0.5 + 0.5 * Math.sin(v * 24 + Math.sin(u * 4.5 + e.t * 0.35) * 1.7 - e.t * 0.7)) * (0.25 + 0.75 * v);
  },
  /** Soft patches that drift, like weather. */
  cloud(x, y, e) {
    const u = x / e.h, v = y / e.h, t = e.t * 0.06;
    const n = noise(u * 3 + t, v * 3 - t * 0.4) * 0.65 + noise(u * 7 - t * 1.3, v * 7 + t) * 0.35;
    return clamp((n - 0.44) * 2.2) * 0.9;
  },
  /** Dots swell near the pointer. A slow point wanders when there is no pointer. Best on a coarse grid (cell 11). */
  magnet(x, y, e) {
    const px = e.pointer.x ?? e.w * (0.5 + 0.3 * Math.cos(e.t * 0.5)), py = e.pointer.y ?? e.h * (0.5 + 0.3 * Math.sin(e.t * 0.7));
    const s = Math.min(e.w, e.h) * 0.24, d2 = (x - px) ** 2 + (y - py) ** 2;
    return 0.16 + 0.84 * Math.exp(-d2 / (2 * s * s));
  }
};

/**
 * field(canvas, options) draws a texture. Keep words on the clean side.
 *   kind   a name from `fields` (default 'corner')
 *   drift  true lets it breathe slowly; without it the field is still
 */
export function field(canvas, options = {}) {
  const o = merge({kind: 'corner', cell: 9, jitter: 0.05, still: 0, enter: false}, options);
  const fn = fields[o.kind] || fields.corner;
  return dots(canvas, {...o, direct: true, animate: !!o.drift && o.animate !== false, shade: (x, y, e) => fn(x, y, e, o)});
}

/* ---------- Ground: moving waves seen in perspective. The one exception to the fixed grid. ---------- */

// Everything else keeps its dots on the screen's grid. The ground lays its grid on the floor:
// each dot keeps its row and column there, and only rises and falls as the waves pass under it.

// Swells: direction (radians), frequency, speed, weight. The first two always run; `wander` brings in the rest.
const SWELLS = [[0.35, 0.55, 0.6, 1], [1.75, 0.5, -0.8, 0.8], [2.9, 0.9, 0.7, 0.6], [4.2, 1.2, -1.1, 0.45], [5.3, 0.75, 0.9, 0.55], [0.95, 1.6, 1.3, 0.35]];

// Starting points. 'calm' is the default: open spacing, tall slow waves that wander, a high horizon, ink only.
export const grounds = {
  calm: {step: 0.2, dot: 0.8, height: 0.65, scale: 1.1, speed: 0.35, wander: 1.4, camera: 1.45, horizon: 0.47, shade: 'light', solid: true, accent: 'none'},
  dense: {step: 0.17, dot: 1, height: 0.5, scale: 1, speed: 1, wander: 0.8, camera: 1.55, horizon: 0.34, shade: 'light', solid: true, accent: 'scan'},
  crests: {step: 0.17, dot: 1, height: 0.5, scale: 1, speed: 1, wander: 0.8, camera: 1.55, horizon: 0.34, shade: 'height', solid: true, accent: 'scan'},
  haze: {step: 0.14, dot: 0.8, height: 0.5, scale: 1, speed: 1, wander: 0.8, camera: 1.55, horizon: 0.34, shade: 'distance', solid: false, accent: 'scan'}
};

/**
 * ground(canvas, options) draws the waves and returns {stop, pause, play, replay, refresh, set}.
 *
 *   preset   a name from `grounds` to start from: 'calm' (default), 'dense', 'crests' or 'haze'
 *   step     distance between dots on the floor. 0.25 is open, 0.16 is dense
 *   height   how tall the waves are
 *   scale    1 is the default wave size; smaller numbers make longer waves
 *   speed    1 is the default pace
 *   wander   0: two regular swells. 1 and above: swells from every side plus a slow drift, so no direction leads
 *   shade    what decides the size of a dot besides distance: 'light' (slopes facing you are larger, as on
 *            the forms), 'height' (crests are larger) or 'distance' (nothing else)
 *   solid    true hides dots behind a nearer wave. false lets the far side show through
 *   accent   'none' for ink only. 'dots': a few dots, here and there, turn orange for a moment.
 *            'scan': one row of dots is orange and sweeps from the horizon toward you; keep it for when the row means something
 *   camera   eye height above the floor; `horizon` is where the horizon sits, 0 top to 1 bottom
 *   dot      dot size
 *   frame    [width, height]: draw only when asked, at exactly this size. The handle gains draw(t), which paints the
 *            frame for second t and nothing else. This is how a film or a still export uses the ground.
 * It is meant to be played with: set({…}) changes any of these while it runs, and set({preset}) jumps to a preset.
 */
export function ground(canvas, options = {}) {
  const o = merge({...grounds.calm, ...grounds[options.preset], focal: 0.95, still: 2, animate: true}, options);
  const ctx = canvas.getContext('2d');
  const framed = Array.isArray(o.frame);
  const moving = !framed && o.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1, raf = 0, last = 0, tick = 0, stopped = false, visible = true, paused = false, heldAt = 0, start = performance.now();
  let ink = '#d3d3d3', accent = '#ff8561', grid = new Float32Array(0), skyline = new Float32Array(0), rowX = new Float32Array(0), rowY = new Float32Array(0);
  const orange = [];

  function colours() { const cs = getComputedStyle(canvas); ink = cs.getPropertyValue('--mcc-ink').trim() || ink; accent = cs.getPropertyValue('--mcc-accent').trim() || accent; }
  function resize() {
    if (framed) { dpr = 1; [w, h] = o.frame; canvas.width = w; canvas.height = h; return; }
    const r = canvas.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2); w = r.width; h = r.height; canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
  }
  function level(X, Z, t) {
    let sum = 0, power = 0;
    for (let k = 0; k < SWELLS.length; k++) {
      const [a, f, v, weight] = SWELLS[k], g = k < 2 ? weight : weight * o.wander;
      sum += g * Math.sin((X * Math.cos(a) + Z * Math.sin(a)) * f * o.scale + t * v * o.speed + k * 1.7);
      power += g * g;
    }
    // A slow drift that belongs to no direction.
    const drift = o.wander * 1.1;
    sum += drift * (noise(X * 0.21 * o.scale + t * 0.05 * o.speed, Z * 0.21 * o.scale - t * 0.04 * o.speed + 7) - 0.5) * 2.4;
    return o.height * 0.8 * sum / Math.sqrt(power + drift * drift);
  }
  function draw(t) {
    if (!(w > 0 && h > 0)) return; // Hidden: nothing to draw, and the sizes below would be infinite.
    const F = o.focal, step = Math.max(0.12, o.step), top = h * o.horizon;
    // The nearest row sits just below the bottom edge; the farthest fades into the horizon.
    const near = Math.max(0.8, o.camera * F / Math.max(0.2, 1 - o.horizon) * 0.85), rows = Math.floor(24 / step);
    const reach = Z => Math.ceil((w / 2 + 8) / (F * h) * Z / step) + 1, K = reach(near + rows * step) + 2, W = 2 * K + 1;
    if (grid.length < rows * W) grid = new Float32Array(rows * W);
    if (rowX.length < W) { rowX = new Float32Array(W); rowY = new Float32Array(W); }
    const buckets = Math.ceil(w / 2) + 2;
    if (skyline.length !== buckets) skyline = new Float32Array(buckets);
    skyline.fill(h + 50);
    // Heights first, one per dot, so slopes can be read from neighbours.
    // Waves grow over the first stretch, so no crest lifts the front row off the bottom edge.
    for (let r = 0; r < rows; r++) { const Z = near + r * step, n = Math.min(K, reach(Z + step) + 1), rise = 0.2 + 0.8 * ease(clamp(r * step / 2.4)); for (let k = -n; k <= n; k++) grid[r * W + k + K] = rise * level(k * step, Z, t); }
    // The orange row keeps a steady pace on screen: slow far away, quick up close.
    const sweep = ((t * 0.11 * o.speed) % 1 + 1) % 1, far = near + rows * step;
    const scanRow = o.accent === 'scan' ? Math.round((1 / (1 / far + sweep * (1 / near - 1 / far)) - near) / step) : -1;
    orange.length = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      const Z = near + r * step, n = Math.min(K, reach(Z)), fade = clamp(1.25 - (Z - near) / 20);
      const full = Math.min(Math.max(4, h / 60), 0.5 * step / Z * F * h) * o.dot * fade;
      for (let k = -n, c = 0; k <= n; k++, c++) {
        const at = r * W + k + K, Y = grid[at], sx = w / 2 + k * step / Z * F * h, sy = top + (o.camera - Y) / Z * F * h;
        rowX[c] = sx; rowY[c] = sy;
        if (o.solid && sx >= 0 && sx < w && sy > skyline[sx >> 1] + 0.5) continue;
        let tone = 0.62;
        if (o.shade === 'height') tone = 0.22 + 0.78 * clamp(0.5 + Y / (o.height * 1.9 + 0.001));
        else if (o.shade === 'light') {
          const hx = (grid[at + 1] - grid[at - 1]) / (2 * step), hz = (grid[Math.min(rows - 1, r + 1) * W + k + K] - grid[Math.max(0, r - 1) * W + k + K]) / (2 * step);
          // Light from above and in front, a little to the left: slopes that face you catch it.
          tone = 0.16 + 0.84 * clamp(((0.4 * hx + 0.55 + 0.72 * hz) / Math.hypot(hx, 1, hz) - 0.28) / 0.6) ** 1.15;
        }
        if (r === scanRow) { orange.push(sx, sy, Math.max(full * tone, full * 0.6)); continue; }
        if (o.accent === 'dots') {
          // Each dot keeps its own slow clock; now and then one of them is orange for a few seconds.
          const beat = t / 5 + hash(k, r), turn = Math.floor(beat);
          if (hash(k + turn * 13, r + turn * 7) < 0.006) { const glow = Math.sin(Math.PI * (beat - turn)); if (glow > 0.15) { orange.push(sx, sy, Math.max(full * tone, full * 0.55) * Math.min(1, glow * 1.6)); continue; } }
        }
        const radius = full * tone;
        if (radius < 0.28) continue;
        ctx.moveTo(sx + radius, sy); ctx.arc(sx, sy, radius, 0, TAU);
      }
      if (o.solid) for (let c = 1; c <= 2 * n; c++) {
        const x0 = rowX[c - 1], x1 = rowX[c], from = Math.max(0, Math.ceil(x0 / 2)), to = Math.min(buckets - 1, Math.floor(x1 / 2));
        for (let b = from; b <= to; b++) { const y = rowY[c - 1] + (rowY[c] - rowY[c - 1]) * ((b * 2 - x0) / (x1 - x0 || 1)); if (y < skyline[b]) skyline[b] = y; }
      }
    }
    ctx.fill();
    if (orange.length) {
      ctx.fillStyle = accent; ctx.beginPath();
      for (let k = 0; k < orange.length; k += 3) { ctx.moveTo(orange[k] + orange[k + 2], orange[k + 1]); ctx.arc(orange[k], orange[k + 1], orange[k + 2], 0, TAU); }
      ctx.fill();
    }
  }
  function frame(now) { if (stopped) return; raf = requestAnimationFrame(frame); if (!visible || paused || now - last < 33) return; last = now; if (++tick % 30 === 0) colours(); draw((now - start) / 1000); }
  const still = () => draw(o.still);
  const ro = new ResizeObserver(() => { resize(); if (!moving) still(); });
  const io = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; });
  if (!framed) { ro.observe(canvas); io.observe(canvas); }
  if (!framed) colours();
  resize();
  if (moving) raf = requestAnimationFrame(frame); else still();
  return {
    /** Paints the frame for second t. With `frame` set this is the only thing that draws. */
    draw(t = o.still) { draw(t); },
    stop() { stopped = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); },
    pause() { if (!paused) { paused = true; heldAt = performance.now(); } },
    play() { if (paused) { paused = false; start += performance.now() - heldAt; } },
    replay() { start = performance.now(); if (!moving) still(); },
    refresh() { colours(); if (!moving) still(); },
    set(next) { Object.assign(o, grounds[next.preset], next); if (!moving) still(); }
  };
}

/* ---------- Marks: signs drawn on a 7 × 7 dot matrix ---------- */

// "#" is a full dot, "O" is the one orange dot. A new mark is seven strings of seven characters.
export const glyphs = {
  arrow: ['...#...', '....#..', '.....#.', '######O', '.....#.', '....#..', '...#...'],
  'arrow-out': ['..####O', '.....##', '....#.#', '...#..#', '..#...#', '.#.....', '#......'],
  plus: ['...#...', '...#...', '...#...', '###O###', '...#...', '...#...', '...#...'],
  check: ['.......', '......O', '.....#.', '#...#..', '.#.#...', '..#....', '.......']
};

/**
 * mark(canvas, options) draws a sign as full dots on a faint grid. It does not move.
 *   glyph   a name from `glyphs` (default 'arrow')
 *   cell    dot pitch; about 1/11 of the canvas width shows the mark with a margin of grid around it
 *   orange  false draws the mark in ink only
 */
export function mark(canvas, options = {}) {
  const o = merge({glyph: 'arrow', cell: 20, jitter: 0.04, still: 0}, options);
  const rows = glyphs[o.glyph] || glyphs.arrow;
  const at = (e, i, j) => rows[j - Math.floor((e.rows - 7) / 2)]?.[i - Math.floor((e.cols - 7) / 2)];
  return dots(canvas, {
    ...o, direct: true, animate: false,
    shade: (x, y, e, i, j) => { const c = at(e, i, j); return c === '#' || c === 'O' ? 0.92 : 0.13; },
    accent: o.orange === false ? undefined : (x, y, e, i, j) => at(e, i, j) === 'O'
  });
}

/* ---------- Declarative start ---------- */

/**
 * create(canvas, spec, scope) starts one graphic from a plain description and returns its handle.
 * `spec` uses the same names as the markup, as strings or values:
 *   kind      a form (sphere, cube, cone, ring, diamond, cylinder), a texture (corner, fade, ripple,
 *             tide, cloud, magnet), 'ground', 'mark' or 'photo'. Default 'sphere'
 *   cell, accent ('scan' or a number), size, light ('pointer'), drift, still, pointer (a selector,
 *   matched from `scope` outwards), src (photo), glyph (mark), and for the ground: preset, step,
 *   height, scale, speed, wander, dot, camera, horizon, shade, solid.
 * mount() and the <mcc-dots> element both call this.
 */
export function create(canvas, spec = {}, scope = canvas) {
  const d = spec, kind = d.kind || 'sphere', o = {};
  const on = value => value !== undefined && value !== null && value !== false && value !== 'false';
  if (d.cell) o.cell = Number(d.cell);
  if (d.accent) o.accent = Number.isNaN(Number(d.accent)) ? d.accent : Number(d.accent);
  if (d.size) o.size = Number(d.size);
  if (d.light) o.light = d.light;
  if (on(d.drift)) o.drift = true;
  if (on(d.still)) o.animate = false;
  if (d.pointer) o.pointerTarget = (scope.closest?.(d.pointer) || document.querySelector(d.pointer)) || undefined;
  if (kind === 'photo') return picture(canvas, d.src, o);
  if (kind === 'ground') {
    for (const key of ['step', 'height', 'scale', 'speed', 'wander', 'dot', 'camera', 'horizon']) if (d[key]) o[key] = Number(d[key]);
    if (d.preset) o.preset = d.preset;
    if (d.shade) o.shade = d.shade;
    if (d.solid !== undefined && d.solid !== null) o.solid = d.solid !== 'false' && d.solid !== false;
    return ground(canvas, o);
  }
  if (kind === 'mark') return mark(canvas, {...o, glyph: d.glyph});
  if (fields[kind]) return field(canvas, {...o, kind});
  return form(canvas, {...o, shape: kind});
}

/**
 * mount(root) starts every <canvas data-mcc-dots="…"> under root and returns the handles.
 * The data attributes are the `spec` names above: data-mcc-dots is the kind, data-cell, data-light and so on.
 */
export function mount(root = document) {
  return [...root.querySelectorAll('canvas[data-mcc-dots]')].map(canvas => create(canvas, {...canvas.dataset, kind: canvas.dataset.mccDots}));
}
