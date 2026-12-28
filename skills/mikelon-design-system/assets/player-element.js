// <mcc-player>: a simple music player. Play, title, time, and the loudness of the track in dots as the seek bar.
//
//   <script type="module" src="player-element.js"></script>
//   <mcc-player src="song.mp3" name="Song" by="Artist" duration="184" levels="0.1 0.4 0.9 …"></mcc-player>
//
// `levels` is the loudness of the track from 0 to 1, evenly spaced; about 120 values are plenty.
// Without `src` the player shows its dots with the controls off.
//
// Two optional extras go in a JSON script inside the element, or in the `lanes` and `notes` properties:
//
//   <mcc-player …><script type="application/json">
//     {"lanes": [{"name": "First song", "levels": [0.2, 0.6, 0, 0]}, …], "notes": [[0, "It begins."], [42, "The drums arrive."]]}
//   </script></mcc-player>
//
// `lanes` are the songs or parts inside the track, each measured over the whole track. They add a button that shows
// one row per song; `lanes-only` always shows the rows. `notes` add one line that says what is happening now.
//
// The markup is written into the element, so components.css (.mcc-player) styles it and your own CSS can adjust it.
// One player sounds at a time. Other audio on the page can join in with the `mcc-audio-start` event on document:
// its `detail` is the element that started.

const CELL = 6;
const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const escape = text => String(text).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

/** Averages a list of levels into `count` evenly spaced ones. */
function resample(levels, count) {
  return Array.from({length: count}, (_, i) => {
    const from = i * levels.length / count, to = (i + 1) * levels.length / count;
    let sum = 0;
    for (let k = Math.floor(from); k < to; k++) sum += (levels[k] || 0) * (Math.min(k + 1, to) - Math.max(k, from));
    return sum / (to - from);
  });
}

/** Rows of round dots, lit outward from the middle by each level. A zero-length line with round caps is a dot. */
function dots(levels, rows) {
  const middle = (rows - 1) / 2, sizes = new Map();
  levels.forEach((level, i) => {
    if (level <= .02) return;
    for (let row = 0; row < rows; row++) {
      const reach = (level ** .8 - Math.abs(row - middle) / (middle + .5)) * (middle + .5);
      const size = Math.round(Math.max(row === middle ? .4 : 0, Math.min(1, reach)) * CELL * 1.72) / 2;
      if (size >= 1) sizes.set(size, `${sizes.get(size) || ''}M${(i + .5) * CELL} ${(row + .5) * CELL}h.01`);
    }
  });
  const paths = [...sizes].map(([size, d]) => `<path d="${d}" stroke-width="${size}"/>`).join('');
  const svg = name => `<svg class="${name}" viewBox="0 0 ${levels.length * CELL} ${rows * CELL}" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">${paths}</svg>`;
  return svg('mcc-player-dots') + svg('mcc-player-dots mcc-player-played');
}

export class MccPlayer extends HTMLElement {
  static observedAttributes = ['src', 'name', 'by', 'duration', 'levels', 'lanes-only', 'lanes-label', 'note'];
  #audio = null; #lanes = []; #notes = []; #open = false; #built = false; #queued = false;
  #frame = 0; #columns = 0; #resize = null;
  #otherStarted = event => { if (event.detail !== this) this.pause(); };

