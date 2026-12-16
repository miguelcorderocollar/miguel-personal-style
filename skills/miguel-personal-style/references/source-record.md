# Sources and asset roles

Current direction: black is the default; white is occasional. The 19 October 2026 theme policy below supersedes earlier theme decisions.

Snapshot taken 4 October 2026 from Miguel's local website checkout. Repository HEAD 4bc17b8daf624396ce30b57db04701e4d8690339. Source file hashes describe the actual observed working files in source-snapshot.json, so any local changes are distinguishable from HEAD.

| Source | What it establishes | Use |
| --- | --- | --- |
| [Homepage](https://miguelcorderocollar.com/) and index.css | JetBrains Mono, weights 500/600/800, light/dark neutrals, ruled page structure and collection labels | Personal identity base |
| [People](https://miguelcorderocollar.com/people/) | Orange selection, monochrome portraits, rows and metadata hierarchy | Reference screenshots only; individual portraits require their own source/permission |
| [Trends](https://miguelcorderocollar.com/trends/) | Orange focus, data hierarchy and selective chart emphasis | Reference screenshot and layout inspiration |
| [Quotes](https://miguelcorderocollar.com/quotes/) | Quiet reading layout, warm accent and dark-mode treatment | Reference screenshots and layout inspiration; quotations need real attribution |
| Local shader/shader.js and docs/image-shader.md | Preferred recipe and GLSL image treatment | Bundled recipe and standalone adapter of the user's referenced code |
| Local scripts/preprocess_shader.py | Offline stable-image counterpart | Bundled unchanged helper; Python and Pillow are optional dependencies |
| Published images/bg/mountains-halftone.png | Existing site header treatment | Bundled reference image, credited to the user's site; retain any underlying photography credit or usage restriction with the asset |
| [JetBrains Mono 2.304](https://github.com/JetBrains/JetBrainsMono/tree/v2.304) | Exact unmodified font binaries | Bundled under SIL OFL 1.1; licence retained in assets/fonts/OFL.txt |

The font binaries are Medium, SemiBold and ExtraBold, matching the website's actual weight choices. They are the upstream font, not a patched icon-font substitute. No system font settings are changed.

The preview sphere and graphic layouts are original procedural design studies. Preview titles are sample editorial copy. The trends curve uses invented demonstration values and is labelled illustrative. Those values do not establish a trend, recommendation or measured result.

The interactive `assets/examples/design-system.html` adds original component compositions, orange dot/pixel/coordinate motif experiments and downloadable SVG backgrounds. Its sphere is an original vector-dot study, not an output of the canonical photographic shader. The extension mark is the unchanged SVG from the mikelon extension’s `public/icons/icon.svg`, observed on 15 October 2026. Its JetBrains Mono-derived glyph retains the font's bundled OFL licence. All other sample headlines and chart values in that showcase are illustrative.

Every graphic in the showcase (forms, ground, textures, marks, pictures in dots) is drawn by `assets/dots.js`, an original engine written for this kit with no third-party code. Earlier versions bundled the Paper Shaders runtime for two motion studies; it was removed on 16 December 2026 when those studies were replaced.

Website screenshots are captured from the local site with the bundled font replacing its remote font request. Content remains unchanged. Their purpose is visual reference, not transferable rights to third-party photos or quotations. The banners and restrained UI motion were approved by Miguel on 18 October 2026; that approval applies to this kit, not to unrelated stories or future productions. No private conversation, friend photo, interview footage or corporate branding is bundled.

## Theme direction approval

On 4 October 2026, Miguel approved light as the default and dark for highlights or variation. On 18 October 2026, he approved the README banners, the restrained UI-motion implementation and publication of this kit as a standalone public repository. Unrelated content and storylines remain outside that scope.

## UI motion implementation

The optional motion helper uses native dialog, CSS transitions and the Web Animations API. Its original implementation follows the interaction and performance guidance in [Emil Kowalski’s skills](https://github.com/emilkowalski/skills), read at commit `2d228630ba1446365f614a108cb8252f1feda202` on 18 October 2026. The bundled helper needs no external skill or motion library. The README banners are original HTML/SVG compositions exported to JPEG with local fonts.

On 19 October 2026, the UI helper gained one-time editorial reveals, discrete graphic replacement, local copy confirmation and a transform-based determinate progress fill. The Motion tab includes replayable examples of these methods. The copy feedback follows actual clipboard success, and progress continues to use the native element as its semantic source.

## Current theme policy

On 19 October 2026, Miguel changed the direction to black as the default and white only occasionally. This supersedes the light-default approval recorded above. The base CSS, token metadata, showcase, starter page, README banners and presentation examples use the black default. Use `mcc-light` to opt into white for deliberate contrast.

The subsequent context-and-safety recipes add native anchored popovers, right-edge dialog panels, reversible item presence and deliberate hold confirmation. They follow Emil’s spatial-consistency, interruptibility and asymmetric-timing guidance. The hold example affects only its local sample and provides a native dialog alternative for keyboard users.
