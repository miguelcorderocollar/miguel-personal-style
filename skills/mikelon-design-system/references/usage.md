# Using the kit

All shell examples here run from the skill folder, the directory containing `SKILL.md`. Keep generated work in the destination project or a local ignored `work/` directory.

## Install in another project

Install a fixed version from GitHub (`npm install github:miguelcorderocollar/miguel-personal-style#v2.3.0`), then import `miguel-personal-style/css` once and `miguel-personal-style/element` where graphics appear. Without a bundler, link the same files from `https://cdn.jsdelivr.net/gh/miguelcorderocollar/miguel-personal-style@v2.0.0/skills/mikelon-design-system/assets/`. Put `mcc-style` on the `<body>` or the app's root, and `mcc-light` beside it only for a deliberate white page. Pin the version and read `CHANGELOG.md` before moving to a new one. A project that cannot install packages copies `assets/` as a unit.

## Choose a starting point

| Request | Start with | Result |
| --- | --- | --- |
| Web page or small UI | `assets/examples/component-starter.html` | Local fonts, both themes and accessible component markup |
| Loader, notice or pagination | Components tab in `assets/examples/design-system.html` | CSS plus the relevant example's state handling |
| Black cover | `assets/examples/preview.html?variant=dark` | The default title cover with a dotted sphere |
| White cover | `assets/examples/preview.html?variant=light` | The white variation: the title above the mountain photograph, drawn in dots along the foot of the frame |
| Data slide | `assets/examples/preview.html?variant=data` | A title and chart; replace the illustrative values |
| Link preview card | `assets/examples/preview.html?variant=social` | A 1200 × 630 card for a shared link, with the corner texture |
| Not-found page | `assets/examples/not-found.html` | A 404 page: the number drawn in dots above the ground. The demo build publishes it as `404.html` |
| Decorative vector or background | Graphics tab in `assets/examples/design-system.html` | Transparent SVG or PNG from the playground |
| Motion study | Motion tab in `assets/examples/design-system.html` | The four motion rules, live, with one pause button |
| Table, pull quote or divider | Components tab in `assets/examples/design-system.html` | `mcc-table` (add `mcc-num` to number cells and `aria-current` to the marked row), `mcc-quote`, and `mcc-rule` with `--strong`, `--thin` or `--double` |
| Cover, slide or chapter layout, live | In use tab in `assets/examples/design-system.html` | A title, one dot graphic and empty paper, as HTML |
| Treated photograph | `scripts/preprocess_shader.py` | A baked PNG or WebP for a cleared source image |

## Browse locally

The examples work offline after their dependencies are available. Serve this skill folder over HTTP so local fonts, module imports and WebGL resources share an origin.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/assets/examples/design-system.html`. Use `#components`, `#assets` or `#motion` to open a particular tab. Components and Graphics show one entry at a time, chosen from the list on the left; `#components/loader` or `#assets/ground` opens an entry directly. The smaller starting page is at `http://127.0.0.1:8000/assets/examples/component-starter.html`.

## Reuse components

Copy the `assets/` folder into the destination project. Preserve relative paths and licence files. The component stylesheet uses the `--mcc-*` tokens declared by `personal-style.css`.

```html
<link rel="stylesheet" href="assets/personal-style.css">
<link rel="stylesheet" href="assets/components.css">
<main class="mcc-style">
  <div role="status">
    <span class="mcc-loader" aria-hidden="true">
      <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
    </span>
    <span>Loading collection…</span>
  </div>
</main>
```

The loader is one orange square that steps round a ring, with five smaller squares fading behind it. Inside a button it takes the button's text colour. Add `mcc-loader--small` or `mcc-loader--large` to change its size. The `mcc-loader--steps` variant uses four pixels. The `mcc-style` container starts black. Use `mcc-light` on the same container for an occasional white variation; remove it to return to black. `mcc-dark` is an explicit dark alias. The styles include still alternatives for reduced motion.

