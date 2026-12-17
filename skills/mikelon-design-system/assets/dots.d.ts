// Types for dots.js. The engine is plain JavaScript; these describe its public surface.

export type Shape = 'sphere' | 'cube' | 'cone' | 'ring' | 'diamond' | 'cylinder';
export type Texture = 'corner' | 'fade' | 'ripple' | 'tide' | 'cloud' | 'magnet';
export type Glyph = 'arrow' | 'arrow-out' | 'plus' | 'check';
export type Kind = Shape | Texture | 'ground' | 'mark' | 'photo';
export type GroundPreset = 'calm' | 'dense' | 'crests' | 'haze';

/** Everything a running graphic can do. */
export interface DotsHandle {
  stop(): void;
  /** Holds the current frame; play() carries on from it. */
  pause(): void;
  play(): void;
  /** Runs the arrival again. */
  replay(): void;
  /** Reads the colours again, after a theme change. */
  refresh(): void;
  /** One frame as an SVG string with a transparent background. Not on the ground. */
  svg?(t?: number): string;
  /** Ground only: paints the frame for second t. */
  draw?(t?: number): void;
  /** Ground only: change settings while it runs. */
  set?(next: Partial<GroundOptions>): void;
}

/** A description of one graphic, with the same names as the markup. Values may be strings. */
export interface DotsSpec {
  kind?: Kind;
  cell?: number | string;
  accent?: 'scan' | number | string;
  size?: number | string;
  light?: 'pointer' | 'orbit' | 'fixed';
  drift?: boolean | string;
  still?: boolean | string;
  /** A selector for the element whose pointer moves the light, e.g. "body". */
  pointer?: string;
  src?: string;
  glyph?: Glyph;
  preset?: GroundPreset;
  step?: number | string; height?: number | string; scale?: number | string; speed?: number | string;
  wander?: number | string; dot?: number | string; camera?: number | string; horizon?: number | string;
  shade?: 'light' | 'height' | 'distance';
  solid?: boolean | string;
}

export interface CommonOptions {
  /** Grid pitch in CSS pixels. 6 beside text, 11 for video and covers. */
  cell?: number;
  /** false draws one frame, at `still` seconds. */
  animate?: boolean;
  still?: number;
  /** Every dot swells in on start. Default true. */
  enter?: boolean;
  /** Element whose pointer position moves the light. Default: the canvas. */
  pointerTarget?: Element;
}

export interface FormOptions extends CommonOptions {
  shape?: Shape;
  /** 'scan' sends one orange slice through the form and back; a number marks that many brightest dots. */
  accent?: 'scan' | number | ((x: number, y: number, env: unknown, i: number, j: number) => boolean);
  light?: 'pointer' | 'orbit' | 'fixed' | [number, number, number];
  /** Radius as a share of the shorter side. Default 0.42. */
  size?: number;
  /** Centre as fractions of width and height. Default [0.5, 0.5]. */
  at?: [number, number];
  turn?: boolean;
  /** Seconds for one scan, end to end. Default 8. */
  scanPace?: number;
}

export interface PictureOptions extends CommonOptions { gamma?: number; }
export interface FieldOptions extends CommonOptions { kind?: Texture; drift?: boolean; at?: [number, number]; reach?: number; }
export interface MarkOptions extends CommonOptions { glyph?: Glyph; orange?: boolean; }
export interface GroundOptions {
  preset?: GroundPreset;
  step: number; dot: number; height: number; scale: number; speed: number; wander: number;
  camera: number; horizon: number; shade: 'light' | 'height' | 'distance'; solid: boolean; accent: 'scan' | 'dots' | 'none';
  animate?: boolean; still?: number;
  /** Draw only when asked, at exactly this size; the handle's draw(t) paints second t. For films and still exports. */
  frame?: [number, number];
}

export function create(canvas: HTMLCanvasElement, spec?: DotsSpec, scope?: Element): DotsHandle;
export function mount(root?: ParentNode): DotsHandle[];
export function form(canvas: HTMLCanvasElement, options?: FormOptions): DotsHandle;
export function picture(canvas: HTMLCanvasElement, src: string, options?: PictureOptions): DotsHandle;
export function field(canvas: HTMLCanvasElement, options?: FieldOptions): DotsHandle;
export function ground(canvas: HTMLCanvasElement, options?: Partial<GroundOptions>): DotsHandle;
export function mark(canvas: HTMLCanvasElement, options?: MarkOptions): DotsHandle;
/** The low-level renderer every graphic is built on. See the comment above dots() in dots.js. */
export function dots(canvas: HTMLCanvasElement, options?: Record<string, unknown>): DotsHandle;

export const grounds: Record<GroundPreset, GroundOptions>;
export const glyphs: Record<Glyph, string[]>;
export const shapes: Record<Shape, unknown>;
export const fields: Record<Texture, (x: number, y: number, env: unknown, options: unknown) => number>;
export function orbit(t: number, speed?: number, tilt?: number, phase?: number): [number, number, number];
export function solid(options?: FormOptions): unknown;
export function clamp(v: number, a?: number, b?: number): number;
export function ease(t: number): number;
export function hash(i: number, j: number): number;
export function unit(v: [number, number, number]): [number, number, number];
