# Pipeline notes

Technical patterns that worked for Miguel's films. The reference implementation is `~/dev/video-studio/projects/design-system-promo/` (`src/film.js`, `tools/`).

## Project setup

```bash
node ~/dev/miguel-personal-style/skills/mikelon-video-style/scripts/new-film.mjs projects/<slug>
bash ~/dev/personal-skills/plugins/media-creation/skills/ai-video-studio/scripts/setup.sh projects/<slug> --layout-only
```

Run them in this order: `setup.sh` keeps the `src/index.html` that `new-film.mjs` wrote. The first gives `src/film.js` (the film), `src/index.html` (the render page), `src/review.html` (the review page) and `src/kit/` (the kit's `film.js`, `dots.js` and fonts, copied in because the renderer serves only the project folder). The second gives `tools/hvr`, the folders and the brief and storyboard templates. After a kit change, `new-film.mjs projects/<slug> --update-kit` refreshes `src/kit` and leaves the film alone.

For audio analysis, create the project `.venv` with numpy, scipy, librosa and soundfile (`setup.sh --audio-analysis`), and pin them in `requirements.lock.txt`.

## One film, drawn from its time

- The film is plain data in `src/film.js`: cues for the grid, lines of type, rooms, and `under`/`over` layers. `draw(ctx, film, T)` paints second `T` and depends on nothing else. The render page calls `expose(canvas, film)`, which gives the renderer `window.seek`; the review page plays the same object.
- Checked in December 2026: the starter film (25 s, 1080p60, 1,500 frames) rendered with `tools/hvr render` in 27 s, and a frame drawn twice is identical (`verify-film.mjs` in the kit tests this for every move).
- `window.FILM.scenes` names the scenes with their start and end. The renderer cuts its segments there, so an edit inside one scene re-renders only that scene, and the review page shows them as chips.
- Run `lint(film)` (the review page shows it) before rendering. Fix what it reports rather than working around it.
- Anything the moves do not cover goes in `over(ctx, T)`, drawn from `T` only: no timers, no `performance.now()`, no random numbers without a seed.
- Rebuilt app screens (as in the Norte showcase) can sit in the same page as DOM above the canvas, driven by the same `seek(t)`.
- The earlier reference implementation, `~/dev/video-studio/projects/design-system-promo/src/film.js`, moved dots between shapes. Keep it for its timing, music sync and sound tooling, not for its picture.

## Time

- Author in story time `t`. `SYNC = [[filmSeconds, storySeconds], …]` pins moments to bars and beats. Sample the piecewise rate, blur it (about 0.3 s), integrate and normalise. Expose `story(T)` and its inverse `film(t)`.
- Run ambient motion on an `AT = T * k` clock. Write text reveals, button presses and label swaps in film seconds.
- Write sound cues in story time next to the choreography. A generator converts them to film time and writes `timeline.json`.

## Music analysis

- Find the tempo and the first big downbeat from kick-band onsets (30–150 Hz energy flux), fitting the period and anchor. Cross-check with librosa: a median difference under about 50 ms is fine.
- Find section changes with a coarse RMS curve (intro, groove, breakdown, fade), and the key with chroma correlation, to tune any tonal sound.
- Report how far each scene start sits from the nearest beat after building.

## Sound mix

- The skill's band-solving `mix.py` over-amplified thumps and pops by 20–35 dB against quiet intros. Use explicit levels instead: set each sound's loudest 50 ms to a role level, normalise the music to a LUFS target, and align each sound's peak to its cue time.
- Check each cue against the music in its own band at the same moment. Blends at about −2 to +4 dB, clicks at +4 to +10 dB, confirmations at about +11 dB.
- Master: one gain to −18 LUFS, then a limiter at 4× oversampling (`aresample=192000,alimiter,aresample=48000`) for true peak ≤ −1.5 dBTP.

## Review page

- Serve it over HTTP (`python3 -m http.server`). Browsers block module scripts and fonts from `file://`.
- Python's static server doesn't support HTTP range requests, so an `<audio>` element can't seek and resume restarts from 0. Decode the track with Web Audio and use the audio clock as the master clock while playing.
- Test it headless: page errors, real-time fps, pause/resume continuity and stepping.

## Checks

- Motion: step every frame and measure the mean dot displacement. Flag single-frame jumps and abrupt speed changes.
- Encoded file: both streams have equal duration, it decodes cleanly, integrated loudness and true peak are on target, and frames pulled from the MP4 at key moments look right.
- Render speed: a 73.5 s canvas film at 1080p60 (4,410 frames) renders in about 2.5 minutes.