`mcc-progress` styles a native labelled `<progress>` element. Set its value from real work completed. `mcc-badge`, `mcc-notice`, `mcc-empty`, `mcc-pagination`, `mcc-table` and `mcc-quote` provide styling; the application owns their state, labels and interactions. The full showcase demonstrates dismiss and restore, add and reset, page selection and loading completion. For the optional native motion helper, API and exact recipes, read [ui-motion.md](ui-motion.md). Transfer the relevant behavior with the markup.

### Base elements

These classes come from `personal-style.css` and `components.css`.

| Need | Markup |
| --- | --- |
| Button | `<button class="mcc-button">`, plus `mcc-button--outline`, `mcc-button--marked` (orange bottom edge) or `mcc-button--small`. `mcc-text-button` for an underlined text action |
| Link | A link without a class is styled automatically. Use `mcc-link mcc-link--arrow` for a standalone link with an arrow |
| Field | `<label class="mcc-field-label">`, then `<input class="mcc-input">` (also `select` and `textarea`), then `<p class="mcc-field-help">`. For an error set `aria-invalid="true"` on the field and use `mcc-field-help mcc-field-help--error` with a `mcc-mark mcc-mark--error` before the message |
| Checkbox and radio | `<label class="mcc-choice"><input type="checkbox" class="mcc-checkbox">Label</label>`; `mcc-radio` for radios |
| Switch | `<label class="mcc-switch"><input type="checkbox" aria-label="…"><span class="mcc-switch-track"></span></label>` |
| Running text | Put `mcc-prose` on the container to style paragraphs, lists, quotes, `code`, `kbd`, tables and rules inside it. Use `mcc-num` on numeric table cells |
| States | `mcc-mark` (information), `mcc-mark--done`, `mcc-mark--warning`, `mcc-mark--error`; matching `mcc-notice--…` and `mcc-badge--…` modifiers |

Selected text is black on orange and scrollbars are thin and grey inside `.mcc-style`. Put `mcc-style` on `<html>` if the page scrollbar should follow.

### Components

These classes come from `components.css`. Fill means "press me"; the orange bar means "this one is on".

| Need | Markup |
| --- | --- |
| Tabs | `<div class="mcc-tabs" role="tablist">` with `<button class="mcc-tab" role="tab" aria-selected="true">`. The selected tab gets the orange bar. Add `<span class="mcc-tab-number">01</span>` only when the order is real |
| Page navigation | `<nav class="mcc-nav">` with plain links; mark the current page with `aria-current="page"` |
| Filters | `<div class="mcc-filters">` with `<button class="mcc-filter" aria-pressed="true">`. Put a count in `<span class="mcc-filter-count">` |
| Collection rows | `<div class="mcc-rows">` with `<a class="mcc-row">` holding `mcc-row-index`, `mcc-row-title`, `mcc-row-meta` and `mcc-row-arrow`. Mark the current row with `aria-current="true"` |
| Kicker | `<p class="mcc-kicker">Label</p>` above a headline. The orange square is drawn for you |
| Panels and cards | `mcc-panel` for one ruled box; `mcc-panel-grid` around several so they share rules. Inside: `mcc-panel-head` (title left, index right), `mcc-card-title` and `mcc-card-foot` |
| Dialog | `<dialog class="mcc-dialog">` with `mcc-dialog-title` and `mcc-dialog-text`; open it with `showModal()`. `<button class="mcc-dialog-close" aria-label="Close">` draws the cross |
| Image popup | A small picture, `<a class="mcc-thumb" href="large.webp" aria-haspopup="dialog" aria-label="Open the image: Title"><img …></a>`, that opens `<dialog class="mcc-dialog mcc-dialog--image">` holding the large `<img>`, then `<div class="mcc-dialog-details">` with a title, a text and optional facts in `<dl class="mcc-facts"><div><dt>Size</dt><dd>35 mm</dd></div></dl>`, then `mcc-dialog-close`. Give the thumbnail a width, and set `--mcc-image-ratio` (width / height) on the dialog so a tall picture fits the screen. Open it with `bindDialog()` or `showModal()` and prevent the link; without a script the link opens the file |
| Music player | `<mcc-player src="song.mp3" name="Song" by="Artist" duration="184" levels="0.1 0.4 0.9 …"></mcc-player>` with `player-element.js` (`miguel-personal-style/player`). `levels` is the loudness from 0 to 1 in about 120 even steps; measure it once from the file. Start with only this. For a mix, a JSON script inside can add `lanes` (one row per song, behind a button, or always with `lanes-only`) and `notes` (a line saying what is happening now); the format is at the top of the file |
| Popover | `<div class="mcc-popover" popover>` with `mcc-popover-title` and `mcc-popover-text` |
| Toast | `<div class="mcc-toast" role="status">`. It is inverted (ink background) with an orange bar and no shadow; an empty toast is hidden |
| Disclosure | `<details class="mcc-disclosure"><summary>Question</summary><p>Answer</p></details>`. The plus and minus are drawn for you |
| Chart | `<svg class="mcc-chart">` with `mcc-chart-grid`, `mcc-chart-axis`, and one `mcc-chart-series` per line. The subject takes `mcc-chart-series--focus` (orange), the second line is solid ink, the third takes `mcc-chart-series--third` (dashed grey). Label each line at its end with `mcc-chart-label`; never add a fourth series |

