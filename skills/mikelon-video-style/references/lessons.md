# Lessons from Miguel's films

Each lesson names the film where it came up. Sources: `~/dev/video-studio/projects/<film>/docs/decisions.md` and review ledgers.

Films so far:

- **Omatinta** (Nov 2026): 36 s app announcement.
- **mpv for Omarchy** (Nov 2026): about 28 s PR showcase.
- **ExtractMD** (Nov 2026): a 45 s overview proposal.
- **Design system promo** (Nov 2026): a 73.5 s promo for this kit.
- **Loadglass** (Dec 2026): a ~75 s product promo in the product's own style.
- **Endless AI promo** (Dec 2026): a ~50 s promo for an AI trivia app, in the product's own style rather than the personal kit.
- **Norte showcase** (Dec 2026): a 44.5 s film of a phone app, to share with friends. Not yet reviewed by Miguel when these notes were added.

## Story and copy

- **Purpose before copy.** Miguel's background (why he loves the digital world, the friction of "atoms") made a first draft open on "Atoms are complicated. Pixels are free." He asked for the copy to be rethought from the video's purpose. The philosophy belongs in a doc; in the film, show the digital feel instead of arguing it. *(design system promo)*
- **A promo is a showcase.** "More of a promotional thing, to show I have a design system and look how cool videos I can make." No install command on the end card. The film itself can be the proof ("Videos. Even this one.", with the video page playing the film). *(design system promo)*
- **Show the range briefly.** A website, a blog, a browser extension, an Omarchy theme and videos. Simulated recreations are fine ("more about the idea"), and you don't need every item. *(design system promo)*
- **Avoid long tours.** Miguel cut a long theme tour and a repeated-theme middle, preferring one short comparison passage and more real settings and actions. *(Omatinta, mpv)*
- **On-screen facts must still be true today, not only sourced.** A real bank question ("Cursor is built as a fork of VS Code") read as "a bit fake" because it had aged. Prefer facts pinned to a date ("in February 2025") for hooks. *(Endless AI)*
- **Readable text never shows an illustrative state.** Random answer highlights on cards whose text could be read made false claims (a lime "Protein folding" for Runway). Keep illustrative states to tiles too small to read, and give readable ones their real data. *(Endless AI)*
- **Show where the viewer stands, not just a number.** For a score, Miguel asked for the percentile, the rank and the climb up the ladder, not a lone rating. *(Endless AI)*
- **End on the real thing:** the real app view and real destinations (GitHub, plugin page) at the close. *(Omatinta)*

## Pacing

- **30 s was too fast to read.** He asked for 60 s, then for slower components. The final cut is 73.5 s, fitted to the song. *(design system promo)*
- **"Small pieces. Clear signals."** A UI sequence (loader → progress → Ready → toast) needs about 5–7 s to register for someone new. *(design system promo)*
- **Uneven time stretches stutter.** Stretching time unevenly made continuous motion speed up and slow down: a visible stutter. Smooth the time warp and run ambient motion on a constant clock. *(design system promo)*

## Motion