  connectedCallback() {
    const data = this.querySelector(':scope > script[type="application/json"]');
    if (data) {
      const {lanes, notes} = JSON.parse(data.textContent);
      if (lanes) this.#lanes = lanes;
      if (notes) this.#notes = notes;
    }
    document.addEventListener('mcc-audio-start', this.#otherStarted);
    this.#resize = new ResizeObserver(() => this.#draw());
    this.#build();
  }

  disconnectedCallback() {
    this.pause();
    document.removeEventListener('mcc-audio-start', this.#otherStarted);
    this.#resize.disconnect();
    this.#built = false;
  }

  attributeChangedCallback(name, before, after) {
    if (before === after || !this.#built) return;
    if (name === 'src') { this.pause(); this.#audio = null; }
    this.#rebuild();
  }

  /** The songs or parts inside the track: [{name, levels}]. */
  get lanes() { return this.#lanes; }
  set lanes(value) { this.#lanes = value || []; this.#rebuild(); }
  /** What is happening, as [second, text] pairs in order. */
  get notes() { return this.#notes; }
  set notes(value) { this.#notes = value || []; this.#rebuild(); }

  /** The <audio> behind the player, or null without a `src`. */
  get audio() { return this.#audio; }
  get playing() { return !!this.#audio && !this.#audio.paused; }
  get duration() { return Number(this.getAttribute('duration')) || this.#audio?.duration || 0; }
  get currentTime() { return this.#audio?.currentTime || 0; }
  set currentTime(seconds) { if (this.#audio) { this.#audio.currentTime = seconds; this.#paint(); } }

  async play() {
    try { await this.#audio?.play(); } catch (error) { if (error.name !== 'AbortError') console.error(error); }
  }
  pause() { this.#audio?.pause(); }

  // Several changes made together build once.
  #rebuild() {
    if (!this.#built || this.#queued) return;
    this.#queued = true;
    queueMicrotask(() => { this.#queued = false; if (this.isConnected) this.#build(); });
  }

  #build() {
    const name = this.getAttribute('name') || 'Audio', by = this.getAttribute('by'), src = this.getAttribute('src');
    const only = this.hasAttribute('lanes-only'), note = this.getAttribute('note') || '';
    if (src && !this.#audio) this.#load(src);
    const off = src ? '' : ' disabled';
    this.innerHTML = `<div class="mcc-player-box" role="group" aria-label="Player: ${escape(name)}">
      <button type="button" class="mcc-player-play" aria-label="Play ${escape(name)}"${off}><span aria-hidden="true"></span></button>
      <p class="mcc-player-title"><strong>${escape(name)}</strong>${by ? `<span>${escape(by)}</span>` : ''}</p>
      <div class="mcc-player-side">${this.#lanes.length && !only ? `<button type="button" class="mcc-filter mcc-player-toggle" aria-pressed="${this.#open}">${escape(this.getAttribute('lanes-label') || 'Songs')}</button>` : ''}<p class="mcc-player-time"></p></div>
      <div class="mcc-player-track"><div class="mcc-player-rows"></div><input type="range" min="0" step="1" value="0" aria-label="Position"${off}></div>
    </div>${note || this.#notes.length ? `<p class="mcc-player-note">${escape(note)}</p>` : ''}`;
    this.querySelector('.mcc-player-play').addEventListener('click', () => this.playing ? this.pause() : this.play());
    this.querySelector('.mcc-player-toggle')?.addEventListener('click', event => {
      this.#open = !this.#open;
      event.currentTarget.setAttribute('aria-pressed', String(this.#open));
      this.#draw(true);
    });
    this.querySelector('input').addEventListener('input', event => { this.currentTime = Number(event.currentTarget.value); });
    this.#built = true;
    this.#resize.disconnect();
    this.#resize.observe(this.querySelector('.mcc-player-track'));
    this.#draw(true);
    this.#state();
  }

  #load(src) {
    const audio = this.#audio = new Audio();
    // The length is only fetched when the markup does not give it.
    audio.preload = this.hasAttribute('duration') ? 'none' : 'metadata';
    audio.src = src;
    const current = fn => () => { if (audio === this.#audio) fn(); };
    audio.addEventListener('play', current(() => { document.dispatchEvent(new CustomEvent('mcc-audio-start', {detail: this})); this.#state(); }));
    audio.addEventListener('pause', current(() => this.#state()));
    audio.addEventListener('seeked', current(() => this.#paint()));
    audio.addEventListener('loadedmetadata', current(() => this.#paint()));
    audio.addEventListener('ended', current(() => { audio.currentTime = 0; }));
    audio.addEventListener('error', current(() => {
      this.querySelectorAll('.mcc-player-play, input').forEach(control => { control.disabled = true; });
      const note = this.querySelector('.mcc-player-note');
      if (note) note.textContent = 'The audio could not be loaded.';
    }));
  }

  // The grid never stretches: a wider player has more dots, not bigger ones.
  #draw(force = false) {
    const columns = Math.floor(this.querySelector('.mcc-player-track').clientWidth / CELL);
    if (columns < 1 || (columns === this.#columns && !force)) return;
    this.#columns = columns;
    const rows = this.#lanes.length && (this.#open || this.hasAttribute('lanes-only'));
    const levels = (this.getAttribute('levels') || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
    this.querySelector('.mcc-player-rows').innerHTML = rows
      ? this.#lanes.map(lane => {
        const start = Math.max(0, lane.levels.findIndex(level => level > .02)) / lane.levels.length;
        return `<div class="mcc-player-lane"><span style="margin-left:${(start * 100).toFixed(1)}%">${escape(lane.name)}</span><div>${dots(resample(lane.levels, columns), 5)}</div></div>`;
      }).join('')
      : `<div>${dots(resample(levels.length ? levels : [.12], columns), 7)}</div>`;
  }

  #state() {
    const button = this.querySelector('.mcc-player-play');
    if (!button) return;
    this.toggleAttribute('data-playing', this.playing);
    button.setAttribute('aria-label', `${this.playing ? 'Pause' : 'Play'} ${this.getAttribute('name') || 'Audio'}`);
    this.#paint();
  }

  #paint = () => {
    cancelAnimationFrame(this.#frame);
    if (this.playing) this.#frame = requestAnimationFrame(this.#paint);
    const time = this.currentTime, total = this.duration, seek = this.querySelector('input');
    if (!seek) return;
    this.style.setProperty('--mcc-player-position', String(total ? Math.min(1, time / total) : 0));
    seek.max = String(Math.floor(total));
    seek.value = String(time);
    const text = `${clock(time)} / ${clock(total)}`, shown = this.querySelector('.mcc-player-time');
    if (shown.textContent !== text) {
      shown.textContent = text;
      seek.setAttribute('aria-valuetext', `${clock(time)} of ${clock(total)}`);
    }
    // The first note waits until something plays, so the starting line can be read.
    if (!this.playing && !time) return;
    const now = this.#notes.findLast(([start]) => time >= start), note = this.querySelector('.mcc-player-note');
    if (now && note.textContent !== now[1]) note.textContent = now[1];
  };
}

if (!customElements.get('mcc-player')) customElements.define('mcc-player', MccPlayer);