### Page furniture

| Need | Markup |
| --- | --- |
| Masthead | `<header class="mcc-masthead">` holding `<a class="mcc-wordmark" href="/"><img class="mcc-logo" src="mark.svg" alt=""><strong>Miguel Cordero Collar</strong><span class="mcc-wordmark-note">/ design system</span></a>` and, at the right, `<div class="mcc-masthead-meta">` for a short label and a small button. The logo is `assets/mark.svg`: the orange square with the black "m". The note after the name is optional |
| Section head | `<div class="mcc-section-head"><div><p class="mcc-kicker">Typography</p><h2 class="mcc-section-title">One family. Enough range.</h2></div><p class="mcc-section-note">A short aside.</p></div>`. The note sits at the right and drops under the headline on a narrow screen |
| Numbered label | Number first, then a slash, then the name: `01 / Dot study`, `07 / Motion`. Use `mcc-text-label mcc-text-muted`. Do not write "Fig." |
| Hero | `<section class="mcc-hero">` holding a `<div>` (kicker, `<h1 class="mcc-text-display">`, `<p class="mcc-text-lead mcc-text-muted">`) and `<figure class="mcc-hero-art"><span class="mcc-text-label mcc-text-muted">01 / Dot study</span><canvas data-mcc-dots="sphere" data-light="pointer" data-accent="scan" data-pointer=".mcc-hero"></canvas><figcaption>A short caption.</figcaption></figure>`. The figure hides on a phone |
| Command to copy | `<div class="mcc-command"><code>npx skills add …</code><button class="mcc-button mcc-button--outline mcc-button--small" type="button">Copy</button></div>`. The `$` is added for you; a long command is cut with an ellipsis, so copy from the full text |
| Code block | `<figure class="mcc-code"><figcaption class="mcc-code-head"><span class="mcc-code-title">file.js</span><button class="mcc-button mcc-button--outline mcc-button--small" type="button">Copy</button></figcaption><pre tabindex="0" aria-label="file.js"><code>…</code></pre></figure>`. The title and the button are both optional: leave out the `<figcaption>` for a plain block, leave out the button for a title alone, or put the button straight after the `<pre>` for a block that only copies. Add a title when the file matters and a button when readers will paste the code. Use `mcc-code-comment` (grey) and `mcc-code-keyword` (heavy) for highlighting, and `<mark class="mcc-code-mark">` for the one line that matters. With Shiki, use the theme in `miguel-personal-style/code-theme.json`. Copying is up to the page: copy the `<code>` text, then confirm with `feedback()` from `motion.js` or a status message |
| Footer | `<footer class="mcc-footer"><p>One or two sentences.</p><div class="mcc-footer-links"><a href="…">GitHub</a></div></footer>` |

Do not announce individual pixels or every animation frame. Keep a single status message for the operation. A skeleton is decorative; expose loading through the containing region or nearby status text. Remove busy states when the operation completes or fails.

