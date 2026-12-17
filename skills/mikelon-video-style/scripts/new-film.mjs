#!/usr/bin/env node
// Starts a film project on the kit's film module.
//   node new-film.mjs <project-dir> [--kit <path to mikelon-design-system/assets>]
// Writes <project-dir>/src with the starter film (film.js), the render page (index.html), the review page
// (review.html) and a copy of the kit files a render needs (src/kit: film.js, dots.js and the fonts).
// The renderer serves only the project folder, which is why the kit is copied in and not linked.
// Run it before the video studio's setup.sh: that script keeps an existing src/index.html.
// Run it again with --update-kit to refresh src/kit after the kit changes; the film itself is never overwritten.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), flag = name => { const at = args.indexOf(name); if (at < 0) return undefined; const value = args[at + 1]; args.splice(at, 2); return value; };
const kitArg = flag('--kit'), update = args.includes('--update-kit');
const target = args.find(a => !a.startsWith('--'));
if (!target) { console.error('usage: node new-film.mjs <project-dir> [--kit <mikelon-design-system/assets>] [--update-kit]'); process.exit(1); }
const kit = path.resolve(kitArg || path.join(here, '../../mikelon-design-system/assets'));
for (const file of ['film.js', 'dots.js', 'fonts/JetBrainsMono-ExtraBold.ttf']) if (!fs.existsSync(path.join(kit, file))) { console.error(`The kit is not at ${kit} (missing ${file}). Pass --kit <path to mikelon-design-system/assets>.`); process.exit(1); }

const src = path.resolve(target, 'src'), starter = path.join(here, '../assets/starter');
fs.mkdirSync(path.join(src, 'kit/fonts'), {recursive: true});
const wrote = [];
if (!update) for (const file of ['film.js', 'index.html', 'review.html']) {
  const to = path.join(src, file);
  if (fs.existsSync(to)) { console.error(`${to} already exists; nothing was changed. Use --update-kit to refresh only src/kit.`); process.exit(1); }
}
if (!update) for (const file of ['film.js', 'index.html', 'review.html']) { fs.copyFileSync(path.join(starter, file), path.join(src, file)); wrote.push(file); }
for (const file of ['film.js', 'dots.js']) fs.copyFileSync(path.join(kit, file), path.join(src, 'kit', file));
for (const file of fs.readdirSync(path.join(kit, 'fonts'))) fs.copyFileSync(path.join(kit, 'fonts', file), path.join(src, 'kit/fonts', file));
const version = JSON.parse(fs.readFileSync(path.join(kit, '../../../package.json'), 'utf8')).version;
fs.writeFileSync(path.join(src, 'kit/VERSION'), `miguel-personal-style ${version}, copied from ${kit}\n`);
console.log(`${update ? 'Refreshed' : 'Created'} ${src}${wrote.length ? ` (${wrote.join(', ')})` : ''} with kit ${version}.
Next:
  1. Edit src/film.js: the words, the screens, the times.
  2. Review: serve the project folder over HTTP and open src/review.html (python3 -m http.server).
  3. Stills: tools/hvr stills src/index.html --every 1 --sheet --out build/stills
  4. Render: tools/hvr render src/index.html --out build/film.mp4 --preset review`);
