// Miguel personal style: films drawn on the same fixed grid as the graphics.
//
// A film is plain data, and a frame depends only on its time: draw(ctx, film, T) paints second T and nothing else.
// So the preview in a page and a render to video show the same picture, and any frame can be drawn on its own.
//
//   import {play, shape, word, headline} from './film.js';
//   play(canvas, {
//     dur: 8,
//     cues: [{t: 0, to: shape('sphere')}, {t: 4, to: word('dots'), dur: 1, how: 'swell'}],
//     text: [headline('Everything is dots.', 120, 500, 0.8, 3.6)]
//   });
//
// The rules that go with it (when to use which move, and how often) are in the mikelon-video-style skill, references/moves.md.

import {clamp, ease, hash, unit, solid, shapes, fields, orbit, ground as kitGround} from './dots.js';

export const INK = '#d3d3d3';
export const MUTED = '#aaaaaa';
export const ACCENT = '#ff8561';
export const RULE = '#666666';
export const PAPER = '#000000';
const TAU = Math.PI * 2, FONT = '"JetBrains Mono", monospace';
/** JetBrains Mono: every character is 0.6 of the font size wide, and the lower-case letters are 0.55 tall. */
export const ADVANCE = 0.6;
export const XHEIGHT = 0.55;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

const sizeOf = film => [film.width ?? 1920, film.height ?? 1080, film.cell ?? 12];
function env(film, t) {
  const [w, h, cell] = sizeOf(film), cols = Math.floor(w / cell), rows = Math.floor(h / cell);
  return {t, w, h, cell, cols, rows, ox: (w - cols * cell) / 2 + cell / 2, oy: (h - rows * cell) / 2 + cell / 2, pointer: {x: null, y: null}, onLight: false};
}

/* ---------- Sources: each says how much ink a cell holds at time t ---------- */

export const empty = () => ({at: () => 0});
/** An even field of small dots. Best on a coarse grid (cell 24), where a small dot is still a dot. */
export const grid = (v = 0.3) => ({at: () => v});

const band = (G, e, place) => { const half = e.cell / G.R * 1.05; return G.lo - half + (G.hi - G.lo + 2 * half) * place; };

/**
 * A lit form from the kit: sphere, cube, cone, ring, diamond, cylinder.
 *   size, at   radius as a share of the smaller side (0.36) and centre ([0.5, 0.5])
 *   scan       true adds the orange slice. The form then holds still (in the pose it has at second `hold`, 2.2):
 *              one thing happens at a time
 *   cut        t => 0..1 puts the light out (used by dusk)
 */
export function shape(name, o = {}) {
  const s = solid({shape: name, size: o.size ?? 0.36, at: o.at ?? [0.5, 0.5], light: [0.45, -0.6, 0.66], ambient: 0.1, }), G = s.geometry, pace = o.pace ?? 7, hold = o.hold ?? 2.2;
  return {
    prep(e) { const l = o.scan ? [0.45, -0.6, 0.66] : orbit(e.t, 0.07), u = unit(l); G.L[0] = u[0]; G.L[1] = u[1]; G.L[2] = u[2]; s.before(o.scan ? {...e, t: hold} : e); },
    at(x, y, e, i, j) {
      let b = G.b[i + j * G.cols]; if (b < 0) return 0;
      // The dim side goes first and the highlight last.
      if (o.cut) { const c = o.cut(e.t); b = c >= 1 ? 0 : clamp((b - c) / (1 - c)) * (1 - c * c * c); }
      return b;
    },
    hot: o.scan ? (x, y, e, i, j) => {
      const k = i + j * G.cols; if (G.b[k] < 0) return false;
      const u = e.t / pace, place = 1 - Math.abs(1 - ((u % 2) + 2) % 2);
      return Math.abs(G.oy[k] - band(G, e, place)) < e.cell / G.R * 1.05;
    } : undefined
  };
}

/**
 * Morph. One object that really changes shape: morph([{shape, t}, …]) blends the geometry of each form into
 * the next, starting at second t, while it makes one full turn. `dur` is how long a change takes (1.4 s).
 */
