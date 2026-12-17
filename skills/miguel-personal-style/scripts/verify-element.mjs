// Checks for <mcc-dots>, loaded the way another project would load it. Requires Playwright and Chromium.
//   node scripts/verify-element.mjs [--playwright path/to/playwright/index.mjs] [--chrome path/to/chromium]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const {chromium} = await import(args.playwright || 'playwright');
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png'};
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

// Count lit pixels and report the average colour of the ones that are lit, from inside the element's shadow root.
const sample = id => document.getElementById(id).shadowRoot.querySelector('canvas').getContext('2d')
  .getImageData(0, 0, document.getElementById(id).shadowRoot.querySelector('canvas').width, document.getElementById(id).shadowRoot.querySelector('canvas').height).data;

let browser;
try {
  browser = await chromium.launch({...(args.chrome ? {executablePath: args.chrome} : {}), args: ['--no-sandbox', '--enable-unsafe-swiftshader']});
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await browser.newPage({viewport: {width: 1200, height: 1600}}), errors = [];  // Tall enough that every graphic is in view: offscreen graphics do not draw.
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.emulateMedia({reducedMotion});
    const base = `http://127.0.0.1:${server.address().port}`;
    await page.goto(`${base}/assets/examples/element.html`);
    await page.evaluate(() => window.__ready);
    await page.waitForTimeout(900);

    const lit = id => page.evaluate(([id, fn]) => { const data = new Function(`return (${fn})`)()(id); let n = 0, r = 0; for (let k = 0; k < data.length; k += 4) if (data[k + 3] > 40) { n++; r += data[k]; } return {n, r: n ? r / n : 0}; }, [id, sample.toString()]);

    // Every element draws, and takes the width of its container with a height from its kind.
    for (const id of ['sphere', 'cube', 'mark', 'ground']) assert((await lit(id)).n > 500, `${id} drew nothing (${reducedMotion})`);
    const boxes = await page.evaluate(() => Object.fromEntries(['sphere', 'ground'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return [id, [Math.round(r.width), Math.round(r.height)]]; })));
    assert.equal(boxes.sphere[0], boxes.sphere[1], 'a form is square by default');
    assert.equal(boxes.ground[1], 260, 'CSS height wins over the default ratio');

    // Labelled graphics are images to assistive tech; unlabelled ones are hidden.
    // Read Chrome's own tree: the element sets its role through ElementInternals, which Playwright's role queries do not see.
    const cdp = await page.context().newCDPSession(page);
    const images = (await cdp.send('Accessibility.getFullAXTree')).nodes.filter(node => !node.ignored && node.role?.value === 'image').map(node => node.name?.value);
    assert.deepEqual(images, ['A sphere drawn in dots. Its light follows the pointer.'], 'only the labelled graphic is an image to assistive tech');
    await cdp.detach();

    // A theme change on an ancestor recolours the dots without any call from the page.
    const dark = (await lit('mark')).r;
    await page.locator('#theme').click();
    await page.waitForTimeout(500);
    const light = (await lit('mark')).r;
    assert(dark - light > 60, `dots did not follow the theme (${dark} → ${light}, ${reducedMotion})`);
    await page.locator('#theme').click();

    // Changing attributes redraws once with the new settings.
    const before = await page.evaluate(() => document.getElementById('cube').handle);
    await page.evaluate(() => { const el = document.getElementById('cube'); el.setAttribute('kind', 'ring'); el.setAttribute('cell', '8'); });
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.getElementById('cube').spec.kind), 'ring');
    assert.notEqual(await page.evaluate(() => document.getElementById('cube').handle), before);
    assert((await lit('cube')).n > 300);

    // Removing the element stops it; adding it back starts it again.
    assert(await page.evaluate(async () => {
      const el = document.getElementById('sphere'), parent = el.parentNode;
      el.remove();
      const stopped = el.handle === null;
      parent.prepend(el);
      await new Promise(resolve => setTimeout(resolve, 100));
      return stopped && el.handle !== null;
    }));

    // Created from script, before or after being attached, it works the same way.
    assert(await page.evaluate(async () => {
      const el = document.createElement('mcc-dots');
      el.setAttribute('kind', 'corner');
      el.style.width = '300px';
      document.querySelector('main').append(el);
      await new Promise(resolve => setTimeout(resolve, 300));
      const ok = Math.round(el.getBoundingClientRect().height) === 188 && el.svg().startsWith('<svg');
      el.remove();
      return ok;
    }));

    for (const width of [390, 320]) {
      await page.setViewportSize({width, height: 844});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}px`);
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log('Passed: <mcc-dots> draws every kind, sizes by kind, follows theme changes, redraws on attribute changes, stops when removed, labels for assistive tech, works from script and with reduced motion, and fits 390/320px.');
} finally {
  await browser?.close();
  server.close();
}
