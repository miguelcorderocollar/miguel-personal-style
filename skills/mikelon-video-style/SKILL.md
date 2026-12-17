---
name: mikelon-video-style
description: Mikelon video style. Make promotional and product videos in Miguel Cordero Collar's personal style, using what earlier films taught: purpose-first copy, a fixed set of moves on one grid of dots, beat-locked timing, a small cohesive sound palette and a review loop through live HTML pages. Use with mikelon-design-system for the visual identity and a deterministic browser-render pipeline (such as ai-video-studio) for the build. Use when Miguel asks for a video, promo, explainer, launch film or YouTube piece for his own projects.
---

# Mikelon video style

A working method for Miguel's videos (promos, product films, YouTube pieces) that turns his identity into motion. It holds what Miguel accepted and rejected across several films, so a new film starts closer to what he wants. Pair it with:

- **mikelon-design-system** for type, palette, dots, pixels and component recipes. Read its `SKILL.md` and `references/style-guide.md` first.
- **The kit's film module** (`mikelon-design-system/assets/film.js`) for the picture. Start a project with `node scripts/new-film.mjs <project-dir>`: it writes the starter film, a render page, a review page and a copy of the kit files. Don't write a new dot engine per film.
- **A deterministic render pipeline.** On Miguel's machine that is the `ai-video-studio` skill with `html-video-renderer`: run its `setup.sh <project> --layout-only` after `new-film.mjs`, then `tools/hvr` for stills, renders, mixing and measurements. Don't hand-write a renderer.

Read [references/lessons.md](references/lessons.md) before planning. It lists each lesson with the film it came from. Read [references/moves.md](references/moves.md) before storyboarding and [references/pipeline.md](references/pipeline.md) before building.

## Workflow

