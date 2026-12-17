// The film. Change the words, the screens and the times; keep the moves.
// Every helper comes from the kit's film module (kit/film.js); what each move is for is in the
// mikelon-video-style skill, references/moves.md.
import {empty, word, texture, ground, headline, caption, label, room, wordmark, wordmarkWidth} from './kit/film.js';

const NAME = 'mikelon';

/** Scene starts and ends, in seconds. The renderer cuts its segments here, and the review page shows them as chips. */
export const FILM = {fps: 60, duration: 25, scenes: {sting: [0, 5.4], word: [5.4, 9.4], statement: [9.4, 16.2], end: [16.2, 25]}};

/** Load pictures here and return the film. `await image('resources/images/shot.png')` gives one to picture() and develop(). */
export async function film() {
  // Sting: the square, one scan, the name.
  const line = {t: 1.1, to: empty(), dur: 0.9, how: 'scan'};
  const big = 300, left = (1920 - wordmarkWidth(NAME, big)) / 2;

  // Statement: one headline in a square clearing over the tide.
  const said = [headline('Say one thing here.', 132, 506, 11.0, 15.4), caption('One line under it, if it needs one.', 132, 556, 11.9, 15.4)];

  // End card: the ground, the wordmark and where to go.
  const small = 150, centre = (1920 - wordmarkWidth(NAME, small)) / 2;

  const f = {
    dur: FILM.duration,
    cues: [
      {t: 0, to: empty()},
      line,
      {t: 5.6, to: word('hello'), dur: 1.0, how: 'swell'},
      {t: 9.4, to: texture('tide', {gain: 0.75}), dur: 1.0, how: 'clear'},
      {t: 16.2, to: empty(), dur: 1.0, how: 'clear'}
    ],
    room: [room(said)],
    text: [
      label('01 / THE WORD', 120, 960, 6.8, 9.2),
      ...said,
      caption('One system for everything I make.', 960, 400, 19.6, 24.2, {align: 'center', size: 30})
    ],
    under: ground({horizon: 0.5, in: 17.2, out: 24.2}),
    over(ctx, T) {
      wordmark(ctx, T, f, {text: NAME, x: left, y: 622, size: big, pop: 0.3, cue: line, out: 5.0});
      wordmark(ctx, T, f, {text: NAME, x: centre, y: 320, size: small, pop: 18.0, out: 24.4});
    }
  };
  return f;
}

export const image = async src => { const img = new Image(); img.src = src; await img.decode(); return img; };
