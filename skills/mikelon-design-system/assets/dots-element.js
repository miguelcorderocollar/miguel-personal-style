// <mcc-dots>: the dot graphics as a custom element, for use in any page or framework.
//
//   <script type="module" src="dots-element.js"></script>
//   <mcc-dots kind="sphere" light="pointer" accent="scan" label="A sphere drawn in dots"></mcc-dots>
//   <mcc-dots kind="ground" style="height:320px"></mcc-dots>
//   <mcc-dots kind="photo" src="portrait.jpg" style="--mcc-dots-ratio:4/5"></mcc-dots>
//
// Attributes are the same names as the data-* markup in dots.js (kind replaces data-mcc-dots).
// Changing an attribute redraws the graphic. Removing the element stops it.
// Colours come from --mcc-ink, --mcc-accent and --mcc-paper where the element sits, and follow
// theme changes on their own. Without a `label` the graphic is decorative and hidden from assistive tech.
// The element fills its container's width; its height comes from --mcc-dots-ratio (by kind) or from your CSS.

import {create} from './dots.js';

const SPEC = ['kind', 'cell', 'accent', 'size', 'light', 'drift', 'still', 'pointer', 'src', 'glyph',
  'preset', 'step', 'height', 'scale', 'speed', 'wander', 'dot', 'camera', 'horizon', 'shade', 'solid'];

const STYLE = `
:host { display: block; box-sizing: border-box; position: relative; width: 100%; aspect-ratio: var(--mcc-dots-ratio, 1); contain: layout paint; }
:host([kind="ground"]) { --mcc-dots-ratio: 3 / 1; }
:host([kind="corner"]), :host([kind="fade"]), :host([kind="ripple"]), :host([kind="tide"]), :host([kind="cloud"]), :host([kind="magnet"]) { --mcc-dots-ratio: 16 / 10; }
:host([kind="photo"]) { --mcc-dots-ratio: 16 / 9; }
:host([hidden]) { display: none; }
canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
`;

// One observer for every element: when a class or style changes anywhere, each element checks
// whether its colours changed and redraws only then. At most once per frame.
const live = new Set();
let watching = false, queued = false;
function themeChanged() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; for (const element of live) element.refresh(); });
}
function watch() {
  if (watching) return;
  watching = true;
  new MutationObserver(themeChanged).observe(document.documentElement, {attributes: true, subtree: true, attributeFilter: ['class', 'style', 'data-theme']});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeChanged);
}

export class MccDots extends HTMLElement {
  static observedAttributes = [...SPEC, 'label'];
  #canvas; #internals; #handle = null; #colours = ''; #restart = false;

  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `<style>${STYLE}</style><canvas part="canvas"></canvas>`;
    this.#canvas = root.querySelector('canvas');
    this.#internals = this.attachInternals();
  }

  connectedCallback() {
    this.#describe();
    live.add(this);
    watch();
    this.#start();
  }

  disconnectedCallback() {
    live.delete(this);
    this.#handle?.stop();
    this.#handle = null;
  }

  attributeChangedCallback(name, before, after) {
    if (before === after) return;
    if (name === 'label') { this.#describe(); return; }
    if (!this.#handle || this.#restart) return;
    // Several attributes set together redraw once.
    this.#restart = true;
    queueMicrotask(() => { this.#restart = false; if (this.isConnected) this.#start(); });
  }

  /** The current settings, as the strings set in markup. */
  get spec() {
    const spec = {};
    for (const name of SPEC) if (this.hasAttribute(name)) spec[name] = this.getAttribute(name);
    return spec;
  }

  /** The renderer handle from dots.js, for anything the methods below do not cover. */
  get handle() { return this.#handle; }

  pause() { this.#handle?.pause?.(); }
  play() { this.#handle?.play?.(); }
  /** Runs the arrival again (every dot swells in). */
  replay() { this.#handle?.replay?.(); }
  /** Re-reads the colours and redraws, if they changed. Called for you on theme changes. */
  refresh() {
    const colours = this.#read();
    if (colours === this.#colours) return;
    this.#colours = colours;
    this.#handle?.refresh?.();
  }
  /** The current frame as an SVG string (forms, marks, textures). */
  svg() { return this.#handle?.svg?.(); }

  #start() {
    this.#handle?.stop();
    this.#handle = create(this.#canvas, this.spec, this);
    this.#colours = this.#read();
  }

  #read() {
    const style = getComputedStyle(this);
    return ['--mcc-ink', '--mcc-accent', '--mcc-paper'].map(name => style.getPropertyValue(name).trim()).join();
  }

  #describe() {
    const label = this.getAttribute('label');
    this.#internals.role = label ? 'img' : 'presentation';
    this.#internals.ariaLabel = label || null;
    this.#internals.ariaHidden = label ? null : 'true';
  }
}

if (!customElements.get('mcc-dots')) customElements.define('mcc-dots', MccDots);
