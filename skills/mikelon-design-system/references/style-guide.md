# Style guide

## The idea

Constraints are beautiful. These eight ideas are Miguel's own words for why the style exists and why it stays the same. The showcase carries them in its first tab, each beside a small live demonstration.

- **Decide once. Ship every time.** Every project used to begin with the same questions: which font, which colours, what should it feel like. Now the answer is already here, so the first hour goes to the idea, not the look.
- **When anything is possible, choose less.** Tools can now generate any style in seconds. That makes restraint worth more, not less: black, white, one orange and one typeface, done carefully.
- **A typeface that feels like home.** JetBrains Mono is a coding font, and code is where most of my projects start. It’s also the font on my own machine in Omarchy, so the work looks like the place it’s made.
- **Beauty in constraint.** With infinite pixels and infinite colours you can make anything, and most of it is forgettable. A fixed grid and a few dot sizes force a choice about what matters, and that’s what shines through.
- **Made of pixels, on purpose.** Pixels are the material of the digital world, the place I love to build. Atoms are hard, and I have deep respect for people who build with them; bits move fast, and something made tonight can reach millions tomorrow.
- **Orange, simply.** There’s no hidden meaning in the orange. It’s bright, a little unexpected, and it stands out on black. Its only job is to point at the one thing that matters.
- **Black first, quiet motion.** Black paper is kinder to the eyes over long hours, with white kept for the occasional pause. Motion stays subtle: alive, never loud.
- **Simple enough to travel.** Because it’s simple, it goes anywhere: this site, slides, covers, video and my Omarchy desktop theme. Same type, same dots, same orange.

Keep: black paper first; orange marks one thing; one family in three weights; square corners and thin rules; honest content, with sample copy and illustrative data labelled. Leave out: copy that adds nothing (see Copy below); glow, glass, neon and glitch; rounded cards and soft shadows; orange as a wash; a second typeface; motion on what people read.

## Copy

Every line must add value. A page should be calm: one thing at a time, with the graphic or the component doing the talking.

- Keep a line only if it is a rule, a specification, a use or a label the reader needs. "Illustrative values", "200ms / scale .95" and "Behind a title" stay.
- Remove lines that describe what is already visible, introduce a section or sound nice without saying anything. Lines removed from the showcase for this reason: "A visual field guide", "A working kit for the things I make", "Personal identity · working edition", "Hard edges. A visible focus ring. An accent with a job.", "A dialog holds the focus and gives it back. A toast confirms and leaves.", and a closing quote with a signature.
- Do not repeat. A point made once does not need a summary or a closing line. The Keep and Leave out list above is guidance for whoever builds, so it lives in this guide and not under the philosophy on the page.
- Anything set large must mean something to Miguel. Ask him to choose it; do not write a tagline for him.
- Do not credit the tooling on the page ("drawn by dots.js").
- The philosophy text is Miguel's own and stays verbatim. This rule applies to everything around it.
- When one screen holds many items, show one at a time from a list, as the Components and Graphics tabs do.

## Approved theme roles

Black is the default, using pale ink and the lighter orange accent. Use white only occasionally for contrast or an editorial pause; return to black for the main presentation. Keep the same font family, alignment and halftone language across both. A theme change should have a clear editorial purpose and must not introduce flashing. There is no fixed percentage, but black should clearly dominate. This policy was updated by Miguel on 19 October 2026 and supersedes the earlier light-default direction.

## Type and colour, from the website

JetBrains Mono is the single family. Medium 500 is the base, SemiBold 600 supplies emphasis, and ExtraBold 800 carries headings. Set tabular lining numbers for dates, axes and counters. Preserve natural letter spacing for body copy; tighten headings by -0.05em (-0.03em for the smallest heading). Use italics only when the content needs them, rather than synthesizing a missing weight.

| Role | Light | Dark |
| --- | --- | --- |
| Paper | #ffffff | #000000 |
| Main ink | #000000 | #d3d3d3 |
| Secondary ink | #666666 | #aaaaaa |
| Secondary surface | #eeeeee | #111111 |
| Accent | #e8512a | #ff8561 |
| Internal rules | black at 18% | pale ink at 22% |
| Shader ink | #090909 | choose a declared reverse-print adaptation |

Use orange to identify one important item. Its role is selection and annotation, not a blanket background. For small text on white, use black and an orange marker; the light-theme orange is better suited to large text and graphics than small body labels. In dark scenes, the lighter accent is the source-backed choice.

## Scales

Use these and nothing else. They are CSS variables in `assets/personal-style.css` and values in `assets/tokens.json`.

