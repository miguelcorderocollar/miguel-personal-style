// The scenes on video.html: one short film per move. Copy any of them as a starting point.
import {INK, RULE, ACCENT, smooth, empty, shape, morph, dusk, word, count, bars, texture, picture, magnet, track, ground, wall,
  headline, punch, caption, label, room, wordmark, wordmarkWidth, pointer, develop, reveal, terminal} from '../film.js';

const FONT = '"JetBrains Mono", monospace';
/** What the page lets you change while the films play. */
export const state = {pointer: 'arrow', magnet: 'soft', ground: 'none'};

// The same source, a little later: lets a loop end on the frame it began with.
function later(src, dt) {
  let seen = null, moved = null;
  const E = e => { if (e !== seen) { seen = e; moved = {...e, t: e.t + dt}; } return moved; };
  return {prep: e => src.prep?.(E(e)), at: (x, y, e, i, j) => src.at(x, y, E(e), i, j)};
}
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

export function scenes(img) {
  const S = {};

  /* Morph: the object itself changes shape while it turns once. */
  S.morph = {dur: 12, cues: [{t: 0, to: morph([{shape: 'sphere', t: 0}, {shape: 'cube', t: 2.4}, {shape: 'ring', t: 5.4}, {shape: 'diamond', t: 8.4}, {shape: 'sphere', t: 10.6}])}]};

  /* Dusk: the light goes out on one form and comes up on the next. */
  S.dusk = {dur: 12, cues: [{t: 0, to: dusk([{shape: 'sphere', t: 0}, {shape: 'cube', t: 3}, {shape: 'ring', t: 6}, {shape: 'diamond', t: 9}], {end: 12})}]};

  /* Highlight: the orange slice crosses a form that holds still. */
  S.highlight = {dur: 14, cues: [{t: 0, to: shape('cube', {scan: true, at: [0.7, 0.5], size: 0.34})}],
    text: [label('02 / PROJECTS', 120, 400, 0.6, 13.2), headline('One thing at a time.', 120, 500, 1.0, 13.2), caption('The form holds still while the line crosses it.', 120, 560, 2.0, 13.2)]};

  /* Scan: one orange line crosses the frame and leaves the next scene behind it. */
  S.scan = {dur: 12, cues: [
    {t: 0, to: texture('tide', {gain: 0.75})},
    {t: 4.5, to: texture('cloud', {speed: 2}), dur: 1.1, how: 'scan'},
    {t: 10.9, to: later(texture('tide', {gain: 0.75}), -12), dur: 1.1, how: 'swell'}
  ], text: [label('CHAPTER 01', 120, 960, 0.4, 4.3), label('CHAPTER 02', 120, 960, 5.8, 10.7)]};

  /* Words in dots: one big word per chapter. */
  S.words = {dur: 10, cues: [
    {t: 0, to: texture('cloud', {gain: 0.85, speed: 2})},
    {t: 1.3, to: word('dots'), dur: 1.0, how: 'swell'},
    {t: 4.1, to: word('become'), dur: 1.0, how: 'clear'},
    {t: 6.6, to: word('words'), dur: 1.0, how: 'clear'},
    {t: 9.0, to: later(texture('cloud', {gain: 0.85, speed: 2}), -10), dur: 1.0, how: 'swell'}
  ]};

  /* Make room: a square clearing opens, the line arrives; the line leaves, the clearing closes. */
  const TIDE = 2 * Math.PI / 0.35;
  const first = [headline('Dots make room.', 132, 506, 2.1, 7.4), caption('The clearing opens, then the line arrives.', 132, 556, 3.0, 7.4)];
  const second = [headline('Wherever words go.', 1032, 746, 10.7, 16.0), caption('The line leaves, then it closes.', 1032, 796, 11.6, 16.0)];
  S.room = {dur: TIDE, cues: [{t: 0, to: texture('tide', {gain: 0.75})}], room: [room(first), room(second)], text: [...first, ...second]};

  /* Type: three ways in, one way out. */
  S.type = {dur: 10, cues: [{t: 0, to: texture('corner', {at: [1, 1], reach: 0.8})}], text: [
    label('02 / TYPE', 120, 360, 0.5, 8.8), headline('One family.', 120, 480, 1.1, 8.8, {size: 84}),
    punch('Three ways in. One way out.', 120, 580, 2.3, 8.8, {size: 56}),
    caption('Headlines rise. Punchlines land word by word. Labels decode.', 120, 650, 3.9, 8.8, {size: 26})
  ]};

  /* Develop: a real screen arrives as dots, then the real pixels come through. */
  const SHOT = {x: 840, y: 264, w: 960, h: 540};
  S.develop = {dur: 11, cues: [{t: 0, to: empty()}, {t: 0.8, to: picture(img.system, SHOT), dur: 1.2, how: 'swell'}, {t: 9.8, to: empty(), dur: 1.0, how: 'clear'}],
    text: [label('MADE WITH IT', 120, 400, 2.0, 9.4), headline('A real screen,', 120, 500, 2.2, 9.4), punch('developed.', 120, 584, 5.3, 9.4), caption('Dots first. Then the real pixels.', 120, 648, 6.0, 9.4)],
    over(ctx, T) { develop(ctx, img.system, SHOT, T, 3.8, 5.2, 9.2); }};

  /* Compare: one orange line between two real screens. */
  S.compare = {dur: 10, cues: [{t: 0, to: empty()}, {t: 0.4, to: picture(img.dark, SHOT), dur: 0.9, how: 'swell'}, {t: 9.0, to: empty(), dur: 0.9, how: 'clear'}],
    text: [label('COMPARE', 120, 400, 1.4, 8.6), headline('Dark,', 120, 500, 1.6, 8.6), punch('then light.', 120, 584, 3.9, 8.6)],
    over(ctx, T) {
      if (T < 1.4 || T > 9.0) return;
      const p = T < 5 ? 0.5 * smooth((T - 2.8) / 1.0) : T < 7.2 ? 0.5 + 0.5 * smooth((T - 5.0) / 1.0) : 1 - smooth((T - 7.2) / 1.1);
      reveal(ctx, img.light, SHOT, clamp(p, 0, 0.9999), clamp((T - 1.4) / 0.4) * (1 - clamp((T - 8.6) / 0.4)), img.dark);
    }};

  /* Magnet: the pointer pushes the dots aside; a click sends one ring. A coarse grid, 24 px. */
  const path = track([[0, 380, 880], [2.6, 1344, 588], [3.8, 1344, 588], [5.6, 1560, 280], [6.3, 1560, 280], [8, 380, 880]]);
  const BTN = {x: 1092, y: 516, w: 336, h: 96}, CLICK = 3.0, clicks = [{t: CLICK, x: 1344, y: 588}];
  const kinds = {soft: magnet(path, clicks, {strength: 46, reach: 150}), strong: magnet(path, clicks, {strength: 96, reach: 210}), wake: magnet(path, clicks, {strength: 70, reach: 170, wake: 1})};
  S.magnet = {dur: 8, cell: 24,
    cues: [{t: 0, to: {at: (x, y, e) => kinds[state.magnet].at(x, y, e)}}],
    warp: (x, y, T) => kinds[state.magnet].warp(x, y, T),
    room: [{x: BTN.x - 12, y: BTN.y - 12, w: BTN.w + 24, h: BTN.h + 24, in: -9, out: 99, soft: 12}],
    over(ctx, T) {
      const done = T >= CLICK && T < 7.4, press = T >= CLICK && T < CLICK + 0.12 ? 3 : 0;
      ctx.save();
      ctx.fillStyle = '#000'; ctx.fillRect(BTN.x, BTN.y + press, BTN.w, BTN.h);
      ctx.strokeStyle = done ? ACCENT : RULE; ctx.lineWidth = 2; ctx.strokeRect(BTN.x, BTN.y + press, BTN.w, BTN.h);
      ctx.font = `600 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK;
      ctx.fillText(done ? 'Saved' : 'Save', BTN.x + BTN.w / 2, BTN.y + BTN.h / 2 + 2 + press);
      ctx.restore();
      pointer(ctx, ...path(T), state.pointer, 1.2);
    }};

  /* Ground: the place a film starts from and returns to. Here as an end card. */
  const grounds = {none: ground({horizon: 0.5}), dots: ground({horizon: 0.5, accent: 'dots'})};
  const MARK = 150, mx = (1920 - wordmarkWidth('mikelon', MARK)) / 2;
  S.ground = {dur: 14, cues: [{t: 0, to: empty()}],
    under: (ctx, T, info) => grounds[state.ground](ctx, T, info),
    text: [caption('One system for everything I make.', 960, 400, 2.4, 12.6, {align: 'center', size: 30})],
    over(ctx, T, info) { wordmark(ctx, T, S.ground, {text: 'mikelon', x: mx, y: 320, size: MARK, pop: 0.8, out: 12.8}); }};

  /* Sting: the square, one scan, the name. Five seconds that open a film. */
  const BIG = 300, sx = (1920 - wordmarkWidth('mikelon', BIG)) / 2, line = {t: 1.1, to: empty(), dur: 0.9, how: 'scan'};
  S.sting = {dur: 7, cues: [{t: 0, to: empty()}, line],
    over(ctx, T) { wordmark(ctx, T, S.sting, {text: 'mikelon', x: sx, y: 622, size: BIG, pop: 0.3, cue: line, out: 6.2}); }};

  /* Count: a number in dots, counting up. */
  S.count = {dur: 8, cues: [{t: 0, to: empty()}, {t: 0.5, to: count(14400, 1.0, 3.4, {size: 32, at: [0.5, 0.44]}), dur: 0.5, how: 'swell'}, {t: 6.9, to: empty(), dur: 1.0, how: 'clear'}],
    text: [caption('dots on this screen.', 960, 800, 3.7, 6.7, {align: 'center', size: 32})]};

  /* Chart: bars of dots, one of them orange. */
  S.chart = {dur: 9, cues: [{t: 0, to: empty()}, {t: 0.6, to: bars([0.3, 0.42, 0.38, 0.58, 0.55, 0.78, 1], {t: 1.0, mark: 6}), dur: 0.2}, {t: 7.9, to: empty(), dur: 1.0, how: 'clear'}],
    text: [label('SAMPLE DATA', 120, 400, 0.9, 7.6), headline('Numbers,', 120, 500, 1.2, 7.6), punch('in dots.', 120, 584, 1.9, 7.6), caption('One bar is orange: the one that matters.', 120, 648, 3.2, 7.6)]};

  /* Terminal: a command typed out over a slow cloud of dots. The text is a sample. */
  const TERM = {x: 360, y: 252, w: 1200, h: 564};
  S.terminal = {dur: 10, cues: [{t: 0, to: texture('cloud', {gain: 0.75, speed: 2.5})}],
    room: [{x: TERM.x - 24, y: TERM.y - 24, w: TERM.w + 48, h: TERM.h + 48, in: 0.5, out: 9.2, soft: 14}],
    over(ctx, T) { terminal(ctx, T, {rect: TERM, title: 'TERMINAL  /  SAMPLE TEXT', in: 0.5, out: 9.2, lines: [
      {t: 1.2, s: '$ npm run check', type: 1.3}, {t: 3.2, s: 'tokens ........ match'}, {t: 3.55, s: 'entry points .. match'}, {t: 3.9, s: 'types ......... match'}, {t: 4.7, s: 'The kit is consistent.', strong: true}
    ]}); }};

  /* Wall: the frame full of characters, with one line in a clearing. The line is from the Idea tab. */
  const said = [headline('Constraints are beautiful.', 960, 562, 2.6, 8.0, {align: 'center'})];
  S.wall = {dur: 10, cues: [{t: 0, to: empty()}], under: wall({in: 0, out: 9.2}), room: [room(said, {pad: 48})], text: said};

  return S;
}
