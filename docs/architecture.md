# Architecture

How the kit is put together, so other projects can reuse it without copying files around.

## One source, three ways in

`skills/mikelon-design-system/assets/` is the only source. Everything below reads from it:

- **Projects** install the repository as a package and import its entry points (`package.json` → `exports`). A pinned tag is the version.
- **Agents** install the whole skill folder with `npx skills add`, so instructions, references and assets travel together.
- **Static pages** link the files from jsDelivr at a fixed tag, or copy `assets/` as a unit.

There is no second copy to keep in step and no build output to commit. The files are what ships.

## Layers

| Layer | Files | Built as | Why |
| --- | --- | --- | --- |
| Tokens | `personal-style.css`, `tokens.json` | CSS custom properties on `.mcc-style`; the same values as JSON | Custom properties cross every framework and shadow DOM. JSON serves canvas, video and native code. `check-kit.mjs` fails if the two disagree |
| Type and base | `personal-style.css`, `fonts/` | Classes (`mcc-text-*`, `mcc-prose`) | Bundled fonts, no network request |
| Components | `components.css` | Plain classes on native elements (`mcc-button`, `mcc-table`, `mcc-dialog`…) | Native buttons, inputs, dialogs and popovers keep their keyboard, form and accessibility behaviour, render on the server and need no JavaScript. Wrapping them in custom elements would break form participation and server rendering for nothing |
| Behaviour | `motion.js`, `motion.css` | One controller, `createMotion()`, that binds to markup you already have | Opt-in. Respects reduced motion and keyboard input. No render loop |
| Graphics | `dots.js`, `dots-element.js` | An engine and one custom element, `<mcc-dots>` | Graphics own a canvas, a render loop, resizing, visibility and theme changes. That lifecycle is what custom elements are for: the element starts when attached, stops when removed and redraws when an attribute changes, in any framework |

The rule of thumb: **style with classes, draw with the element, add behaviour with the controller.** A new component is CSS first. It becomes JavaScript only when it has state the platform does not provide, and a custom element only when it owns rendering.

## The element

`<mcc-dots>` takes the same names as the `data-*` markup that `mount()` reads, so the two never drift: both call `create(canvas, spec)` in `dots.js`.

- **Size.** It fills its container's width. Its height comes from `--mcc-dots-ratio`, set by kind, unless CSS sets one. `components.css` reserves the same space before the script loads, so nothing jumps.
- **Colour.** The canvas sits in a shadow root and reads `--mcc-ink`, `--mcc-accent` and `--mcc-paper`, which inherit through it. One shared `MutationObserver` notices class and style changes anywhere in the page; each element redraws only if its own colours changed, at most once a frame.
- **Accessibility.** With `label`, it is an image with that name (set through `ElementInternals`, so the host's attributes are left alone). Without it, it is hidden from assistive tech.
- **Cost.** Graphics stop drawing when off screen and cap at 30 frames a second. Reduced-motion preferences get a still frame.

## Films

`film.js` sits on top of `dots.js` and follows the same rule: the grid stays put and a dot only changes size. A film is plain data (cues for the grid, lines of type, clearings, layers), and `draw(ctx, film, T)` paints second `T` from nothing but `T`. That one property is what lets a page preview, a review page and a video render share the same code and show the same picture. `lint(film)` holds the rules a reviewer would otherwise repeat: reading time, text against grid changes, how often the orange line appears.

The kit holds the moves and their code. The companion `mikelon-video-style` skill holds the method (purpose, storyboard, music, sound, delivery), the lessons from earlier films, and a starter project that copies the kit files a render needs.

## Versioning

Semantic versioning, recorded in `CHANGELOG.md` and tagged as `vX.Y.Z`. The public surface is what `package.json` exports: custom property and class names, the scripts' exports, the element's attributes and `tokens.json`. Renaming or removing any of these is a major version. A visual refinement under the same names is a minor or patch release, and a project picks it up by moving its pin.

To release:

1. Add the entry to `CHANGELOG.md` and set `version` in `package.json`.
2. Merge to `main` with the checks passing.
3. Tag `vX.Y.Z` on `main` and push the tag. The CDN and `npm install github:…#vX.Y.Z` serve it from then on.

Publishing to the npm registry is optional: the package is ready for it (`npm publish` from the root), and nothing else changes.

## Checks

`npm test` runs everything; CI runs the same on each pull request, on `main` and on tags.

| Check | Covers |
| --- | --- |
| `scripts/check-kit.mjs` | Tokens match the CSS; every entry point exists and is published; the `.d.ts` files declare exactly what the scripts export; `custom-elements.json` lists the element's attributes; the version has a changelog entry |
| `verify-element.mjs` | `<mcc-dots>` draws every kind, sizes by kind, follows theme changes, redraws on attribute changes, stops when removed, exposes its label, works with reduced motion and at 320px |
| `verify-motion.mjs` | Every motion recipe, keyboard paths, reduced motion and teardown |
| `capture-showcase.mjs` | The showcase and starter at 390 and 320px, both themes and reduced motion |

## What is not here yet

- **Other projects still carry copies.** The website and other kits copied files before this package existed. Each should move to `npm install github:miguelcorderocollar/miguel-personal-style#v2.0.0` and drop its copy.
- **Licence.** The code has no open-source licence yet (the fonts keep theirs). Choose one before others outside your projects use it.