| Role | Size | Line height | Weight | Letter spacing | Class |
| --- | --- | --- | --- | --- | --- |
| Display | 40 to 64px, fluid | 1.05 | 800 | -0.05em | `mcc-text-display` |
| H1 | 40px | 1.05 | 800 | -0.05em | `mcc-text-h1` |
| H2 | 24px | 1.25 | 800 | -0.05em | `mcc-text-h2` |
| H3 | 17px | 1.25 | 800 | -0.03em | `mcc-text-h3` |
| Lead | 14px | 1.7 | 500 | 0 | `mcc-text-lead` |
| Body | 13px | 1.65 | 500 | 0 | `mcc-text-body` |
| Small | 12px | 1.5 | 500 | 0 | `mcc-text-small` |
| Label | 11px, uppercase | 1.5 | 500 | 0.07em | `mcc-text-label` |

Inside components, control text is 12px and supporting text is 11px. Nothing is smaller than 11px. These are web sizes; video and cover sizes are below.

Spacing has nine steps on a 4px base: 4, 8, 12, 16, 24, 32, 48, 64 and 96px (`--mcc-space-1` to `--mcc-space-9`).

There are two rule colours. `--mcc-rule` is for dividers and static edges such as badges and notices. `--mcc-rule-strong` (#666 on black, #858585 on white) is the edge of anything a person can click or type in. Selected controls take the ink colour.

The focus ring is 2px of the accent, 2px from the element, and comes from the base stylesheet.

States use shape, not extra colour: a filled orange square for information, an ink check for done, an orange outline with "!" for a warning, and a solid ink square with "×" plus an ink border for an error. Use `mcc-mark`, `mcc-notice--done`, `mcc-notice--error`, `mcc-badge--warning` and `mcc-badge--error`. Always pair the mark with words.

## Identity pieces

- **Logo and wordmark.** The logo is `assets/mark.svg`: an orange square (#ff8561) holding a black lowercase "m". A page opens with the logo at 24px next to "Miguel Cordero Collar" in 17px weight 800, as on the website. Do not redraw the logo or change its colours. On a phone the logo stands alone.
- **Orange square.** A 6px orange square marks a kicker, the small uppercase line above a headline. It is also the persistent actor in motion. It is not the logo.
- **Selection.** Fill means "press me". The orange bar means "this one is on": tabs, filters and the current page all use it.
- **Numbered labels.** Number first, then a slash, then the name: "01 / Dot study", "07 / Motion". One format everywhere, in the 11px uppercase label. Do not write "Fig.", and number only things that have a real order.
- **Charts.** One series is the subject and takes the orange. A second is solid ink and a third is dashed grey. Never show a fourth; label lines at their end instead of using a legend.

## Proposed sizes for video and covers

At 1920x1080, start with 80px safe margins, 100 to 160px main headings, 32 to 44px body text, 24 to 28px labels and 36 to 44px captions. Keep structural rules around 2 to 3px. These are adaptations, not copied web pixels. At 1080x1920, recompose the page deliberately and use at least 60px side margins; do not simply crop a landscape frame.

Use a shared left edge for title, image and rows. Permit a large image or diagram to dominate while keeping one main reading target. Use an index like 01 or 02 when there are real chapters or collection entries. Do not invent decorative counts. Keep outer rules dark and internal separators quiet. Square frames and restrained image crops are the default; an illustrated circle is an image device, not a new rounded-card system.

## Dot graphics

Shapes, textures and live pictures are drawn as round dots on a fixed grid, by `../assets/dots.js`. The rules, decided in December 2026:

- The grid never moves. A dot only grows or shrinks where it stands. The light moves or the form turns; nothing flies across the frame.
- One language. Round dots only: no square pixels, no thin outline drawings. The orange square of the logo and kicker is the one square thing.
- Dot pitch is 6px beside text and about 11px for video, covers and thumbnails.
- Orange is a scan. One slice of a form, two dots thick, is orange and travels through the whole form from one end to the other and back. On a still, hold it about a third of the way along. Never fill a whole shape or texture with orange.
- Six solid forms, one per section of the site. A form stands in where a photograph would go and there is none: a cover, a list, an empty page. Use the sphere when in doubt. A form needs about 16 dots across to read, so keep it 64px or larger.

  | Form | Section | What it says |
  | --- | --- | --- |
  | Sphere | Notes | A thought, whole and unfinished |
  | Cube | Projects | Something built |
  | Cone | Trends | A direction |
  | Ring | People | A circle of people |
  | Diamond | Quotes | Something worth keeping |
  | Cylinder | Tools | A part that does a job |

- The ground is the one exception to the fixed grid. It is a sheet of dots laid on a floor and seen in perspective; each dot keeps its place on the floor and rises and falls as waves pass. The default is calm: open spacing, tall slow waves that wander in every direction, a high horizon, ink only. It is meant to stay adjustable (spacing, height, speed, randomness, viewpoint), with three other presets: dense, crests and haze. Use it for a wide background or a video, not beside body text.
- A picture arrives by all its dots swelling in together, in about 0.6s. It does not fade or slide.
- A texture belongs to the empty side of a frame. The default is dots that gather in one corner and leave clean paper under the words; it may breathe slowly behind a title, and should hold still beside text someone is reading.
- Nothing travels. Words fade in where they stand, in reading order; pictures develop from their dots; the orange square arrives last. Interface surfaces that come from somewhere (a side panel, a toast) keep their short functional movement.
- When the orange square moves from one place to another (a chapter marker, a current row), it moves in four visible steps over 240ms, not in a smooth slide.

Photographs keep the fine halftone recipe below when they are baked as images. Use `dots.js` when the picture is live: it reacts to a pointer, sits next to drawn forms, or needs the entrance.

## Halftone treatment

The canonical recipe is bundled in assets/shader-recipe.json. It uses cell 3, contrast 1.75, brightness 0.02, gamma 0.85, nine tonal levels, roughness 0.36, grain 0.06, softness 0.8, ink #090909 and white paper. Normalize square portraits to 640x640 before processing, as the People pipeline does. Record the crop and source with the image. Preserve the same dot pitch across a series.

The browser helper keeps the site's GLSL. The offline helper retains the site's CPU preprocessor. Bake the treatment for motion, then move the whole image gently; recomputing a shifting dot grid every frame can shimmer. Check compression at the final resolution because very small dots can alias. Increase cell size for a lower-resolution export only as a deliberate adaptation, with a new still for review.

When an already-halftoned raster must display smaller than its master, use `../assets/image-rendering.js` to create a separate Gaussian-prefiltered, area-resized display copy. Keep the master unchanged and compare at the intended size: filtering reduces moiré but also softens dot edges, and no resampling can restore detail lost in a small source. For a photograph that is meant to receive the halftone treatment, prefer running `drawHalftoneForDisplay` from the source image at the target backing size; avoid blurring facial detail in the master. Keep text, logos and flat graphics crisp instead of applying photographic filtering. Optional shader supersampling is available for stubborn edge aliasing, but the canonical recipe and its default output stay unchanged.

The dark sample's reverse-print procedural sphere is a proposed texture study, not a new photographic asset or a website screenshot. Its neutral shape demonstrates the shader; other subject matter should come from the actual story.

## Proposed motion grammar

A rule can draw on and become a chart axis. A selected collection row can expand into its detail scene. An image crop frame can become a live speaker window. The chapter index can stay at the same grid point across shots. Carry one of these objects through a transition so the motion has a reason.

Use short drawing or reveal movements, typically 0.35 to 0.8s, followed by a readable hold. Give a closing at least 2 to 3s. Clear an outgoing heading before introducing the next one. Prefer word or line reveals to slow typing; a zero-progress reveal must draw no partial glyphs. For numerical data, animate the actual data or a clearly illustrative sequence, not arbitrary reassuring scores.

A small image push may keep a hold alive. Avoid handheld jitter, scrolling noise textures, particle confetti, lens flares and constant page wipes. Use an accessible still alternative when motion is unnecessary.

## Reference compositions

- Light editorial opener: white paper, large personal collection title, an orange index and the published mountain halftone.
- Dark editorial card: black paper, pale type, a light orange marker and reverse-print shader study. The headline is sample copy, not an attributed quote.
- Trends/data card: clean axes, exact mono number alignment, one orange series and selective focus. Demo data is labelled illustrative; real work needs its dataset and source.
- Reference board: fonts, palette and texture are shown together for direction review.

Choose the composition from the information. Do not force every film to have the same opener or a three-card layout.

## Live motion studies

The showcase's Motion tab opens with the four rules as small live demonstrations: the light moves and the dots stay, orange is a scan, the square moves in steps, and words fade in where they belong. Two editorial moves follow, an entrance and a change of graphic; popovers, panels, undo and hold-to-confirm are demonstrated with their components. Two slow pieces close the tab: the ground and a breathing corner texture.

The Graphics tab holds the pieces themselves: the six forms, the ground with its four versions and every setting open, the six textures, the four marks and a photograph drawn on the grid. The In use tab puts them to work in four live layouts (cover, slide, notebook page, chapter opener) above the exported stills. Each tile copies its markup, and forms and marks also save as SVG.

Everything is drawn by `assets/dots.js`. One button pauses and resumes every graphic on the page. Graphics outside the view stop drawing, and reduced-motion preferences get stills.