1. **Purpose first.** Write one paragraph: what the video is for, who watches, what they should leave with, and the one-sentence message. Write the copy from that purpose, not from the background Miguel shares while explaining. When something he said is backstory (why he cares) rather than message (what the viewer should see), say so and keep it out of the film. It can live in a doc.
2. **Inventory real material.** Search his `~/dev` repos, Omarchy supplement and earlier video projects for real outputs. Simulated, simplified UIs are welcome when labelled. Leave out other brands' UIs (for example a teal product that isn't in his style).
3. **Proposal.** A brief and a storyboard with exact on-screen words, two or three structures with a recommendation, and open questions. Stop for review.
4. **Live HTML review page** (Miguel's preferred checkpoint, rather than static stills alone). The page plays the real film code, with play/pause, a scrubber, scene chips, scene loop, frame stepping, key-frame stills and direction notes. Serve it over HTTP. Keep it working through every revision. For a short, simple film, skip the page and review the rendered MP4; Miguel prefers that when there is little to dispute (Endless AI promo).
5. **Music, then timing.** Once a track is chosen, analyse tempo, drop and sections, then pin the picture to them (see Timing below). Retiming always follows the music, never the other way around.
6. **Sound, sparingly.** See Sound below.
7. **Render, check the encoded file, deliver.** Render the MP4, then verify streams, durations, decoding, loudness and frames pulled from the encoded file. Put review drafts in `review/` and only approved, upload-ready files in `deliver/`, with a README holding the title, description and credits.

Each round of feedback: apply it, record his words and the changes in `docs/decisions.md`, re-verify, and remove superseded drafts.

## Look and motion

Films are built from a fixed set of moves on one grid of dots. Read [references/moves.md](references/moves.md) before storyboarding: it lists every move, when to use it and how often. The code is `mikelon-design-system/assets/film.js`, and every move plays live on `mikelon-design-system/assets/examples/video.html`.

- **One grid that never moves.** 160 × 90 dots at 1080p. Each dot only grows or shrinks where it stands. Nothing flies across the frame.
- **Black by default.** White appears only inside a real screen that has developed, never as a full-screen flash.
- **One thing at a time.** A form that turns or changes carries no orange. Never run two effects on one object.
- **Orange is rare.** The square, a scan now and then, one bar of a chart, the terminal's caret. Never text. Miguel flagged overuse of the orange line in the first proposal.
- **One persistent actor.** The orange square opens the film in the sting, and lands as the wordmark on the end card.
- **Pixel-art pointer** with the magnet effect on a coarse grid. No OS arrows, no orange tip.
- **Orientation:** a numbered chapter label (`02 / TYPE`). Figure labels such as `FIG. 02 / ROTATING CIRCLE` add little.

## Transitions

- **Between two forms: morph or dusk.** Morph changes the object itself while it turns once; dusk puts the light out and brings it up on the next form. Miguel rejected every other way he was shown.
- **Between two scenes that share nothing: one scan**, about once every 20 seconds at most, on a downbeat. Never two in a row.
- **Everything else: swell or clear.** Quiet, in place. Use `clear` when the two pictures would be unreadable mixed (two words).
- **Text follows the order out, change, settle, in.** `lint(film)` reports any line that arrives while the grid is still changing, and any line that leaves before it can be read.

## Text system

| Role | Entrance |
| --- | --- |
| Chapter headline (once per chapter) | Rise out of a mask, 0.6 s |
| Second line / punchline (sparingly) | Word by word, 80 ms apart |
| Subtitle, caption | Fade up 8 px, 0.4 s, after the headline lands |
| Small mono label (chapter, specs, URL) | Decode: noise characters lock left to right. Only these; at headline size, decode looks broken. |

- **Every exit is the same:** a quiet 0.25 s fade with a small drop, with everything in the scene leaving together.
- **Sequence each change:** text leaves → the visual changes → the visual settles → new text arrives. Nothing moves in the reading area while you're meant to read. Anchor entrances to "after this scene settles" and exits to "before the next scene starts", not to absolute times.
- **Compute the settle time from the transition itself** (dissolve + build + stagger), rather than guessing a fixed delay. Then check every headline's time on screen: aim for at least about 1.5 s for a caption and 2.5 s or more for a headline. Captions that sit in their own column, away from the visual, can arrive with their scene.
- **The chapter label has one fixed position** and changes only when the chapter changes. Within a chapter, swap only the caption, in one slot.
- **Layout:** no unexplained empty space. Centre hero objects in their own region rather than pushing them to an edge, and keep reading regions clear of busy dots.
- **Monospace is a feature.** Characters can swap weight or glyph in place without the layout moving. Use that (character mosaics, decode reveals, weight fronts).
- **Avoid:** glow, glass, neon, glitch noise, confetti, subtle 3D tilts, circles in boxes, long theme tours, and an install command on a promo end card.

## Timing

- **Give it room.** A 30 s promo was "too fast, difficult to keep up". 60–75 s with readable holds works. Slow the holds and keep transitions brisk. Don't stretch everything uniformly.
- **Separate story time from film time.** Author the choreography in story time, then map film time to it with sync points pinned to the music's bars and beats. Smooth the speed changes between them, run ambient motion (spins, waves, scrolls) on film time at a constant speed, and keep text reveals and micro-interactions at fixed film-second durations.
- **On the beat:** the title lands on the drop, chapter changes fall on downbeats, clicks and confirmations land on beats, and the final burst hits as the groove ends.

## Sound

- **Small, cohesive palette.** In practice: one click for real clicks, at most two related swells for the one or two biggest moments, and one tuned ding for confirmations and the logo. Earlier versions with 29 different sounds, or the same swoop on every chapter, felt random and repetitive.
- **Chapter changes ride the music's downbeats, not effects.** Sound only marks real on-screen actions.
- **Tune tonal sounds to the song's key**, and soften library sounds (high-pass, low-pass, click-free fades) so they sit inside the music.
- **Keep the music in the background:** set the bed about 3–5 dB under the effects' baseline, check each cue's level against the music in its own band, master to about −18 LUFS, and keep true peak at or below −1.5 dBTP with an oversampled limiter.
- **Never claim a listening check.** Measurements aren't ears. Ask Miguel for timestamps.

## Boundaries

Confirm music licences and credit lines before publishing. Leave other brands' marks out unless the film is about them; his own Omarchy theme assets are fine. Publishing, paid generation and system changes need their own approval.
