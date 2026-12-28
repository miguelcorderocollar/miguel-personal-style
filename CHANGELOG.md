# Changelog

The kit follows [semantic versioning](https://semver.org/). The public surface is what `package.json` exports: the `--mcc-*` custom properties and `mcc-*` classes, the `dots.js`, `dots-element.js`, `player-element.js`, `motion.js` and `film.js` exports, the `<mcc-dots>` and `<mcc-player>` elements and their attributes, and `tokens.json`. A rename or removal there is a major version. Visual refinements that keep names and markup working are minor or patch releases.

## 2.3.0 (2026-12-28)

### Added
- `<mcc-player>` (`player-element.js`, entry point `miguel-personal-style/player`): a simple music player with the track's loudness in dots as the seek bar. Optional extras: one row per song inside the track, and a line that says what is happening now.

## 2.2.0 (2026-12-27)

### Added
- Image popup: `.mcc-thumb`, a small picture that opens `.mcc-dialog--image` with the large picture, a title, a text and optional facts (`.mcc-facts`). It is a link, so it still works without a script.
- `.mcc-dialog-close`: a square close button for any dialog.

## 2.1.0 (2026-12-27)

### Added
- `.mcc-code`: a code block with sideways scrolling, one marked line, and an optional title and Copy button. Highlighting uses grey and weight, so orange stays free for the mark.
- `code-theme.json` (entry point `miguel-personal-style/code-theme.json`): the same highlighting as a Shiki theme, for sites that build their code blocks from Markdown. It follows the paper by itself.

### Changed
- **The showcase is calmer.** Components and Graphics list their items in a sidebar and show one at a time; `#components/loader` or `#assets/ground` opens an entry directly. The hero reads "Constraints are beautiful." and most notes, captions and footnotes are gone. No class, token or function changed.
- The style guide has a Copy rule: every line must add value.

## 2.0.0 (2026-12-18)

Films on the same grid as the graphics, and new names for the two skills.

### Changed
- **The skill folders are renamed.** `skills/miguel-personal-style/` is now `skills/mikelon-design-system/`, and the video skill is `skills/mikelon-video-style/`. The skill names follow the folders. Anything that loads files by path (a CDN link, a copied folder, a symlink) needs the new path; this is why the version is a major one. The package name and its entry points (`miguel-personal-style/css`, `/element`, `/dots`, `/motion`, `/film`) are unchanged, so installed projects only change the tag.

### Added
- `film.js` (entry point `miguel-personal-style/film`): a film is plain data and every frame depends only on its time, so a page preview and a video render draw the same picture. Sources (`shape`, `morph`, `dusk`, `word`, `count`, `bars`, `texture`, `picture`, `magnet`), layers (`ground`, `wall`), type roles (`headline`, `punch`, `caption`, `label`), `room` for the square clearing under text, `wordmark`, `pointer`, `develop`, `reveal`, `terminal`, `lint`, `play` and `expose`.
- `examples/video.html`: every move playing live, with its rule, its budget and its code.
- `examples/wallpaper.html`: saves the cloud, tide or corner texture as a PNG at a chosen screen size.
- `ground()`: `accent: 'dots'` turns a few dots orange now and then; `frame: [width, height]` with the handle's `draw(t)` paints one exact frame, for films and stills.
- `scripts/verify-film.mjs`: checks that every scene follows the film rules and that a frame drawn twice is identical.

## 1.0.0 (2026-12-17)

The first versioned release: the identity as a reusable package.

### Added
- `<mcc-dots>` custom element (`dots-element.js`) for every dot graphic: forms, textures, the ground, marks and photos. It sizes itself by kind, follows theme changes, redraws on attribute changes, stops when removed and takes an accessible name from `label`.
- `create(canvas, spec)` in `dots.js`: one function behind both `mount()` and the element.
- `index.css`: the whole kit in one import.
- `.mcc-table`, `.mcc-quote` and the `.mcc-rule--strong`, `--thin` and `--double` variants.
- TypeScript declarations for `dots.js`, `dots-element.js` and `motion.js`, and a `custom-elements.json` manifest for editors.
- `package.json` entry points (`miguel-personal-style/css`, `/dots`, `/element`, `/motion`, `/tokens.json`, `/fonts/*`).
- Checks: `scripts/check-kit.mjs` (tokens, entry points, types, manifest, changelog) and `verify-element.mjs`, run in CI with the motion and showcase checks.

### Changed
- The showcase was rebuilt around one dot engine and Miguel's philosophy, with twenty components in five groups and live layouts (pull request #3).
