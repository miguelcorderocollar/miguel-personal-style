# Changelog

The kit follows [semantic versioning](https://semver.org/). The public surface is what `package.json` exports: the `--mcc-*` custom properties and `mcc-*` classes, the `dots.js`, `dots-element.js` and `motion.js` exports, the `<mcc-dots>` element and its attributes, and `tokens.json`. A rename or removal there is a major version. Visual refinements that keep names and markup working are minor or patch releases.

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
