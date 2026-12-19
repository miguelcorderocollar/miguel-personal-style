# The moves

Miguel's films are built from a small set of moves on one fixed grid of dots. The code is in the kit: `mikelon-design-system/assets/film.js`. Every move plays live, with a snippet to copy, on `mikelon-design-system/assets/examples/video.html` (scenes in `examples/video-scenes.js`). This page says when to use each one.

Miguel approved this set in December 2026, after two review rounds. The rounds and his words are in [lessons.md](lessons.md#the-video-system-dec-2026).

## The idea

The whole screen is one grid: 160 × 90 dots at 1080p, 12 px apart. Each dot only grows or shrinks where it stands. A sphere becomes a cube because the dots change size; no dot travels. This is the rule the kit's graphics already follow, and it is what removes the "cloud of pixels everywhere" of the first promo.

Two things are allowed to break the rule, and only these: the ground (it has perspective) and the magnet (the pointer pushes dots aside).

## House rules

- **One thing at a time.** A form that turns or changes carries no orange. The orange slice only crosses a form that holds still. Never run two effects on one object.
- **Orange is rare.** The square, a scan now and then, one bar of a chart, the caret of a terminal. Never text. If the orange line is on screen, nothing else is orange. Miguel: "you are overusing it in general."
- **Out, change, settle, in.** Text leaves, the grid changes, the grid settles, new text arrives. Text never moves while the grid is changing.
- **There is always time to read.** A headline needs about 2.5 s or more on screen, a caption 1.5 s or more. `lint(film)` checks every line.
- **Never speed up to fit.** If the words, the reading time and the move do not fit the bar, cut a word or a line; do not make it faster. Nothing rushes in at the end of a scene to make a cut. Miguel: "that happens a lot with AI videos, people don't have enough time to read the text and the timing is not right."
- **The moves are examples, not the film.** A film strung together from this list is "too close to the guidelines… surprise me". Invent set pieces for each film, inside the identity: black, ink, one orange, calm enough to follow.
- **A thing that travels moves like a thing.** It waits until the words it belongs to have been read. The trip lasts as long as its distance asks (about 0.6 s for a short hop, up to 1.5 s across the frame). It starts and stops gently, on a shallow arc. A straight, fast, constant-speed jump reads as "automatic, not natural".
- **A set piece happens once.** A pulse through the dots was welcome the first time and "too much" by the third. The same goes for anything striking: do not bring it back at the end.
- **Text sits in a room.** A square clearing opens first, then the line arrives; the line leaves, then the clearing closes. Never text straight on dots, and never a gradient under it.
- **Black always.** White only shows inside a real screen that has developed.
- **Do not overdo a move.** One develop at a time, never a row of screens one after another. One scan, never two in a row.

Run `lint(film)` before every render. An empty list means the film follows the rules that can be checked by code.

## Choosing a move

| Moment | Move | How often |
| --- | --- | --- |
| The film starts | **Sting**: the square appears, one scan crosses, the name is there in real type | Once |
| One form becomes another, a big moment | **Morph**: the object itself changes shape while it turns once | A few per film, on a beat |
| One form becomes another, quietly | **Dusk**: the light goes out on one form and comes up on the next | As often as morph, not next to it |
| Point at a form while a line explains it | **Highlight**: the orange slice crosses a form that holds still | Rare |
| A new chapter that is not made of the last one | **Scan**: one orange line crosses the frame | About one every 20 s at most |
| A texture, a word or a picture gives way to another | **Swell** (each dot changes size) or **Clear** (old shrinks away, then new grows) | Freely; they are quiet |
| The one word a chapter is about | **Words in dots**: up to seven letters, set in the grid | One per chapter |
| Any line of real type over a texture | **Make room**: the square clearing | Always |
| Real work: a site, an app, a theme, a photo | **Develop**: dots first, then the real pixels behind an orange line | Each screen once, one at a time |
| Before and after, dark and light | **Compare**: one orange line between two real screens | One per film |
| A real action on screen | **Magnet**: the pointer pushes the dots aside, a click sends one ring | One ring per click |
| The one number a film is proud of | **Count**: the number in dots, counting up | One or two |
| Where something stands | **Chart**: bars of dots, one orange | One chart |
| A command | **Terminal**: typed over a slow cloud of dots, orange square as caret | Three to five lines |
| A statement or a quote | **Wall**: quiet characters, the line in a clearing | Once |
| The opening, the end card, a quiet line | **Ground**: waves in perspective, ink only | Twice at most |

## Notes on each

- **Sting.** One scan only. The name appears as real type behind the line, not as dots first: Miguel called the double scan "makes no sense". The square is as tall as the lower-case letters and stands on the baseline; `wordmark()` does this.
- **Morph and dusk** are the only ways between two forms. Miguel rejected dots changing at random ("quite cheap"), closing to a dot, the slice doing the change, and a ripple.
- **Scan.** "Not a bad way to transition, especially when it's not used a lot."
- **Words in dots.** A favourite. Between two words use `clear`, so the letters never mix.
- **Make room.** The clearing is square with a short soft edge. `room(lines)` works out the rectangle and the times from the lines themselves.
- **Develop.** Miguel is "really into" pictures redrawn in dots. Line the rectangle up with the grid (multiples of 12).
- **Magnet.** A favourite from the first promo. Use `cell: 24`: fewer, bigger dots, which also stops the shimmer a fine grid makes when the page is zoomed. Three settings on the video page (soft, strong, wake) and three pointers (arrow, block arrow, white square): **his choice between these is still open**. He rejected the orange-tipped pointer, a cross, an orange square, and the "glow" and "part" effects.
- **Terminal.** A favourite, "especially with that effect behind": the cloud texture, moving slowly (`speed: 2.5`). Real commands and real output only. The same cloud makes wallpapers: `assets/examples/wallpaper.html`.
- **Wall.** Most characters never change; one in six does, every 8 to 20 seconds. The first version was "too random, changing too much". The line sits in the standard clearing.
- **Ground.** One of the things he loves most. Ink only by default. The orange row only "if it's representing something". `accent: 'dots'` lets a few dots turn orange now and then, which he suggested and has not yet seen.
- **Count and chart.** Only numbers the viewer has a reason to care about, with the unit beside them. The orange bar is the point of the chart.

## Kinds of film

Recipes, not templates to fill in. Start from the purpose, then pick.

| Film | Length | Recipe |
| --- | --- | --- |
| Project promo | 60 to 75 s | Sting → word → develop → magnet actions → scan → count or chart → ground end card |
| Release note | 20 to 30 s | Sting → word (the version) → compare → terminal → ground |
| Explainer | 90 to 120 s | Sting → wall → scan → forms with type → scan → develop and magnet → chart → ground |
| Intro and outro | 5 s and 8 s | Sting, then the recording, then ground with links |
| Short, vertical | 15 s | Word → develop → morph → wordmark. Set `width: 1080, height: 1920`; the grid becomes 90 × 160 |

## A film in code

```js
import {empty, word, texture, ground, headline, caption, room, wordmark, wordmarkWidth, lint} from './kit/film.js';

const line = {t: 1.1, to: empty(), dur: 0.9, how: 'scan'};
const said = [headline('Say one thing here.', 132, 506, 11.0, 15.4), caption('One line under it.', 132, 556, 11.9, 15.4)];
const film = {
  dur: 25,
  cues: [{t: 0, to: empty()}, line, {t: 5.6, to: word('hello'), dur: 1, how: 'swell'},
         {t: 9.4, to: texture('tide', {gain: 0.75}), dur: 1, how: 'clear'}, {t: 16.2, to: empty(), dur: 1, how: 'clear'}],
  room: [room(said)], text: said,
  under: ground({horizon: 0.5, in: 17.2, out: 24.2}),
  over: (ctx, T) => wordmark(ctx, T, film, {text: 'mikelon', x: (1920 - wordmarkWidth('mikelon')) / 2, y: 622, pop: 0.3, cue: line, out: 5})
};
console.log(lint(film)); // []
```

Positions are in pixels on a 1920 × 1080 frame. Type sizes: headline 68, caption 28, label 24. A character is 0.6 of its size wide, so a 68 px headline fits about 40 characters across the frame; keep headlines under 22 so they sit beside a form.
