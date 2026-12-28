---
name: mikelon-design-system
description: Mikelon design system. Apply Miguel Cordero Collar's personal visual identity to web interfaces, UI components, graphics, covers, slides and videos. Use when the user requests the Mikelon design system, Miguel's personal style or work for his personal brand. Includes JetBrains Mono, orange accents, halftone imagery and pixel motion. Excludes unrelated client brands and private friend-to-friend films.
---

# Mikelon design system

Create artifacts using the identity from miguelcorderocollar.com. This folder is the complete skill bundle; resolve the paths below from this folder, wherever it is installed. No website checkout, proprietary font or other skill is required to use its assets.

## Start here

1. Identify the audience, format, exact copy and any image or data sources. Read [references/style-guide.md](references/style-guide.md) for the visual rules.
2. For implementation details, runnable examples and dependency requirements, read [references/usage.md](references/usage.md). Choose only the resources needed for the requested artifact.
3. Inspect the matching example before composing. Use `assets/examples/design-system.html` for interactive UI, assets and motion studies; `assets/examples/component-starter.html` for a small reusable page; `assets/examples/preview.html` for still compositions.
4. Reuse the bundled type, palette and helpers. Keep text and charts crisp. Apply the photographic shader only to images.
5. Verify the actual delivery size, theme, loading behavior and motion settings. Check clipping, contrast, long copy, font loading and halftone aliasing before delivery.
6. When displaying an existing raster halftone below its master size, use `assets/image-rendering.js` for a separate display-sized copy, keep the master and recipe unchanged, and compare at the actual size. See [references/usage.md](references/usage.md).

## Identity

- Use the supplied JetBrains Mono Medium 500, SemiBold 600 and ExtraBold 800. Build hierarchy through weight, scale and spacing.
- Start with black paper, pale ink and the lighter orange accent. White paper with black ink is an occasional contrast or editorial variation; use it sparingly. Preserve the same type and grid across themes.
- Use warm orange to mark selection, a chart point, an annotation or an active loading state. For small labels on white, use black text beside an orange marker.
- Keep square corners, thin rules, aligned rows and tabular numbers. Let the information determine the composition.
- Use the fixed-grid monochrome photographic treatment from `assets/shader-recipe.json`. Procedural dot shapes in the showcase are graphic studies, not photographic shader outputs.
- Use direct copy. Label demonstration numbers and sample headlines. Never invent a quotation or attribution.
- Cut copy that adds nothing. Before keeping a kicker, tagline, section note, caption or footnote, ask what the reader loses without it. If the answer is nothing, remove it. See the copy rule in the style guide.

## Resources

| Need | Resource |
| --- | --- |
| Tokens, fonts and themes | `assets/index.css` (everything), `assets/tokens.json`, `assets/personal-style.css`, `assets/fonts/` |
| Pixel loaders, progress, skeletons, badges, notices, empty states, pagination, tables, quotes and rules | `assets/components.css`, `assets/examples/component-starter.html` and the showcase's Components tab |
| Native UI transitions and interaction rules | `assets/motion.css`, `assets/motion.js`, [references/ui-motion.md](references/ui-motion.md) |
| Installing the kit in another project | `package.json` entry points (`miguel-personal-style/css`, `/element`, `/motion`, `/dots`, `/tokens.json`), [references/usage.md](references/usage.md#install-in-another-project) |
| Dot graphics: six solid forms, textures, marks, live pictures and the wave ground | `<mcc-dots>` from `assets/dots-element.js` in pages and apps, [example](assets/examples/element.html); the engine `assets/dots.js`, the rules in [references/style-guide.md](references/style-guide.md#dot-graphics), usage in [references/usage.md](references/usage.md#draw-with-dots) |
| Music player with its seek bar in dots | `<mcc-player>` from `assets/player-element.js`; markup in [references/usage.md](references/usage.md#components) |
| WebGL image treatment | `assets/halftone.js`, `assets/shader-recipe.json` |
| Offline image treatment | `scripts/preprocess_shader.py`, requires Python and Pillow |
| Display-size image filtering | `assets/image-rendering.js`, [before/after example](assets/examples/moire-filter.html) |
| Still layouts and reference board | `assets/examples/preview.html`, `assets/examples/overview.html` |
| Films and video: moves on the fixed grid, text roles, the pointer, the wordmark | `assets/film.js` and [the moves, live](assets/examples/video.html) (`assets/examples/video-scenes.js`); [references/usage.md](references/usage.md#make-a-film). Plan the film with the companion `mikelon-video-style` skill |
| Wallpapers from the dot textures | `assets/examples/wallpaper.html` |
| Forms, ground, textures, marks and motion rules, live | `assets/examples/design-system.html` (Graphics, In use and Motion tabs), drawn by `assets/dots.js` |
| Preview capture | `scripts/capture-previews.mjs`, `scripts/capture-showcase.mjs`, requires Node.js, Playwright and Chromium |
| Attribution and reference-only material | [references/source-record.md](references/source-record.md), `references/source-snapshot.json`, `assets/references/` |

In a project that can install packages, install a pinned version instead of copying files (see usage). Otherwise copy `assets/` as a unit to retain relative font and runtime paths. Preserve `assets/fonts/OFL.txt` when using the fonts. `agents/openai.yaml` supplies optional Codex UI metadata; the skill instructions and assets work independently of it.

## UI and motion

Load `index.css`, or `personal-style.css` before `components.css`; add `mcc-style` to a container for the black default. Draw graphics with `<mcc-dots>`, not hand-written canvas code, unless the artifact needs a custom shading function. Add `mcc-light` only for a deliberate white variation. `mcc-dark` remains an explicit dark alias. Keep loader pixels decorative with `aria-hidden="true"` and expose the actual loading state through adjacent status text. Show determinate progress only when the application knows it. Reuse the examples' keyboard focus, labels and state handling when adapting controls.

Read [references/ui-motion.md](references/ui-motion.md) when implementing interactive UI. Use the optional native helper for action presses, dialogs, toasts, loading-label changes, first-item states, notices and disclosure. The helper also supports one-time editorial reveals, discrete graphic replacements, local copy confirmation, determinate progress, anchored native popovers, side panels, reversible removal and deliberate hold confirmation. Choose these only when they clarify the content or result; use the showcase to inspect them: Motion for the editorial moves, Components for the rest. Use hold confirmation only for actions that benefit from preventing an accidental click, with a keyboard-accessible confirmation alternative. Keep keyboard actions, tabs, filters, data and continuous controls immediate. Respect reduced-motion preferences. Prefer brief reveals followed by a readable hold. A still is sufficient for a decorative study when motion is unnecessary. The showcase's graphics are drawn by `assets/dots.js`; its Components tab demonstrates the popover, side panel, undo and hold recipes. Adapt the relevant example rather than copying the full showcase into a production app.

For video, use a deterministic timeline, clear outgoing copy before its replacement, and preserve live footage as live footage. A poster is only a mockup. Review actual motion and sound; stills cannot verify either. Pitch the complete story, transcript-aligned storyboard and still mockups before animating a new direction unless that scope is already approved. A style choice alone does not approve a storyline.

## Boundaries

Keep employer identities and other brands' fonts, logos and tokens out unless requested. Do not add glow, glass panels, neon gradients or noisy glitch effects to make the identity feel technical.

Use supplied or cleared production imagery and real sources for quotations and data. Website People screenshots are reference-only and contain third-party portraits. Do not bundle private messages, friends' photographs or confidential material into this skill. Friend-to-friend notebook films use a separate visual direction.
