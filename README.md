# Miguel personal style

JetBrains Mono. Black paper, pale ink, a little orange. A reusable visual kit for Miguel Cordero Collar's web interfaces, graphics, slides and motion.

![A curious eye. A clear system. Miguel personal style with a halftone sphere and orange pixel details.](banners/identity.jpg)

[Live demo](https://miguel-personal-style.vercel.app/) · [Explore the skill](skills/mikelon-design-system/SKILL.md) · [Usage and examples](skills/mikelon-design-system/references/usage.md) · [Visual rules](skills/mikelon-design-system/references/style-guide.md) · [Sources and attribution](skills/mikelon-design-system/references/source-record.md)

The kit includes restrained interaction motion for action presses, dialogs, toasts, loading feedback, first-item states, notices and disclosures. It also includes one-time editorial reveals, graphic-form transitions, copy confirmation and smooth determinate progress. Keyboard navigation and readable data stay immediate. See the [motion guide](skills/mikelon-design-system/references/ui-motion.md) for the reusable API and recipes.

## Install the skill

The repository holds two skills: `mikelon-design-system` (the identity and the kit) and `mikelon-video-style` (how to make films with it). The commands below install the first; change the `--skill` name for the second.

Install into the current project, choosing your agent when prompted:

```bash
npx skills add miguelcorderocollar/miguel-personal-style --skill mikelon-design-system
```

Install for your agent across projects:

```bash
npx skills add miguelcorderocollar/miguel-personal-style --skill mikelon-design-system --global
```

Target a harness explicitly, for example Codex or Claude Code:

```bash
npx skills add miguelcorderocollar/miguel-personal-style --skill mikelon-design-system --agent codex
npx skills add miguelcorderocollar/miguel-personal-style --skill mikelon-design-system --agent claude-code --global
```

The default scope is the current project; `--global` uses the agent's user-level skills location. Omit `--agent` for the interactive agent picker. Node.js and npm are required for `npx`. See the [Skills CLI documentation](https://github.com/vercel-labs/skills#install-a-skill) for other supported agents and options.

## Theme direction

Use black by default with pale ink and the lighter orange accent. White is an occasional contrast, not a second default. The showcase starts black and offers a white view when needed. This direction supersedes the earlier light-first guidance.

## A kit you can use

The interactive showcase brings the identity into working examples. Switch themes, try the controls, export a background or explore a motion study. Everything needed to browse it is bundled locally.

| Area | What's inside |
| --- | --- |
| Idea | The philosophy: eight short ideas, each with a live demonstration, then what to keep and what to leave out |
| Basics | Local fonts, colour tokens shown by their share of a page, typography, and black and white treatments |
| Components | Twenty-three working parts in five groups: actions and input, browse and data (including a sortable table), reading and content (including a pull quote, a code block, an image popup, a music player and rules), feedback and waiting, and context and safeguards (popover, side panel, undo, hold to confirm). Each is tagged with the class or function that ships |
| Graphics | Everything drawn by one dot engine: six forms, the ground, six textures, four marks and a photograph on the grid, with markup to copy and SVG export |
| In use | Four live layouts (cover, slide, notebook page, chapter opener) and the exported stills |
| Motion | The four motion rules as live demonstrations, two editorial moves and two slow pieces |

### Orange pixels, useful states

Two loader variants use orange square pixels. Loading buttons, placeholders and feedback carry the same square edges and restrained accents. The examples include working state changes, native dialog focus handling, interruptible transitions and gentler alternatives for reduced motion.

![Small pieces. Clear signals. An orange pixel composition for the component collection.](banners/components.jpg)

<details>
<summary>See the occasional white variation</summary>

![Same grid. A little light. A black halftone ring on white paper, used as an occasional variation.](banners/light.jpg)

</details>

### Dots in motion

The Motion tab opens with the four motion rules as live demonstrations, then two editorial moves (a one-time entrance and a graphic replacement), and closes with two slow pieces, the ground and a breathing texture. Interaction motion for popovers, side panels, undo and hold-to-confirm lives with those components.

![A little forward motion. A dot wave with a passing orange band.](banners/motion.jpg)

Open the showcase to see the loops and change their settings.

## Open the showcase

Browse the [live demo](https://miguel-personal-style.vercel.app/), or open [the components](https://miguel-personal-style.vercel.app/#components) or [the motion studies](https://miguel-personal-style.vercel.app/#motion) directly.

From this folder, start a local server:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the design system](http://127.0.0.1:8000/skills/mikelon-design-system/assets/examples/design-system.html) or [the small component starter](http://127.0.0.1:8000/skills/mikelon-design-system/assets/examples/component-starter.html).

Browsing needs a modern browser and a local HTTP server. No build step or external font service is required. The showcase's motion studies use Canvas 2D.

## Deploy the demo

The demo has a dependency-free static build for Vercel. Run `npm run build` to generate `public/` from the skill’s canonical showcase and assets. See [deployment instructions](docs/deployment.md) for CLI setup, the GitHub connection and local output preview.

## Use with an agent

The complete installable bundle is [`skills/mikelon-design-system/`](skills/mikelon-design-system/). A companion skill, [`skills/mikelon-video-style/`](skills/mikelon-video-style/SKILL.md), turns the identity into films: a method for planning them, the moves to build them from (`assets/film.js`), a starter project and the lessons from earlier films. Its `SKILL.md` follows the [Agent Skills specification](https://agentskills.io/specification), with focused references, runnable helpers and reusable assets. Copy that entire folder into your agent's skills location, or point the agent directly at its `SKILL.md`.

The Skills CLI handles agent-specific locations. For Codex, its current defaults are `.agents/skills/` in a project and `~/.agents/skills/` globally. The Skills CLI discovers the nested bundle automatically; the rest of this repository is for people browsing and maintaining the kit.

Example prompts:

> Use $mikelon-design-system to create a collection page with an orange pixel loader, empty state and pagination. Clearly label any sample copy.

> Use $mikelon-design-system for a cover using my headline and cleared photograph. Start with the black treatment.

After installation, invoke `$mikelon-design-system` in your agent or ask it to use Miguel’s personal style.

The skill routes an agent to the relevant resource instead of requiring it to load the entire showcase. Black is the default for interfaces, covers, slides and banners. White is reserved for occasional contrast or an editorial pause.

## Use it in a project

The kit is a package with no runtime dependencies and no build step: CSS for everything you read, one custom element for the dot graphics and an optional motion helper. Pin a version; [CHANGELOG.md](CHANGELOG.md) says what changed.

Install from GitHub with npm, pnpm or yarn:

```bash
npm install github:miguelcorderocollar/miguel-personal-style#v2.3.0
```

```js
import 'miguel-personal-style/css';        // tokens, fonts, base type and components
import 'miguel-personal-style/element';    // defines <mcc-dots>
import {createMotion} from 'miguel-personal-style/motion';   // optional
```

```html
<body class="mcc-style">                    <!-- black by default; add mcc-light for the occasional white page -->
  <h1 class="mcc-text-display">Small details.</h1>
  <mcc-dots kind="sphere" light="pointer" label="A sphere drawn in dots"></mcc-dots>
  <mcc-dots kind="ground" style="height:320px"></mcc-dots>
</body>
```

Without a bundler, load the same files from a CDN at a fixed version:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/miguelcorderocollar/miguel-personal-style@v2.3.0/skills/mikelon-design-system/assets/index.css">
<script type="module" src="https://cdn.jsdelivr.net/gh/miguelcorderocollar/miguel-personal-style@v2.3.0/skills/mikelon-design-system/assets/dots-element.js"></script>
```

| Entry point | What it is |
| --- | --- |
| `miguel-personal-style/css` | Everything to style a page: `tokens.css` (custom properties, fonts, type roles), `components.css` and `motion.css`. Each is also its own entry point |
| `miguel-personal-style/element` | `<mcc-dots>`: every dot graphic as one tag. Works in plain HTML, React 19, Astro, Svelte and Vue |
| `miguel-personal-style/player` | `<mcc-player>`: a simple music player with its seek bar drawn in dots |
| `miguel-personal-style/dots` | The engine behind it, for drawing on your own canvas |
| `miguel-personal-style/motion` | `createMotion()`: dialogs, popovers, toasts, undo, hold-to-confirm |
| `miguel-personal-style/film` | Films on the same grid: a film is data, and every frame depends only on its time. [See the moves](skills/mikelon-design-system/assets/examples/video.html) |
| `miguel-personal-style/code-theme.json` | A Shiki theme that highlights code with grey and weight, on both papers |
| `miguel-personal-style/tokens.json` | The same values as data, for canvas, video or native apps |

Types ship for every script, and `custom-elements.json` describes `<mcc-dots>` and `<mcc-player>` for editors. Copying the skill's `assets/` folder still works when a project cannot install packages. The [component starter](skills/mikelon-design-system/assets/examples/component-starter.html) and the [element page](skills/mikelon-design-system/assets/examples/element.html) are small pages to adapt. [docs/architecture.md](docs/architecture.md) explains how the pieces fit and why.

## Folder map

```text
README.md                         Human guide and banner gallery
banners/                          Editable HTML artwork and JPEG exports
docs/                             Architecture, motion decisions and deployment
scripts/build-demo.mjs            Static demo build for Vercel
scripts/check-kit.mjs             Tokens, entry points, types and changelog stay in step
package.json                      Entry points for projects that install the kit
custom-elements.json              Editor description of <mcc-dots> and <mcc-player>
CHANGELOG.md                      What changed in each version
.github/workflows/check.yml       Runs every check on pull requests and main
vercel.json                       Build command and public output directory
skills/mikelon-design-system/      Copy or install this whole folder
  SKILL.md                        Agent instructions and resource routing
  agents/openai.yaml              Optional Codex metadata
  references/                     Style, usage and source records
  scripts/                        Image processing and preview capture
  assets/                         Fonts, CSS, scripts, types and examples
work/                             Ignored local experiments and review evidence
```

The outer folder is the project entry point; the nested skill is self-contained. Local review files stay in the ignored `work/` folder.

## Refresh the banners

The README artwork is composed in HTML with local fonts and procedural SVG graphics. Each banner has an editable HTML page and a JPEG export in [`banners/`](banners/). Browse the [banner gallery](banners/index.html) to see the set.

From this folder, render all four JPEGs at 1440px wide:

```bash
node banners/export.mjs
```

The cover is 1440×720; the section banners are 1440×440. The exporter requires Node.js, Playwright and Chromium. It accepts `--playwright /path/to/playwright/index.mjs` and `--chrome /path/to/chromium` for existing installations. It starts and closes its own local server, loads the bundled fonts and writes the JPEGs alongside the HTML sources.

## Refresh the demo captures

Run these from `skills/mikelon-design-system/`:

```bash
node scripts/capture-previews.mjs
node scripts/capture-showcase.mjs --output work/showcase-captures
node scripts/verify-motion.mjs
```

Automated captures and motion checks require Node.js 18+, Playwright and Chromium. Image preprocessing requires Python and Pillow. The [usage guide](skills/mikelon-design-system/references/usage.md#capture-and-check-examples) explains custom Playwright and browser paths. These dependencies are optional when using the existing assets and browser examples.

## Sources and reuse

The UI motion follows [Emil Kowalski’s animation and design skills](https://github.com/emilkowalski/skills), applied to this kit’s native web components. No external animation package is required for the UI transitions.

The palette, type choices and photographic shader are based on [miguelcorderocollar.com](https://miguelcorderocollar.com/). Procedural shapes, component compositions and motion studies extend that base. Sample copy and chart values are illustrative.

JetBrains Mono is bundled under the [SIL Open Font License](skills/mikelon-design-system/assets/fonts/OFL.txt). Keep that file when copying the fonts.

Website reference screenshots have a separate purpose from production assets. They do not grant reuse rights to third-party portraits, photographs or quotations. See the [source record](skills/mikelon-design-system/references/source-record.md) for asset-specific context. No blanket licence for all repository content is declared here.