- **Morphs, not cuts.** "Things transforming to other things, with a lot of nice taste." One dot field morphing through the kit's studies was the core idea he liked. *(design system promo)*
- **Favourite moments:** the magnetic grid (a cursor parting the dots), the grid flowing into the wave, the final burst of pixels re-forming the sphere, the site being built, the extension, and the video page playing itself. *(design system promo)*
- **Start rotations from zero.** A swirl that rotated the whole field from its first frame read as a diagonal cut. *(design system promo)*
- **Wrap-arounds teleport mid-transition.** A scrolling terrain that wrapped dots from front to back made them teleport during a transition. Use bounded travel. *(design system promo)*
- **Don't start a scene mid-transition.** Starting a scene before the previous transition finished snapped dots into place. Add a guard. *(design system promo)*
- **Sync related elements to one clock.** Weight changes must update the letters, the highlighted number and the marker on the same frame. *(design system promo)*
- **White mode:** full screen was a "flashbang", and a right-side panel with a halftone circle was "not cool". What worked is the real "Light view" toggle flipping a card through a pixel dither. *(design system promo)*
- **Figure labels add little;** a chapter tracker helps. *(design system promo)*
- **Type:** an "Aa" stepping through weights, with a specimen, was "a bit boring". What worked is the pixel Aa becoming a mosaic of characters that decode, with weight fronts sweeping across. *(design system promo)*
- **Cursor:** a custom pixel-art cursor that fits the theme beats an OS arrow. *(design system promo)*
- **Text reveals:** every line appearing the same way was boring, but he also doesn't want "10,000 different ways". Three styles, assigned by role. *(design system promo)*
- **Wipes** use the PR's 12° slant, revealing one whole theme at a time. The mask edge and the orange line share exact coordinates. *(mpv, Omatinta)*
- **Flat beats tilted.** Subtle 3D tilt was rejected in favour of a flat, full-frame transformation. A framed window helps viewers tell the demonstrated player from the video itself. *(mpv)*
- **Camera before content.** The camera arrives before controls appear, and the header arrives with the pullback. *(mpv)*
- **Choose transitions in a lab.** When a transition is disputed, an HTML lab with about five replayable options lets him choose. He picked "Clean dissolve". *(Omatinta)*

## Generic lessons (apply to any video)

- **Every on-screen object must be readable or clearly decorative.** Small file cards with tiny labels and a web of lines between logos read as noise ("you cannot even read them… the lines look horrible"). Show a problem as a few large, readable rows instead. *(Loadglass)*
- **A metaphor must match what the product really does.** An app seen "through" a porthole logo, and a fill rising and falling, made no sense to the viewer. Prefer the product's real moments (a first-run scan, a confirm sheet) over invented visual metaphors. *(Loadglass)*
- **Logos stay flat, small and boxed.** A 3D or full-screen logo looked worse than the 2D mark at a modest size inside an app-icon tile with padding around it. Use 3D as an accent on top of a 2D film, not as the main language. *(Loadglass)*
- **Sketch cheaply before building a hero effect.** When a key scene would take real effort, show a low-res sketch or a still sheet of every scene first. Miguel rejected the first concept at that stage, before any polish was spent. *(Loadglass)*
- **"One continuous system" is a style, not a law.** Forcing every scene change through flying particles produced "a cloud of pixels everywhere", which felt like too much and made no sense. Keep travelling morphs for the few transformations that are real; make the rest quiet in-place fades and builds. *(design system promo)*
- **Judge each transition by one question:** is the destination made of the source? If not, don't animate a journey between them. *(design system promo)*
- **"Fancy everywhere" reads as noise.** A simple fade-out/fade-in is a legitimate choice, and it makes the few big moves land harder. *(design system promo)*
- **Text: one entrance per role, one exit for everything.** The same rise in and rise out at the same spot about 15 times read like a slot machine. Scrambled "decode" text looks broken at headline size. *(design system promo)*
- **Never animate text and visuals at the same moment.** Out, change, settle, in. Overlapping them leaves nothing readable. *(design system promo)*
- **Persistent labels shouldn't re-animate.** A chapter label redrawn on every sub-scene draws attention for no reason. *(design system promo)*
- **Prototype motion with live options.** For contested scenes, a page with three live, looping options each was faster and more decisive than describing them in words or re-rendering. Miguel picks, sometimes with notes, and the picks become the defaults. *(design system promo)*
- **Show the text plan as live side-by-side demos** ("now" vs "proposed") before implementing a system-wide change. It makes an abstract rule concrete. *(design system promo)*
- **Perspective scenes have a camera.** Elements must not travel into the lens; a wave that reaches the camera collapses the near rows into a band. *(design system promo)*
- **A uniform shape reads as a stripe, not a thing.** Vary it along its length, as with the crest line of a wave, so it reads as an object. *(design system promo)*