let morphs = 0;
export function morph(steps, o = {}) {
  const ball = (x, y, z) => Math.hypot(x, y, z) - 0.8, dur = o.dur ?? 1.4, key = '~morph' + morphs++;
  const defs = steps.map(st => ({sdf: shapes[st.shape].sdf || ball, pose: shapes[st.shape].pose, t: st.t}));
  let A = defs[0], B = defs[0], p = 1;
  shapes[key] = {
    sdf: (x, y, z) => p >= 1 ? B.sdf(x, y, z) : p <= 0 ? A.sdf(x, y, z) : lerp(A.sdf(x, y, z), B.sdf(x, y, z), p),
    pose(t) { const a = A.pose(t), b = B.pose(t); return [lerp(a[0], b[0], p), lerp(a[1], b[1], p) + TAU * p, lerp(a[2], b[2], p)]; },
    fill: 0.24
  };
  const s = solid({shape: key, size: o.size ?? 0.36, at: o.at ?? [0.5, 0.5], light: [0.45, -0.6, 0.66], ambient: 0.1}), G = s.geometry;
  return {
    prep(e) {
      let k = 0; while (k + 1 < defs.length && defs[k + 1].t <= e.t) k++;
      A = defs[Math.max(0, k - 1)]; B = defs[k]; p = k ? smooth((e.t - B.t) / dur) : 1;
      const l = orbit(e.t, 0.07); G.L[0] = l[0]; G.L[1] = l[1]; G.L[2] = l[2]; s.before(e);
    },
    at(x, y, e, i, j) { const b = G.b[i + j * G.cols]; return b < 0 ? 0 : b; }
  };
}

/**
 * Dusk. The light goes out on one form and comes up on the next: dusk([{shape, t}, …]), where t is the dark moment
 * at which the form changes (the first t is when the first form lights up). `fade` is how long the light takes (0.9 s).
 */
export function dusk(steps, o = {}) {
  const fade = o.fade ?? 0.9, cut = t => Math.max(...steps.map(st => 1 - clamp(Math.abs(t - st.t) / fade)), ...(o.end != null ? [1 - clamp(Math.abs(t - o.end) / fade)] : []));
  const forms = steps.map(st => shape(st.shape, {...o, cut}));
  const pick = t => { let k = 0; while (k + 1 < steps.length && steps[k + 1].t <= t) k++; return forms[k]; };
  return {prep: e => pick(e.t).prep(e), at: (x, y, e, i, j) => pick(e.t).at(x, y, e, i, j)};
}

