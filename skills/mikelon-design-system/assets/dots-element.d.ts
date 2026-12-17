// Types for dots-element.js, which defines <mcc-dots>.
import type {DotsHandle, DotsSpec} from './dots.js';

export class MccDots extends HTMLElement {
  static observedAttributes: string[];
  /** The current settings, as the strings set in markup. */
  readonly spec: Record<keyof DotsSpec, string>;
  /** The renderer handle from dots.js. */
  readonly handle: DotsHandle | null;
  pause(): void;
  play(): void;
  replay(): void;
  /** Re-reads the colours and redraws if they changed. Called for you on theme changes. */
  refresh(): void;
  svg(): string | undefined;
}

/** Attributes of <mcc-dots>, for typing it in frameworks. All values are strings in HTML. */
export type MccDotsAttributes = {[K in keyof DotsSpec]?: string} & {label?: string};

declare global {
  interface HTMLElementTagNameMap { 'mcc-dots': MccDots; }
}