- **Paths should be straight unless the curve means something.** A decorative swirl into a shape reads as "a weird curve". *(design system promo)*
- **Don't put numbers on screen that the viewer has no reason to care about.** For example, the number of dots in a form. True isn't enough; it has to matter to the viewer. *(design system promo)*
- **Don't leave a reading area empty while waiting for text.** Let the scene's texture fill it, then dim it to low opacity when the text arrives. *(design system promo)*
- **Cut intermediate "in-between" states that look flat.** Go directly to the hero version of a scene, and give it life: camera drift, bob, a slight roll, and moving forms. *(design system promo)*
- **Small counter-motion adds life.** For example, an accent that slowly turns against an object's rotation. *(design system promo)*
- **When a scene-wide element (like a chapter label) lives inside one scene's drawing function, it disappears when that scene's drawing stops.** Draw chapter-wide elements at chapter level. *(design system promo)*

- **A plain look is room for bolder motion.** Miguel liked minimal keyframes but asked for "something dynamic, where we see many questions": simplicity in the visuals is what lets one large move (one card pulling back into a wall of every item) read clearly. *(Endless AI)*
- **A field that means "endless" must overfill the frame.** The wall of every question stopped short on the left, leaving a black area beside the caption. Let it run past every edge and dim it under the text with a see-through gradient instead of leaving the reading area empty. *(Endless AI)*
- **Markers sit in front of the data they mark.** A highlight line drawn behind histogram bars peeked through the gaps between them. *(Endless AI)*
- **Device mockups: flat and simple.** A phone outline with a notch looked "a bit fake"; a plain rounded frame with a status bar and side buttons keeps the simplicity without the fake detail. *(Endless AI)*
- **Never draw review aids into the picture.** A timecode in the film's footer looked like part of the player during review and nearly shipped in the final. Put timecodes, frame counters and debug labels in the review page around the canvas, not in the frame. *(design system promo)*
- **A title can't rely on the creator's name for a new audience.** Lead with the idea or the payoff; the name goes in the thumbnail mark and the description. *(design system promo)*

## Layout and backgrounds

- **No unexplained empty space.** Hero objects hugging the right edge ("Aa too far to the right for no reason") read as mistakes. Centre them in their region and give empty quadrants a purpose. *(design system promo)*
- **Dots must survive compression.** Small dark dots go black after X/YouTube compression. Use larger dots (≥ 6 px at 1080p) and check an encoded sample. *(Omatinta)*
- **Keep fields away from text.** A wave behind text was too visible. Keep background fields out of reading regions, but don't reserve a permanently empty band. *(Omatinta)*
- **Backgrounds stay near black,** with subtle motion from the kit's studies (Drifting terrain was chosen, with broad waves across at least half the frame). Brighter graph or paper patterns were rejected. *(mpv)*

## Sound

- **Too many different sounds felt random.** 29 sounds and 40 cues "sounds like random… not tasteful". Example complaints: an unexplained sound at 3 s and multiple clicks around 9 s. *(design system promo)*
- **The same swoop on every chapter felt repetitive.** Let the music's downbeats carry chapter changes. *(design system promo)*
- **"Music should be low volume in background"** while effects add depth. *(design system promo)*
- **Under a narrator, start the music about 25 dB below the voice.** At 13 dB below, Miguel asked for it "much lower". Bake the level into the file: iPhones ignore a page's volume setting. *(Chile, dos películas)*
- **Sound on meaningful actions only:** selection, expansion, result, comparison, save. The opening whoosh peak aligns with the main movement, not the first easing frame. *(Omatinta)*
- **Check for vocals and speech.** Miguel supplied songs with vocals starting at about 29–37 s, so trim before them and verify where they start. Wrong song links happen, so confirm the exact track. *(mpv, Omatinta)*
- **Credit the music,** either as a small credit at the opening or in the description. *(Omatinta)*

## Process

