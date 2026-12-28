// Checks for <mcc-player> with a generated track. Requires Playwright and Chromium.
//   node scripts/verify-player.mjs [--playwright path/to/playwright/index.mjs] [--chrome path/to/chromium]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';

const assets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets'), args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const {chromium} = await import(args.playwright || 'playwright');

// Ten quiet seconds as a WAV file.
const rate = 8000, wav = Buffer.alloc(44 + rate * 20);
wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(rate * 20, 40);
const page = `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Player</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/index.css"><script type="module" src="/player-element.js"></script>
<body class="mcc-style" style="margin:20px"><mcc-player id="simple" src="/a.wav" name="Simple &lt;b&gt;" levels="0.2 0.9 0.5"></mcc-player>
<mcc-player id="full" src="/a.wav" name="Full" duration="10" levels="0.5 1" note="Press play."><script type="application/json">{"lanes":[{"name":"One","levels":[1,1,0,0]},{"name":"Two","levels":[0,0,1,1]}],"notes":[[0,"Start."],[5,"Second half."]]}</script></mcc-player>
<mcc-player id="silent" name="No file" duration="65" levels="1"></mcc-player></body></html>`;
const types = {'.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf'};
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.setHeader('Content-Type', 'text/html').end(page);
  if (req.url === '/a.wav') {
    const [, from = 0, to] = req.headers.range?.match(/bytes=(\d+)-(\d*)/) || [], end = to ? Number(to) : wav.length - 1;
    res.writeHead(req.headers.range ? 206 : 200, {'Content-Type': 'audio/wav', 'Accept-Ranges': 'bytes', 'Content-Length': end - from + 1, ...(req.headers.range ? {'Content-Range': `bytes ${from}-${end}/${wav.length}`} : {})});
    return res.end(wav.subarray(Number(from), end + 1));
  }
  const file = path.join(assets, path.normalize(req.url));
  if (!file.startsWith(assets + path.sep) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

let browser;
try {
  browser = await chromium.launch({...(args.chrome ? {executablePath: args.chrome} : {}), args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']});
  const tab = await browser.newPage({viewport: {width: 900, height: 900}}), errors = [];
  tab.on('pageerror', error => errors.push(error.message));
  tab.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  const el = id => tab.locator(`#${id}`), state = id => el(id).evaluate(player => ({playing: player.playing, time: player.currentTime}));
  const text = (id, part) => el(id).locator(`.mcc-player-${part}`).textContent();
  const seek = async (id, share) => { const box = await el(id).locator('.mcc-player-track').boundingBox(); await tab.mouse.click(box.x + box.width * share, box.y + box.height / 2); };

  // The simple player: length from the file, no extras, and text stays text.
  await tab.waitForFunction(() => document.querySelector('#simple .mcc-player-time').textContent === '0:00 / 0:10');
  assert.equal(await el('simple').locator('.mcc-player-toggle, .mcc-player-note').count(), 0, 'the extras are off by default');
  assert.equal(await text('simple', 'title'), 'Simple <b>');

  // Play, seek by click while playing, pause.
  await tab.getByRole('button', {name: 'Play Simple'}).click();
  await tab.waitForFunction(() => document.getElementById('simple').currentTime > .2);
  await seek('simple', .6);
  await tab.waitForTimeout(300);
  let now = await state('simple');
  assert(now.playing && now.time > 5.8 && now.time < 7.5, `a click seeks while playing (${now.time})`);

  // One player at a time, and the notes follow the time.
  assert.equal(await text('full', 'note'), 'Press play.');
  await tab.getByRole('button', {name: 'Play Full'}).click();
  await tab.waitForFunction(() => document.getElementById('full').currentTime > .1);
  assert.equal((await state('simple')).playing, false, 'starting one player pauses the other');
  assert.equal(await text('full', 'note'), 'Start.');
  await el('full').locator('input').focus();
  await seek('full', .7);
  await tab.waitForTimeout(200);
  assert.equal(await text('full', 'note'), 'Second half.');
  await tab.getByRole('button', {name: 'Pause Full'}).click();
  assert.equal((await state('full')).playing, false);

  // The rows open and close behind the button, and lanes-only drops the button.
  assert.equal(await el('full').locator('.mcc-player-lane').count(), 0);
  await tab.getByRole('button', {name: 'Songs'}).click();
  assert.equal(await el('full').locator('.mcc-player-lane').count(), 2);
  await el('full').evaluate(player => player.setAttribute('lanes-only', ''));
  await tab.waitForTimeout(50);
  assert.equal(await el('full').locator('.mcc-player-toggle').count(), 0);
  assert.equal(await el('full').locator('.mcc-player-lane').count(), 2);

  // Without a file the controls are off.
  assert(await el('silent').locator('.mcc-player-play').isDisabled());
  assert.equal(await text('silent', 'time'), '0:00 / 1:05');

  // The grid keeps its size on a phone.
  const columns = () => el('simple').locator('svg').first().evaluate(svg => [svg.viewBox.baseVal.width, svg.clientWidth]);
  const [wide] = await columns();
  await tab.setViewportSize({width: 320, height: 844});
  await tab.waitForTimeout(150);
  const [narrow, shown] = await columns();
  assert(narrow < wide && Math.abs(narrow - shown) < 6, 'a narrow player has fewer dots of the same size');
  assert(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow at 320px');
  assert.deepEqual(errors, []);
  console.log('Passed: <mcc-player> plays, seeks, pauses, stops for another player, follows its notes, opens its rows, works without a file and fits 320px.');
} finally {
  await browser?.close();
  server.close();
}