## Draw with dots

`assets/dots.js` draws shapes, textures and live pictures as round dots on a fixed grid. Read the rules in [style-guide.md](style-guide.md#dot-graphics) first. It needs no build step and reads the paper, ink and accent from the kit variables, so the same canvas works on black and on white.

In a page or app, use the `<mcc-dots>` element. It takes the attributes in the table below without the `data-` prefix, with `kind` in place of `data-mcc-dots`, and adds `label` for an accessible name:

```html
<link rel="stylesheet" href="index.css">
<script type="module" src="dots-element.js"></script>

<mcc-dots kind="sphere" light="pointer" pointer="body" label="A sphere drawn in dots"></mcc-dots>
<mcc-dots kind="cube" accent="scan" style="width:240px"></mcc-dots>
<mcc-dots kind="ground" preset="dense" style="height:320px"></mcc-dots>
<mcc-dots kind="photo" src="portrait.jpg" style="--mcc-dots-ratio:4/5"></mcc-dots>
```

The element fills its container's width. Its height comes from `--mcc-dots-ratio` (1 for forms and marks, 16/10 for textures, 3/1 for the ground, 16/9 for photos) unless your CSS sets one. It recolours itself when a theme class changes above it, redraws when an attribute changes, and stops when it leaves the page. Without `label` it is decorative and hidden from assistive tech. Its methods are `pause()`, `play()`, `replay()`, `refresh()` and `svg()`, and `handle` is the engine's handle. In React 19 and the other frameworks it is used like any HTML tag; set attributes as strings.

Inside the showcase and other static pages, the same graphics also start from plain canvases:

```html
<canvas data-mcc-dots="sphere" data-light="pointer" data-accent="scan" style="width:264px;height:264px"></canvas>
<canvas data-mcc-dots="photo" data-src="portrait.jpg" style="width:100%;height:300px"></canvas>
<canvas data-mcc-dots="corner" data-drift style="position:absolute;inset:0;width:100%;height:100%"></canvas>
<script type="module">import {mount} from './dots.js'; mount();</script>
```

| Attribute | Meaning |
| --- | --- |
| `data-mcc-dots` | `sphere`, `cube`, `cone`, `ring`, `diamond` or `cylinder` (a solid form); `ground` (moving waves in perspective); `corner`, `fade`, `ripple`, `tide`, `cloud` or `magnet` (a texture); `mark` with `data-glyph`; or `photo` with `data-src` |
| `data-glyph` | For a mark: `arrow`, `arrow-out`, `plus` or `check`. Each is 7 by 7 dots with one orange dot; add your own to `glyphs` in `dots.js` |
| `data-cell` | Dot pitch in px. 6 beside text (the default for forms), 11 for video and covers |
| `data-light` | `orbit` (circles slowly), `pointer` (follows the pointer), `fixed` |
| `data-pointer` | A selector for an ancestor whose pointer the light follows. Use `body` to follow the pointer anywhere on the page, as the showcase hero does |
| `data-accent` | `scan` gives a form its orange: one slice that travels through it, slowly (about eight seconds each way). On the ground it is one orange row that sweeps toward you (off in the default preset). Leave it out on a form for ink only |
| `data-preset` | For the ground: `calm` (the default), `dense`, `crests` or `haze`. Any of `data-step`, `data-dot`, `data-height`, `data-scale`, `data-speed`, `data-wander`, `data-camera`, `data-horizon`, `data-shade` and `data-solid` overrides one setting |
| `data-drift` | Lets a texture breathe slowly. Leave it out beside body text |
| `data-still` | Draws one frame and stops. Use it for stills and screenshots |

Textures belong on the side of a frame where there is nothing to read. `corner` and `fade` suit a page; `ripple`, `tide` and `cloud` need `data-drift` to move and suit a holding screen or the end of a video; `magnet` answers the pointer and reads best with `data-cell="11"`. A mark wants a coarse grid: a canvas about eleven cells wide, for example 220px with the default cell of 20.

Give every canvas a size in CSS. In script, `create(canvas, spec)` takes the same names as the markup, and the same things are also `form(canvas, options)`, `picture(canvas, src, options)`, `field(canvas, options)`, `mark(canvas, options)` and `ground(canvas, options)`; each returns a handle. Call `pause()` and `play()` to hold and resume it, `refresh()` after a theme change, `replay()` to run the entrance again, `svg()` to get the current frame as an SVG string, and `stop()` when the canvas leaves the page. Motion stops by itself for people who ask their system for less motion, and while the canvas is off screen. A canvas is a picture: give it `aria-hidden="true"` when it is decoration, or describe it on the surrounding `<figure>`.

## Make a film

`assets/film.js` draws films on the same grid as the graphics: 160 × 90 dots at 1080p, each one only growing or shrinking where it stands. A film is plain data, and a frame depends only on its time, so the preview in a page and a render to video show the same picture. Open [`assets/examples/video.html`](../assets/examples/video.html) to see every move playing with its rule and its code; the scenes are in `assets/examples/video-scenes.js`.

```js
import {play, fonts, shape, word, headline, caption, room, lint} from 'miguel-personal-style/film';

const lines = [headline('Everything is dots.', 120, 500, 1.0, 4.2), caption('One grid. It never moves.', 120, 556, 1.9, 4.2)];
const film = {
  dur: 9,
  cues: [{t: 0, to: shape('sphere', {at: [0.7, 0.5]})}, {t: 5, to: word('dots'), dur: 1, how: 'swell'}],
  text: lines
};
await fonts();
console.log(lint(film));          // [] when lines can be read and nothing clashes
play(document.querySelector('canvas'), film);
```

| Part | What it is |
| --- | --- |
| `cues` | What the grid shows, and when it changes: `{t, to, dur, how}`. `how` is `swell` (each dot changes size), `clear` (old shrinks away, new grows) or `scan` (one orange line crosses the frame) |
| Sources for `to` | `shape`, `morph` (one form really becomes another), `dusk` (the light goes out and comes up on the next form), `word`, `count`, `bars`, `texture`, `picture`, `magnet`, `empty` |
| `text` | Real type over the grid. `headline` rises, `punch` lands word by word, `caption` fades up, `label` decodes. Everything leaves the same way |
| `room` | The square clearing words sit in. `room(lines)` works it out; it opens before the first line and closes after the last has left |
| `under`, `over` | Layers below and above the dots: `ground()`, `wall()`, and in `over` the helpers `wordmark`, `pointer`, `develop`, `reveal` and `terminal` |
| `cell`, `width`, `height` | Grid pitch and frame. Default 12 px on 1920 × 1080. Use `cell: 24` with `magnet`, and 1080 × 1920 for a vertical film |

The rules that keep a film calm:

- One thing at a time. A form that turns or changes carries no orange; `shape(name, {scan: true})` holds the form still while the slice crosses it.
- Orange is rare: the square, a scan now and then, one bar of a chart. `lint()` warns at more than about one scan every 20 seconds.
- Text never moves while the grid is changing, and it stays long enough to be read. `lint()` checks both.
- Text sits in a `room`, never straight on dots.
- The ground is ink only. `ground({accent: 'dots'})` lets a few dots turn orange now and then.

To render, give a page `window.seek`: `window.__ready = fonts().then(() => expose(canvas, film))`. The mikelon-video-style skill has a starter project (`scripts/new-film.mjs`) with the render page, a review page and the kit files copied in, plus the method for planning a film. `node skills/mikelon-design-system/scripts/verify-film.mjs` checks every scene on the video page.

[`assets/examples/wallpaper.html`](../assets/examples/wallpaper.html) saves the cloud, tide or corner texture as a PNG at a screen size you choose.

## Treat a photograph

Requires Python 3.9+ and Pillow. Install Pillow in the project's chosen Python environment if it is missing.

```bash
python3 scripts/preprocess_shader.py /path/to/cleared-photo.jpg work/photo-halftone.png \
  --settings assets/shader-recipe.json --max-size 640
```

Crop square portraits deliberately before processing. The script keeps the input aspect ratio. Use the same dot pitch for a series and inspect the result at delivery size. The CPU helper is related to the browser shader but does not promise identical pixels.

For browser treatment, inspect the helper's exported `drawHalftone(canvas, image, settings, pixelRatio)` API in `assets/halftone.js`. Pass a decoded, same-origin image and an explicitly sized canvas. Handle WebGL failure with a baked image or a clear fallback.

## Filter a halftone for display

For a pre-rendered halftone shown below its master size, use [`assets/image-rendering.js`](../assets/image-rendering.js) to make a display copy by default. It accepts decoded, origin-clean images and canvases. `displayImage(source, cssWidth, dpr)` returns a separate canvas with the source aspect ratio preserved and a backing width sized for the CSS width and device-pixel ratio, capped at the master's native resolution. It uses a Gaussian low-pass only for a real downscale, then exact area averages. At the master size it leaves the pixels alone; it never mutates the source. Crop first when the destination uses `object-fit: cover`.

```js
import { displayImage } from './assets/image-rendering.js';

await image.decode(); // Use a decoded, same-origin image or an origin-clean canvas.
const output = displayImage(image, imageElement.clientWidth, window.devicePixelRatio || 1);
canvas.width = output.width;
canvas.height = output.height;
canvas.getContext('2d').drawImage(output, 0, 0);
```

`areaResize(source, width, height)` is available when the destination pixels are already known. It uses exact area averages when downscaling; when either axis upscales, it uses the browser's high-quality smoothing. `drawHalftoneForDisplay(canvas, image, settings, options)` runs the existing WebGL shader at the target backing size. Its `options` take `cssWidth`, `cssHeight`, optional positive `dpr`, and optional integer `supersample` (default `1`). A value of `2` renders at twice the target pixel dimensions and area-resizes the result; it can improve edge aliasing at extra GPU and memory cost. The default recipe remains the shader's existing `DEFAULT_RECIPE`.

These operations create display copies; they do not improve an undersized source or replace a final-size review. A pre-halftoned face may lose detail when filtered, so compare facial detail and dot texture at the actual display size. For a photograph that has not yet been halftoned, render the shader at the destination size before considering blur. Do not filter text or other geometry that should remain crisp. The runnable [moire-filter example](../assets/examples/moire-filter.html) shows a cleared mountain reference before and after at the same responsive width.

## Capture and check examples

Requires Node.js 18+, Playwright and a Chromium browser. These tools are needed only for automated captures, not to browse the kit. Install Playwright in a temporary tools folder or use an existing installation. Both capture scripts accept `--playwright` with the package entry point and `--chrome` with a browser executable when auto-discovery is unavailable.

```bash
node scripts/capture-previews.mjs
node scripts/capture-showcase.mjs --output work/showcase-captures
node scripts/verify-motion.mjs
```

The first command regenerates the four 1920×1080 still examples and the overview board. It can also capture website references with `--site /path/to/website`. The second captures the showcase, components and motion at desktop size, checks narrow layouts and reduced-motion loader behavior, and reports browser or resource errors. The motion verifier checks native focus, Escape, interruption, controller teardown, reduced motion and narrow layouts. Both tools start and close their own local HTTP server.

For example, with a separate tools installation and a system Chromium:

```bash
node scripts/capture-showcase.mjs \
  --playwright /path/to/node_modules/playwright/index.mjs \
  --chrome /usr/bin/chromium --output work/showcase-captures
```

Inspect the PNGs as well as the command result. A screenshot records a single motion frame; it does not prove motion timing, keyboard usability or the correctness of production data.

## Example requests

- "Use $mikelon-design-system to build a collection page with an orange pixel loader, empty state and pagination. Use placeholder copy clearly marked as an example."
- "Use $mikelon-design-system for a 1920×1080 cover. Start with the black treatment, my supplied headline and this cleared photograph."
- "Use $mikelon-design-system to mock up the opening and closing frames for this transcript. Keep black as the default and use white only occasionally and wait for storyboard approval before animation."

Preserve the user's requested scope. Save finished artifacts in their project; do not add private project material to the reusable bundle.
