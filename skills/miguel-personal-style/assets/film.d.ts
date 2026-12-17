// Types for film.js: films drawn on the kit's fixed grid of dots.

/** What a cell holds at a given time. Returned by shape(), word(), texture() and the others. */
export interface Source {
  prep?(env: FilmEnv): void;
  at(x: number, y: number, env: FilmEnv, i: number, j: number): number;
  hot?(x: number, y: number, env: FilmEnv, i: number, j: number): boolean;
}
export interface FilmEnv { t: number; w: number; h: number; cell: number; cols: number; rows: number; ox: number; oy: number; }
export interface Cue {
  /** Second the change starts. */
  t: number;
  to: Source;
  /** Seconds the change takes. */
  dur?: number;
  how?: 'swell' | 'clear' | 'scan';
  dir?: 'right' | 'down';
}
export interface TextLine {
  s: string; x: number; y: number; in: number; out: number;
  size?: number; weight?: number; colour?: string; align?: 'left' | 'center';
  how?: 'rise' | 'words' | 'fade' | 'decode';
}
export interface Rect { x: number; y: number; w: number; h: number; }
export interface Room extends Rect { in: number; out: number; keep?: number; soft?: number; }
export interface LayerInfo { rooms: Room[]; clear(x: number, y: number): number; env: FilmEnv; }
export type Layer = (ctx: CanvasRenderingContext2D, T: number, info: LayerInfo) => void;
export interface Film {
  /** Length in seconds. */
  dur: number;
  /** Frame size. Default 1920 × 1080. */
  width?: number; height?: number;
  /** Grid pitch in pixels. Default 12; use 24 with magnet. */
  cell?: number;
  cues: Cue[];
  text?: TextLine[];
  room?: Room[];
  under?: Layer;
  over?: Layer;
  warp?(x: number, y: number, T: number): [number, number];
}
export interface Player { seek(t: number): void; toggle(): boolean; readonly playing: boolean; readonly time: number; film: Film; }
export type Shape = 'sphere' | 'cube' | 'cone' | 'ring' | 'diamond' | 'cylinder';
export type Texture = 'corner' | 'fade' | 'ripple' | 'tide' | 'cloud';
export interface Step { shape: Shape; t: number; }
export type Path = (t: number) => [number, number];
export interface Magnet extends Source { warp(x: number, y: number, T: number): [number, number]; }
export interface WordmarkOptions { text: string; x: number; y: number; size?: number; pop: number; out: number; cue?: Cue; in?: number; }
export interface TerminalOptions { rect: Rect; title?: string; size?: number; in: number; out: number; lines: {t: number; s: string; type?: number; strong?: boolean}[]; }

export const INK: string;
export const MUTED: string;
export const ACCENT: string;
export const RULE: string;
export const PAPER: string;
export const ADVANCE: number;
export const XHEIGHT: number;
export const smooth: (t: number) => number;
export const lerp: (a: number, b: number, t: number) => number;

export const empty: () => Source;
export const grid: (v?: number) => Source;
export function shape(name: Shape, options?: {size?: number; at?: [number, number]; scan?: boolean; hold?: number; pace?: number; cut?: (t: number) => number}): Source;
export function morph(steps: Step[], options?: {dur?: number; size?: number; at?: [number, number]}): Source;
export function dusk(steps: Step[], options?: {fade?: number; end?: number; size?: number; at?: [number, number]}): Source;
export function word(text: string, options?: {size?: number; at?: [number, number]}): Source;
export function live(say: (t: number) => string, options?: {size?: number; at?: [number, number]}): Source;
export const count: (total: number, from: number, to: number, options?: {size?: number; at?: [number, number]}) => Source;
export function bars(values: number[], options?: {col?: number; row?: number; wide?: number; gap?: number; tall?: number; t?: number; mark?: number}): Source;
export function texture(kind: Texture, options?: {gain?: number; speed?: number; at?: [number, number]; reach?: number}): Source;
export function picture(img: CanvasImageSource, rect: Rect, options?: {gamma?: number}): Source;
export function magnet(path: Path, clicks?: {t: number; x: number; y: number}[], options?: {base?: number; strength?: number; reach?: number; wake?: number}): Magnet;
export function track(keys: [number, number, number][]): Path;
export function ground(options?: Record<string, unknown>): Layer;
export function wall(options?: {size?: number; level?: number; set?: string; in?: number; out?: number}): Layer;

export function draw(ctx: CanvasRenderingContext2D, film: Film, T: number): void;
export function scanAt(film: Film, cue: Cue, T: number): number;
export const headline: (s: string, x: number, y: number, t0: number, t1: number, options?: Partial<TextLine>) => TextLine;
export const punch: (s: string, x: number, y: number, t0: number, t1: number, options?: Partial<TextLine>) => TextLine;
export const caption: (s: string, x: number, y: number, t0: number, t1: number, options?: Partial<TextLine>) => TextLine;
export const label: (s: string, x: number, y: number, t0: number, t1: number, options?: Partial<TextLine>) => TextLine;
export function room(texts: TextLine[], options?: {pad?: number; keep?: number; soft?: number}): Room;
export function type(ctx: CanvasRenderingContext2D, line: TextLine, T: number): void;
export function square(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, alpha?: number, colour?: string): void;
export function wordmark(ctx: CanvasRenderingContext2D, T: number, film: Film, options: WordmarkOptions): void;
export const wordmarkWidth: (text: string, size?: number) => number;
export const POINTERS: Record<'arrow' | 'block' | 'square', {rows: string[]; hot: [number, number]; px: number}>;
export function pointer(ctx: CanvasRenderingContext2D, x: number, y: number, kind?: 'arrow' | 'block' | 'square', scale?: number): void;
export function reveal(ctx: CanvasRenderingContext2D, img: CanvasImageSource, rect: Rect, p: number, alpha?: number, under?: CanvasImageSource | null): void;
export function develop(ctx: CanvasRenderingContext2D, img: CanvasImageSource, rect: Rect, T: number, from: number, to: number, out: number): void;
export function terminal(ctx: CanvasRenderingContext2D, T: number, options: TerminalOptions): void;
/** Plain warnings about a film; an empty list means it follows the rules. */
export function lint(film: Film): string[];
export function play(canvas: HTMLCanvasElement, film: Film, options?: {loop?: boolean; autoplay?: boolean; tick?(T: number): void}): Player;
export function expose(canvas: HTMLCanvasElement, film: Film): void;
export function fonts(): Promise<void>;