- **Use the setup script.** Start each project with the video skill's `setup.sh` instead of writing tools. *(design system promo)*
- **Skip the review page for simple films.** For the ~50 s Endless AI promo Miguel said "I don't need the reviewer, the video is simple enough": the rendered MP4 was enough. Build the page for films with many contested scenes or sound timing to discuss. *(Endless AI)*
- **Cycles shown on screen must complete.** A highlight walking through 14 categories was cut off by the caption exit; time any sequence so it finishes before its scene leaves. *(Endless AI)*
- **Text over a busy field needs a nearly opaque base.** A ~85% gradient still made the caption hard to read over the lit wall; ~95% under the text fixed it. *(Endless AI)*
- **The HTML review page is the main checkpoint.** Keep its sound in sync, and make pause and resume continue from the same spot. *(design system promo, mpv)*
- **Record his exact words** in `docs/decisions.md` each round, and supersede rather than delete earlier directions. *(all)*
- **Clean up.** Delete superseded drafts and scratch renders once the replacement is verified. Keep only the active review media and compact verification reports. *(all)*

## From the Norte showcase (Dec 2026)

- **A phone app still gets a 16:9 film.** A vertical cut was planned for sharing to phones; Miguel asked for "normal 16:9 video but with phone mock up and cool animations". Default to 16:9 with the phone in a flat frame, and offer vertical as an extra. *(Norte)*
- **Rebuild the UI in HTML; don't frame screenshots.** His words: "the best is to recreate the UI in HTML and make it do cool stuff, with mock data and if needed, a bit simplified UI". Run the real app locally with demo data, capture each state at phone size as the reference, then rebuild the screens from the app's own tokens and font so rows, cards and toasts can move. *(Norte)*
- **A zoomed phone may leave the frame.** At 1.3 to 1.5× the phone runs past the top and bottom, and its text reaches about 24 px, which reads at 1080p. Show the whole phone only when the scene is about the phone itself. *(Norte, my choice, not yet reviewed)*
- **A child set to `visibility: visible` shows through a hidden parent.** An end-card line appeared in early scenes whenever a late frame had been drawn first. Hide such children explicitly outside their scene, and check a contact sheet of the encoded file, not only stills in story order. *(Norte, tooling)*
- **After fixing stale state, render with a clean cache.** `hvr` reused every segment (the frame keys skip hidden subtrees), so the bad frames survived the fix. Delete `src/.hvr-cache` or pass `--cache <new dir>`. *(Norte, tooling)*
- **Cue names must not end in `-1`.** `hvr mix` reads `stop-1` as the label `stop` minus one second. Use `stop-a`. *(Norte, tooling)*
- **`hvr measure` flags reading holds on a UI film.** A dark frame with one still phone falls under its motion threshold even with blinking status and progress bars. A slow push-in on the phone and a small float on panels removed the long holds; the rest are reading time. *(Norte, tooling)*
- **The setup script moved.** It is now `~/dev/personal-skills/plugins/media-creation/skills/ai-video-studio/scripts/setup.sh`; the path in the video studio's AGENTS.md and in `pipeline.md` is the old one. Pass `--fonts-dir`, or the fonts folder stays empty. *(Norte, tooling)*

## The video system (Dec 2026)

Two review rounds on a live proposal page turned the films into a fixed set of moves in the kit (`film.js`). What was decided is in [moves.md](moves.md); these are the lessons behind it.