/** A word set in dots. `size` is the letter height in cells (34 fills a 16:9 frame with six letters). */
export function word(text, o = {}) {
  let mask = null, cols = 0, rows = 0;
  const build = e => {
    cols = e.cols; rows = e.rows;
    const c = document.createElement('canvas'); c.width = cols; c.height = rows;
    const g = c.getContext('2d', {willReadFrequently: true});
    g.font = `800 ${o.size ?? 34}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.fillText(text, cols * (o.at?.[0] ?? 0.5), rows * (o.at?.[1] ?? 0.5));
    const px = g.getImageData(0, 0, cols, rows).data; mask = new Float32Array(cols * rows);
    for (let k = 0; k < mask.length; k++) mask[k] = px[k * 4 + 3] / 255 * 0.96;
  };
  return {prep(e) { if (!mask || cols !== e.cols || rows !== e.rows) build(e); }, at: (x, y, e, i, j) => mask[i + j * cols]};
}

/** A word that changes over time, such as a number counting up. `say(t)` returns the text. */
export function live(say, o = {}) {
  let shown = null, src = null;
  return {prep(e) { const text = say(e.t); if (text !== shown) { shown = text; src = word(text, o); } src.prep(e); }, at: (x, y, e, i, j) => src.at(x, y, e, i, j)};
}
/** A number in dots that counts from 0 to `total` between seconds `from` and `to`. */
export const count = (total, from, to, o = {}) => live(t => Math.round(total * ease((t - from) / (to - from))).toLocaleString('en-US'), o);

/**
 * Bars of dots growing from a baseline. `values` are 0..1. In cells: `col` and `row` are the left end of the
 * baseline, `wide` and `gap` the bars, `tall` the height of a full bar. `mark` is the index of the orange bar, `t` when they start.
 */
export function bars(values, o = {}) {
  const c0 = o.col ?? 76, wide = o.wide ?? 7, gap = o.gap ?? 3, floor = o.row ?? 72, tall = o.tall ?? 50, t0 = o.t ?? 0;
  const find = (e, i, j) => {
    const a = i - c0; if (a < 0 || j > floor) return -1;
    const k = Math.floor(a / (wide + gap)); if (k >= values.length || a % (wide + gap) >= wide) return -1;
    return floor - j < values[k] * tall * ease((e.t - t0 - k * 0.14) / 0.8) ? k : -1;
  };
  return {at: (x, y, e, i, j) => find(e, i, j) < 0 ? 0 : 0.86, hot: (x, y, e, i, j) => find(e, i, j) === o.mark};
}

/** A texture from the kit: corner, fade, ripple, tide, cloud. `gain` scales it, `speed` its pace (cloud is slow: try 2). */
export function texture(kind, o = {}) {
  const fn = fields[kind], gain = o.gain ?? 1, speed = o.speed ?? 1;
  let seen = null, moved = null;
  return {at(x, y, e) { if (e !== seen) { seen = e; moved = speed === 1 ? e : {...e, t: e.t * speed}; } return fn(x, y, moved, o) * gain; }};
}

/** An image as dots, inside a rectangle given in pixels. Line the rectangle up with the grid. */
export function picture(img, rect, o = {}) {
  let data = null, c0 = 0, r0 = 0, cols = 0, rows = 0, cell = 0;
  const build = e => {
    cell = e.cell; c0 = Math.round(rect.x / cell); r0 = Math.round(rect.y / cell); cols = Math.round(rect.w / cell); rows = Math.round(rect.h / cell);
    const c = document.createElement('canvas'); c.width = cols; c.height = rows;
    const g = c.getContext('2d', {willReadFrequently: true});
    g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, cols, rows);
    const px = g.getImageData(0, 0, cols, rows).data; data = new Float32Array(cols * rows);
    for (let k = 0; k < data.length; k++) data[k] = 0.1 + 0.9 * Math.pow((px[k * 4] * 0.299 + px[k * 4 + 1] * 0.587 + px[k * 4 + 2] * 0.114) / 255, o.gamma ?? 0.6);
  };
  return {prep(e) { if (!data || cell !== e.cell) build(e); }, at(x, y, e, i, j) { const a = i - c0, b = j - r0; return a >= 0 && b >= 0 && a < cols && b < rows ? data[a + b * cols] : 0; }};
}

/**
 * Magnet. The pointer pushes the dots aside as it passes, and a click sends one ring outwards.
 * This is the one move where dots leave their place, so give it a coarse grid: film.cell 24.
 *   path     t => [x, y], where the pointer is
 *   clicks   [{t, x, y}]
 *   strength how far dots are pushed, in pixels (60). reach: how wide the push is (150)
 *   wake     0..1: the push lags behind the pointer and leaves a wake (0)
 * Use the result as the cue's source and pass its `warp` to the film: {cues: [{t: 0, to: m}], warp: m.warp}.
 */
export function magnet(path, clicks = [], o = {}) {
  const base = o.base ?? 0.3, strength = o.strength ?? 60, reach = o.reach ?? 150, wake = o.wake ?? 0;
  const echoes = wake ? [[0, 1], [0.14, 0.55 * wake], [0.28, 0.3 * wake]] : [[0, 1]];
  return {
    at(x, y, e) {
      const [px, py] = path(e.t), d = Math.hypot(x - px, y - py);
      let v = base + 0.3 * Math.exp(-((d - reach * 0.85) ** 2) / (2 * (reach * 0.4) ** 2));
      for (const c of clicks) {
        const age = e.t - c.t; if (age < 0 || age > 1.3) continue;
        v += 0.7 * Math.exp(-((Math.hypot(x - c.x, y - c.y) - age * 760) ** 2) / (2 * 40 * 40)) * (1 - age / 1.3);
      }
      return clamp(v);
    },
    warp(x, y, T) {
      let ox = 0, oy = 0;
      for (const [back, weight] of echoes) {
        const [px, py] = path(T - back), dx = x - px, dy = y - py, d = Math.hypot(dx, dy) || 1, f = weight * strength * Math.exp(-d * d / (2 * reach * reach));
        ox += dx / d * f; oy += dy / d * f;
      }
      return [ox, oy];
    }
  };
}

/** A path through timed points: track([[t, x, y], …]) returns t => [x, y], easing between them. */
export function track(keys) {
  return t => {
    let k = 0; while (k + 2 < keys.length && keys[k + 1][0] <= t) k++;
    const a = keys[k], b = keys[k + 1] || a, p = b === a ? 0 : smooth((t - a[0]) / (b[0] - a[0]));
    return [lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
  };
}

/* ---------- Layers drawn under the dots ---------- */

/**
 * Ground. The kit's waves in perspective, as a film layer: {under: ground({…})}. Takes the options of the kit's
 * ground(). Ink only by default; accent 'dots' lets a few dots turn orange now and then.
 * `in` and `out` fade it (seconds); `top` hides everything above that share of the frame.
 */
export function ground(o = {}) {
  let canvas = null, handle = null, size = '';
  return (ctx, T, info) => {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    if (size !== w + 'x' + h) { size = w + 'x' + h; canvas = document.createElement('canvas'); handle = kitGround(canvas, {preset: 'calm', ...o, frame: [w, h]}); }
    const a = (o.in == null ? 1 : smooth((T - o.in) / 0.8)) * (o.out == null ? 1 : 1 - smooth((T - o.out) / 0.6));
    if (a <= 0) return;
    handle.draw(T);
    ctx.save(); ctx.globalAlpha = a; ctx.drawImage(canvas, 0, 0); ctx.restore();
  };
}

/**
 * Wall. The frame full of characters that change slowly, as a film layer: {under: wall()}.
 * It leaves the film's rooms clear, so a line of type can sit in the middle of it.
 */
// A whole-number hash: the sine one repeats along a long row of characters.
const mix = (a, b) => { let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function wall(o = {}) {
  const size = o.size ?? 40, cw = size * ADVANCE, lh = size * 1.2, level = o.level ?? 1;
  const set = o.set ?? 'abcdefghijklmnopqrstuvwxyz0123456789{}[]()<>/=+-*#';
  return (ctx, T, info) => {
    const w = ctx.canvas.width, h = ctx.canvas.height, cols = Math.ceil(w / cw), rows = Math.ceil(h / lh);
    const a = (o.in == null ? 1 : smooth((T - o.in) / 0.8)) * (o.out == null ? 1 : 1 - smooth((T - o.out) / 0.6));
    if (a <= 0) return;
    ctx.save(); ctx.font = `500 ${size}px ${FONT}`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillStyle = INK;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      // Most characters never change. One in six does, every eight to twenty seconds.
      const turn = mix(i * 7, j * 3) < 0.16 ? Math.floor(T / (8 + 12 * mix(j, i)) + mix(i, j + 99)) : 0;
      const g = (0.05 + 0.13 * mix(i * 3, j * 5)) * level * info.clear(i * cw + cw / 2, j * lh + lh / 2);
      if (g < 0.02) continue;
      ctx.globalAlpha = a * g; ctx.fillText(set[Math.floor(mix(i + turn * 7919, j + turn * 31) * set.length)], i * cw, j * lh + size * 0.9);
    }
    ctx.restore();
  };
}

/* ---------- The frame ---------- */

// How a cell moves from one source to the next. Each returns [amount of ink, share of the new source, on the orange line].
const moves = {
  // Swell: every dot changes size where it stands. Quiet; for textures, words and pictures. Use morph or dusk between forms.
  swell(a, b, p, i, j) { const q = smooth(p * 1.45 - hash(i, j) * 0.45); return [lerp(a, b, q), q, false]; },
  // Clear: the old picture shrinks away before the new one grows. For two things that would be unreadable mixed.
  clear(a, b, p, i, j) { const q = clamp(p * 1.35 - hash(i, j) * 0.35); return [q < 0.5 ? a * (1 - smooth(q * 2)) : b * smooth(q * 2 - 1), q, false]; },
  // Scan: one orange line crosses the frame and leaves the new scene behind it. dir: 'right' (default) or 'down'.
  scan(a, b, p, i, j, cue, e) {
    const down = cue.dir === 'down', u = down ? j / e.rows : i / e.cols, d = lerp(-0.04, 1.04, p) - u;
    if (Math.abs(d) < 1.2 / (down ? e.rows : e.cols)) return [0.9, 0.5, true];
    return [d > 0 ? b : a, d > 0 ? 1 : 0, false];
  }
};
/** Where the orange line of a scan cue is at second T, in pixels from the left (or the top, for dir 'down'). */
export function scanAt(film, cue, T) {
  const [w, h] = sizeOf(film);
  return lerp(-0.04, 1.04, clamp((T - cue.t) / cue.dur)) * (cue.dir === 'down' ? h : w);
}

// A room is fully open from `in` to `out`. It opens before `in` and closes after `out`, so the words arrive in a
// finished clearing and leave before it closes.
const OPEN = 0.45, CLOSE = 0.4;
const openness = (r, T) => smooth((T - (r.in - OPEN)) / OPEN) * (1 - smooth((T - r.out) / CLOSE));

/**
 * draw(ctx, film, T) paints second T of a film onto a canvas of film.width × film.height.
 *
 * A film:
 *   dur      length in seconds
 *   width, height, cell   frame and grid pitch. Default 1920 × 1080 on a 12 px grid (160 × 90 dots). Use cell 24 for magnet
 *   cues     [{t, to, dur, how, dir}]: at second t the grid starts changing into source `to`. The first cue is the opening.
 *            how: 'swell' (default), 'clear' or 'scan'
 *   text     [{s, x, y, size, weight, colour, how, in, out, align}]. how: 'rise', 'words', 'fade', 'decode'.
 *            headline(), punch(), caption() and label() fill these in
 *   room     [{x, y, w, h, in, out}]: a square clearing where words sit. room(texts) works it out from the lines
 *   under, over   (ctx, T, info) => extra drawing below or above the dots. ground() and wall() are `under` layers
 *   warp     (x, y, T) => [dx, dy]: moves dots. Only magnet uses it
 */
export function draw(ctx, film, T) {
  const e = env(film, T), cues = film.cues, cell = e.cell;
  let k = 0; while (k + 1 < cues.length && cues[k + 1].t <= T) k++;
  const cue = cues[k], to = cue.to, from = k > 0 ? cues[k - 1].to : to, p = cue.dur ? (T - cue.t) / cue.dur : 1, moving = k > 0 && p < 1;
  to.prep?.(e); if (moving) from.prep?.(e);
  const move = moves[cue.how] || moves.swell;
  const rooms = (film.room || []).map(r => ({...r, a: openness(r, T)})).filter(r => r.a > 0);
  const clear = (x, y) => {
    let f = 1;
    for (const r of rooms) { const dx = Math.max(r.x - x, 0, x - r.x - r.w), dy = Math.max(r.y - y, 0, y - r.y - r.h); f *= 1 - r.a * (1 - (r.keep ?? 0)) * (1 - smooth(Math.hypot(dx, dy) / (r.soft ?? 34))); }
    return f;
  };
  const info = {rooms, clear, env: e};

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, e.w, e.h);
  film.under?.(ctx, T, info);
  const ink = [], orange = [];
  for (let j = 0; j < e.rows; j++) for (let i = 0; i < e.cols; i++) {
    const x = e.ox + i * cell, y = e.oy + j * cell;
    let v, q = 1, front = false;
    if (moving) [v, q, front] = move(from.at(x, y, e, i, j), to.at(x, y, e, i, j), p, i, j, cue, e);
    else v = to.at(x, y, e, i, j);
    if (rooms.length) v *= clear(x, y);
    if (v < 0.055) continue;
    // Orange belongs to a settled scene: it leaves while the grid changes.
    const src = q > 0.5 ? to : from, hot = front || ((q > 0.92 || q < 0.08) && src.hot?.(x, y, e, i, j) && v > 0.1);
    const radius = cell * 0.5 * clamp(v) * (0.92 + 0.16 * hash(i, j)), w = film.warp?.(x, y, T);
    (hot ? orange : ink).push(w ? x + w[0] : x, w ? y + w[1] : y, hot ? Math.max(radius, cell * 0.3) : radius);
  }
  for (const [list, colour] of [[ink, INK], [orange, ACCENT]]) {
    ctx.fillStyle = colour; ctx.beginPath();
    for (let n = 0; n < list.length; n += 3) { ctx.moveTo(list[n] + list[n + 2], list[n + 1]); ctx.arc(list[n], list[n + 1], list[n + 2], 0, TAU); }
    ctx.fill();
  }
  for (const t of film.text || []) type(ctx, t, T);
  film.over?.(ctx, T, info);
}

/* ---------- Type: one entrance per role, one exit for everything ---------- */

/** Headline: rises out of a mask in 0.6 s. Once per scene. */
export const headline = (s, x, y, t0, t1, o = {}) => ({s, x, y, size: 68, weight: 800, how: 'rise', in: t0, out: t1, ...o});
/** Second line or punchline: lands word by word, 80 ms apart. */
export const punch = (s, x, y, t0, t1, o = {}) => ({s, x, y, size: 68, weight: 800, how: 'words', in: t0, out: t1, ...o});
/** Caption: fades up 8 px in 0.4 s, after the headline has landed. */
export const caption = (s, x, y, t0, t1, o = {}) => ({s, x, y, size: 28, weight: 500, colour: MUTED, how: 'fade', in: t0, out: t1, ...o});
/** Small label (chapter, spec, URL): decodes left to right. Never at headline size. */
export const label = (s, x, y, t0, t1, o = {}) => ({s, x, y, size: 24, weight: 600, colour: MUTED, how: 'decode', in: t0, out: t1, ...o});

/** The clearing for a group of lines: room([headline(…), caption(…)]) returns the rectangle and its times. */
export function room(texts, o = {}) {
  const pad = o.pad ?? 36; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const t of texts) {
    const size = t.size ?? 68, wide = t.s.length * size * ADVANCE, left = t.align === 'center' ? t.x - wide / 2 : t.x;
    x0 = Math.min(x0, left); x1 = Math.max(x1, left + wide); y0 = Math.min(y0, t.y - size * 0.8); y1 = Math.max(y1, t.y + size * 0.24);
  }
  return {x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2, in: Math.min(...texts.map(t => t.in)), out: Math.max(...texts.map(t => t.out)), ...o};
}

const NOISE = 'ABCDEFGHKMNPRSTXZ0123456789/#';
export function type(ctx, t, T) {
  if (T < t.in || T > t.out) return;
  const size = t.size ?? 68, leave = clamp((T - (t.out - 0.25)) / 0.25), age = T - t.in;
  ctx.save();
  ctx.font = `${t.weight ?? 800} ${size}px ${FONT}`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.fillStyle = t.colour ?? INK; ctx.globalAlpha = 1 - leave;
  let x = t.x; const y = t.y + leave * 8;
  if (t.align === 'center') x -= ctx.measureText(t.s).width / 2;
  if (t.how === 'words') {
    const parts = t.s.split(' '); let at = 0;
    parts.forEach((part, n) => {
      const a = ease((age - n * 0.08) / 0.3);
      ctx.globalAlpha = a * (1 - leave);
      ctx.fillText(part, x + ctx.measureText(t.s.slice(0, at)).width, y + (1 - a) * 10);
      at += part.length + 1;
    });
  } else if (t.how === 'decode') {
    const locked = Math.floor(clamp(age / 0.55) * t.s.length), tick = Math.floor(T * 24);
    let out = '';
    for (let n = 0; n < t.s.length; n++) out += n < locked || t.s[n] === ' ' ? t.s[n] : NOISE[Math.floor(hash(n + 3, tick) * NOISE.length)];
    ctx.fillText(out, x, y);
  } else if (t.how === 'fade') {
    const a = ease(age / 0.4);
    ctx.globalAlpha = a * (1 - leave); ctx.fillText(t.s, x, y + (1 - a) * 8);
  } else {
    const a = ease(age / 0.6);
    ctx.beginPath(); ctx.rect(x - 8, y - size * 0.98 + leave * 8, ctx.measureText(t.s).width + 16, size * 1.26); ctx.clip();
    ctx.fillText(t.s, x, y + (1 - a) * size * 1.15);
  }
  ctx.restore();
}

/* ---------- Things drawn over the dots ---------- */

/** The orange square of the wordmark. */
export function square(ctx, x, y, size, alpha = 1, colour = ACCENT) { ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = colour; ctx.fillRect(x, y, size, size); ctx.restore(); }

/**
 * Wordmark. The orange square, then the name in real type. (x, y) is the left end of the baseline.
 * The square is as tall as the lower-case letters and stands on the baseline.
 *   pop     second the square appears
 *   cue     a scan cue: the name appears behind its orange line. Without it, give `in` and the name rises
 *   out     second everything leaves
 */
export function wordmark(ctx, T, film, o) {
  const size = o.size ?? 300, side = Math.round(size * XHEIGHT), gap = Math.round(size * 0.2), leave = clamp((T - (o.out - 0.3)) / 0.3), drop = leave * 8;
  if (T >= o.pop && T <= o.out) { const a = ease((T - o.pop) / 0.3), s = side * a; square(ctx, o.x + (side - s) / 2, o.y - side + (side - s) / 2 + drop, s, 1 - leave); }
  const tx = o.x + side + gap;
  if (o.cue) {
    if (T < o.cue.t || T > o.out) return;
    ctx.save(); ctx.globalAlpha = 1 - leave; ctx.beginPath(); ctx.rect(0, 0, scanAt(film, o.cue, T) - (film.cell ?? 12), ctx.canvas.height); ctx.clip();
    ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = INK; ctx.fillText(o.text, tx, o.y + drop);
    ctx.restore();
  } else type(ctx, {s: o.text, x: tx, y: o.y, size, how: 'rise', in: o.in ?? o.pop + 0.4, out: o.out}, T);
}
/** How wide a wordmark is, to centre it: the square, the gap and the letters. */
export const wordmarkWidth = (text, size = 300) => Math.round(size * XHEIGHT) + Math.round(size * 0.2) + text.length * size * ADVANCE;

/** Pixel-art pointers. `hot` is the point that acts, in pointer pixels. */
export const POINTERS = {
  // The classic arrow, with its tail at the classic angle.
  arrow: {rows: ['#..........', '##.........', '###........', '####.......', '#####......', '######.....', '#######....', '########...', '#########..', '##########.', '###########', '#######....', '###.####...', '##..####...', '#....####..', '.....####..', '......##...'], hot: [0, 0], px: 5},
  // The same arrow on a coarser grid, closer to the dots.
  block: {rows: ['#......', '##.....', '###....', '####...', '#####..', '######.', '#######', '####...', '#..##..', '...##..', '....##.', '....##.'], hot: [0, 0], px: 8},
  // A plain white square.
  square: {rows: ['###', '###', '###'], hot: [1.5, 1.5], px: 10}
};
export function pointer(ctx, x, y, kind = 'arrow', scale = 1) {
  const p = POINTERS[kind] || POINTERS.arrow, px = p.px * scale, x0 = Math.round(x - p.hot[0] * px), y0 = Math.round(y - p.hot[1] * px), edge = Math.max(2, px * 0.4);
  ctx.save();
  ctx.fillStyle = PAPER;
  p.rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') ctx.fillRect(x0 + i * px - edge, y0 + j * px - edge, px + edge * 2, px + edge * 2); }));
  ctx.fillStyle = INK;
  p.rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') ctx.fillRect(x0 + i * px, y0 + j * px, px, px); }));
  ctx.restore();
}

/**
 * Develop. Real pixels arrive behind an orange line, over the same picture in dots.
 *   p       how far the line has come, 0..1
 *   alpha   opacity of the whole
 *   under   another image shown where the line has not been yet (this makes it Compare)
 */
export function reveal(ctx, img, r, p, alpha = 1, under = null) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  if (under) ctx.drawImage(under, r.x, r.y, r.w, r.h);
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w * p, r.h); ctx.clip();
  ctx.fillStyle = PAPER; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.drawImage(img, r.x, r.y, r.w, r.h); ctx.restore();
  if (p >= 1 || under) { ctx.strokeStyle = RULE; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h); }
  if (p > 0 && p < 1) { ctx.fillStyle = ACCENT; ctx.fillRect(r.x + r.w * p - 3, r.y, 6, r.h); }
  ctx.restore();
}
/** Develop on a schedule: the line runs from second `from` to `to`, and the picture fades away at `out`. */
export function develop(ctx, img, r, T, from, to, out) { if (T >= from && T <= out + 0.4) reveal(ctx, img, r, smooth((T - from) / (to - from)), 1 - clamp((T - out) / 0.4)); }

/**
 * Terminal. A framed window with lines of text; the caret is the orange square.
 *   rect    {x, y, w, h}
 *   title   small label in the bar
 *   lines   [{t, s, type, strong}]: `type` is how many seconds the line takes to be typed (leave it out for output)
 *   in, out seconds
 */
export function terminal(ctx, T, o) {
  const r = o.rect, a = clamp((T - o.in) / 0.3) * (1 - clamp((T - (o.out - 0.3)) / 0.3)); if (a <= 0) return;
  const size = o.size ?? 36, step = size * 1.75, x = r.x + 40;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = PAPER; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = RULE; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.beginPath(); ctx.moveTo(r.x, r.y + 60); ctx.lineTo(r.x + r.w, r.y + 60); ctx.stroke();
  ctx.textAlign = 'left'; ctx.font = `600 22px ${FONT}`; ctx.fillStyle = MUTED; ctx.textBaseline = 'middle'; ctx.fillText(o.title ?? 'TERMINAL', r.x + 32, r.y + 31);
  ctx.textBaseline = 'alphabetic';
  let y = r.y + 60 + step, cx = x, cy = y, typing = false;
  for (const line of o.lines) {
    if (T < line.t) break;
    const shown = line.type ? line.s.slice(0, Math.floor(clamp((T - line.t) / line.type) * line.s.length)) : line.s;
    ctx.font = `${line.strong ? 800 : 500} ${size}px ${FONT}`; ctx.fillStyle = line.strong || line.type ? INK : MUTED; ctx.fillText(shown, x, y);
    typing = !!line.type && T < line.t + line.type + 0.3;
    if (line.type) { cx = x + shown.length * size * ADVANCE + 6; cy = y; } else { cx = x; cy = y + step; }
    y += step;
  }
  if (typing || Math.floor(T * 2) % 2 === 0) { ctx.fillStyle = ACCENT; ctx.fillRect(cx, cy - size * 0.82, size * 0.55, size * 0.95); }
  ctx.restore();
}

/* ---------- Checks and playing ---------- */

/**
 * lint(film) returns a list of plain warnings: lines that leave before they can be read, text that moves while the
 * grid is changing, cues that overlap, and too many scans. An empty list means the film follows the rules.
 */
export function lint(film) {
  const out = [], cues = film.cues, changes = cues.slice(1).filter(c => c.dur);
  for (let k = 1; k < cues.length; k++) if (cues[k].t < cues[k - 1].t + (k > 1 ? cues[k - 1].dur || 0 : 0) - 1e-6) out.push(`Cue at ${cues[k].t}s starts before the change at ${cues[k - 1].t}s has finished.`);
  for (const t of film.text || []) {
    const words = t.s.split(/\s+/).length, need = Math.max(1.5, 1 + words * 0.3), has = t.out - t.in - 0.25;
    if (has < need - 1e-6) out.push(`"${t.s}" is on screen ${has.toFixed(1)}s; it needs about ${need.toFixed(1)}s to be read.`);
    for (const c of changes) if (t.in > c.t - 1e-6 && t.in < c.t + c.dur - 1e-6) out.push(`"${t.s}" arrives at ${t.in}s while the grid is still changing (${c.t}s to ${(c.t + c.dur).toFixed(1)}s).`);
  }
  const scans = changes.filter(c => c.how === 'scan').length;
  if (scans > Math.max(1, Math.round(film.dur / 20))) out.push(`${scans} scans in ${film.dur}s. The orange line works when it is rare: about one every 20 seconds at most.`);
  if (film.warp && (film.cell ?? 12) < 20) out.push('Magnet moves dots; give the film a coarse grid (cell: 24) so the pushed dots stay readable.');
  return out;
}

/**
 * play(canvas, film) loops a film while it is on screen and returns {seek, toggle, playing, time}.
 * Pass {loop: false} to stop on the last frame, and {tick} to follow the time.
 */
export function play(canvas, film, o = {}) {
  const [w, h] = sizeOf(film); canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  let visible = false, running = o.autoplay !== false, T = 0, last = 0;
  const paint = () => { try { draw(ctx, film, T); } catch (error) { console.error(error); running = false; } o.tick?.(T); };
  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible || !running) { last = now; return; }
    T += Math.min(0.1, (now - last) / 1000); last = now;
    if (T >= film.dur) { if (o.loop === false) { T = film.dur - 0.001; running = false; } else T %= film.dur; }
    paint();
  };
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, {rootMargin: '80px'}).observe(canvas);
  requestAnimationFrame(now => { last = now; paint(); frame(now); });
  return {
    seek(t) { T = clamp(t, 0, film.dur - 0.001); paint(); },
    toggle() { running = !running; return running; },
    get playing() { return running; }, get time() { return T; }, film
  };
}

/**
 * expose(canvas, film) is for a render page: it sets window.seek(t) and window.DURATION, which is what a
 * deterministic renderer (such as html-video-renderer) asks of a scene. Call it once the fonts and images have
 * loaded, and give the renderer that moment as a promise: window.__ready = load().then(() => expose(canvas, film)).
 */
export function expose(canvas, film) {
  const [w, h] = sizeOf(film); canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  window.DURATION = film.dur;
  window.seek = t => draw(ctx, film, clamp(t, 0, film.dur));
  window.seek(0);
}

/** Loads the three weights of JetBrains Mono the films use. Await it before the first frame. */
export async function fonts() { for (const weight of [500, 600, 800]) await document.fonts.load(`${weight} 40px ${FONT}`); }
