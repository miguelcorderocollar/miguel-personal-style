#!/usr/bin/env node
// Checks the film module on examples/video.html in a real browser:
// - the page and every scene load without errors
// - lint() has nothing to say about any scene (reading time, text against grid changes, scans, magnet grid)
// - a frame is the same picture every time it is drawn, whatever was drawn before it
// - every scene puts something on screen, and the wallpaper tool paints at the size asked for
//   node skills/mikelon-design-system/scripts/verify-film.mjs [--chrome /usr/bin/chromium]
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const assets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets');
const arg = name => { const at = process.argv.indexOf(name); return at > 0 ? process.argv[at + 1] : undefined; };
let chromium;
try { ({chromium} = await import('playwright')); }
catch { ({chromium} = await import(path.join(process.env.HOME, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'))); }

const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf'};
const server = http.createServer((request, response) => {
  const file = path.join(assets, decodeURIComponent(new URL(request.url, 'http://x').pathname));
  if (!file.startsWith(assets) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404).end(); return; }
  response.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream'}).end(fs.readFileSync(file));
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch(arg('--chrome') ? {executablePath: arg('--chrome')} : {});
try {
  const page = await browser.newPage({viewport: {width: 1280, height: 900}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !/favicon/.test(message.text())) errors.push(message.text()); });
  await page.goto(`${base}/examples/video.html`);
  await page.waitForFunction('window.__ready', null, {timeout: 20000});

  const lint = await page.evaluate(() => window.__lint);
  const names = Object.keys(lint);
  assert(names.length >= 14, `expected the moves on the page, found ${names.length}`);
  for (const name of names) assert.deepEqual(lint[name], [], `${name}: ${lint[name].join(' ')}`);

  // Each scene: stop it, draw a frame, draw other frames, draw the first again. The pictures must match exactly.
  const result = await page.evaluate(async () => {
    const digest = async canvas => { const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data; const sum = await crypto.subtle.digest('SHA-256', data); let lit = 0; for (let k = 0; k < data.length; k += 4000) if (data[k] + data[k + 1] + data[k + 2] > 60) lit++; return {hash: [...new Uint8Array(sum)].map(b => b.toString(16).padStart(2, '0')).join(''), lit}; };
    const out = {};
    for (const [name, player] of Object.entries(window.__players)) {
      if (player.playing) player.toggle();
      const canvas = document.querySelector(`canvas[data-film="${name}"]`), dur = player.film.dur, at = dur * 0.45;
      player.seek(at); const first = await digest(canvas);
      player.seek(dur * 0.9); player.seek(dur * 0.1); player.seek(at); const again = await digest(canvas);
      let lit = 0; for (const share of [0.2, 0.45, 0.7]) { player.seek(dur * share); lit = Math.max(lit, (await digest(canvas)).lit); }
      out[name] = {same: first.hash === again.hash, lit, size: [canvas.width, canvas.height]};
    }
    return out;
  });
  for (const [name, r] of Object.entries(result)) {
    assert(r.same, `${name}: the same second drew two different pictures`);
    assert(r.lit > 0, `${name}: nothing on screen`);
    assert.deepEqual(r.size, [1920, 1080], `${name}: frame size`);
  }
  assert.deepEqual(errors, [], 'the video page reported errors');

  await page.goto(`${base}/examples/wallpaper.html`);
  await page.waitForFunction('window.__ready');
  const paper = await page.evaluate(() => { const c = document.createElement('canvas'); window.__paint(c, {size: [1170, 2532], kind: 'cloud', paper: 'dark', orange: 3, cell: 16, gain: 0.9, zoom: 1, seed: 5}); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let lit = 0, orange = 0; for (let k = 0; k < d.length; k += 4) { if (d[k] > 120) lit++; if (d[k] > 200 && d[k + 2] < 140) orange++; } return {size: [c.width, c.height], lit, orange}; });
  assert.deepEqual(paper.size, [1170, 2532]);
  assert(paper.lit > 1000 && paper.orange > 0, 'the wallpaper is empty or has no orange dots');
  assert.deepEqual(errors, [], 'the wallpaper page reported errors');
  console.log(`Film module verified: ${names.length} scenes follow the rules and draw the same frame every time; the wallpaper tool paints at size.`);
} finally { await browser.close(); server.close(); }