- **Present like an agency, on a page that plays.** Miguel asked for a proposal "as if you were an agency". A page with a sample film, each move playing on its own, and a rule and a budget beside it got a clear answer on every item in one pass. He answers by voice, move by move; the buttons on the page went unused.
- **Random order looks cheap.** Changing one form into another by letting dots change at random: "a bit too simple… it seems quite cheap". What he chose instead both have a physical reason: the object really changes shape (morph), or the light goes out (dusk).
- **One effect per object.** The orange slice crossing a form while the form also turns: "combining two things is a bit too much". The line is for things that hold still, or for a highlight.
- **The orange line was overused.** On forms, on the ground, as the cut: "you are overusing it in general". On the ground he wants it only "if it's representing something"; a few random orange dots "could be sometimes interesting".
- **No double anything.** Two scans in the sting "makes no sense. One scan is more than enough." Screens developing one after another: "too much, we don't want to overdo it".
- **A fine grid shimmers when the page is zoomed.** For the pointer scene he asked for "bigger dots and fewer dots". The magnet now uses a 24 px grid.
- **The pointer is still open.** He disliked the orange tip and the angle of the first arrow's tail, then all four of the second set. He liked a square, "maybe white". A redrawn classic arrow, a block arrow and a white square are on the video page for him to choose.
- **Align the mark to the letters.** In the first sting "the square and the letters are not aligned correctly". The square stands on the baseline and is as tall as the lower-case letters.
- **The clearing animates both ways.** The black rectangle appears, then the text; on the way out the text leaves, then the rectangle closes. Its edge wants "a tiny bit more fading".
- **Abstract dot textures are worth keeping.** The cloud behind the terminal: "that's the kind of thing I like… that should be saved somewhere to be able to create some wallpapers". Hence `examples/wallpaper.html`.
- **A wall of characters must be calm.** The first was "too random, maybe changing too much", and its line needed the standard clearing.
- **Words in dots, develop, compare, count, chart, terminal and the ground were liked as first shown.** Start from them.

## From the design system promo, second cut (Dec 2026)

The remake went through five rounds as a playable animatic (one page, the whole film with its music). What Miguel said:

- **The approved moves in a row are not a film.** The first storyboard used only the catalogue: "too close to the guidelines… the guidelines are just examples to get excited… I know you can do much more cool shit." What worked was one idea carried through: a single orange pixel as the character of the film.
- **Surprise stays tasteful.** A deliberately ugly, many-coloured opening to set up a cut to black: "it looks horrible". Off-brand is not acceptable even as contrast. The replacement was static in dots, in ink.
- **Too fast is the usual fault.** Three typed questions and static rushing in within five seconds: "too fast… we should always make sure that we are not speeding up unnecessarily". Fixed by cutting a question, not by typing faster.
- **How the pixel moves took the most rounds.** Stepping along the grid like a caret: "very very straight, no curve". Eased on an arc but quick: "jumping too fast… too automatic, not in a natural way". See the rule in `moves.md`.
- **No edge around the orange.** A black margin drawn round the pixel to keep it clear of dots read as "some black border". Leave the cells under it empty instead.
- **Music bars with something hopping on them:** "too much movement, you cannot even focus on what is happening". He kept the idea of calm, slow cloud: "the blobs are nice", without a circular edge and without a pulse.
- **Game of Life fits the theme** ("it's about the theme of constraint"), but the first, simple pattern was "a bit boring". An eight-way mirrored seed that keeps changing was the direction.
- **Words go beside a graphic, not on it.** A black box behind words over dots "is blocking the content behind". Headlines over a screenshot that has its own text: "confusing".
- **Real screens: in a container, or drawn.** Full-frame screenshots were "repetitive"; his Omarchy desktop "people don't get it". Small drawings of website, terminal, slides, extension and video inside one container, with the pixel as the orange in each: "makes sense… I like what you did".
- **Only copy that earns its place.** Boxes around each letter and "every character the same width": "weird artifact… we don't want unnecessary copy". But naming the typeface under the type scene was wanted.
- **"Orange" may be set in orange.** His suggestion for the line "Orange, simply." It is the one exception to orange never being text.
- **A weak closing line is worse than none.** "Decide once. Ship every time." as the last words: "a shitty line. Either we come up with a better line or we just put the name."
- **Check the margins of every frame.** He noticed a caret too close to the edge of the frame: "layout should always be reviewed".
- **Serve review pages without caching.** After an update the browser kept an old script beside the new page and Play did nothing. Use a server that sends `Cache-Control: no-store`.
- **A thumbnail is the line and one picture, with one orange thing in it.** The first drafts kept a header (logo, address, rule) and showed orange three times under a line that said "one": rejected as bad layout. Drop the header and let the line's full stop or the picture carry the only orange.
