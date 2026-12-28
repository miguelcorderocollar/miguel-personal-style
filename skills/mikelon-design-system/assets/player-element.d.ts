// Types for player-element.js, which defines <mcc-player>.
/** A song or part inside the track. Its levels cover the whole track, with 0 where it is silent. */
export interface PlayerLane { name: string; levels: number[] }
/** From this second on, this is what is happening. */
export type PlayerNote = [second: number, text: string];

export class MccPlayer extends HTMLElement {
  static observedAttributes: string[];
  lanes: PlayerLane[];
  notes: PlayerNote[];
  /** The <audio> behind the player, or null without a `src`. */
  readonly audio: HTMLAudioElement | null;
  readonly playing: boolean;
  readonly duration: number;
  currentTime: number;
  play(): Promise<void>;
  pause(): void;
}

/** Attributes of <mcc-player>, for typing it in frameworks. All values are strings in HTML. */
export interface MccPlayerAttributes { src?: string; name?: string; by?: string; duration?: string; levels?: string; note?: string; 'lanes-only'?: string; 'lanes-label'?: string }

declare global {
  interface HTMLElementTagNameMap { 'mcc-player': MccPlayer; }
  /** Sent on document when a player starts; `detail` is the element. Send it from other audio to stop the players. */
  interface DocumentEventMap { 'mcc-audio-start': CustomEvent<HTMLElement>; }
}
