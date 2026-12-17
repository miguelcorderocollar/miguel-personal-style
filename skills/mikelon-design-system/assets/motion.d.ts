// Types for motion.js: small, opt-in native UI motion.

export type Origin = 'pointer' | 'keyboard';
export interface TweenOptions { duration?: number; offset?: number; origin?: Origin; delay?: number; }

export interface Motion {
  /** Fades an element in where it stands (offset in px, 0 for none). Resolves false if interrupted. */
  enter(element: Element, options?: TweenOptions & {scale?: number}): Promise<boolean>;
  exit(element: Element, options?: TweenOptions): Promise<boolean>;
  /** Fades out, runs `update`, fades the new content in. */
  replace(element: Element, update: () => void, options?: TweenOptions): Promise<boolean>;
  /** Swaps a label's text for `text`, then restores it. */
  feedback(label: Element, text: string, options?: {restoreAfter?: number}): void;
  /** Reveals elements once as they enter the view. Returns a function that stops watching. */
  revealOnce(elements: Element[], options?: {duration?: number; offset?: number; stagger?: number}): () => void;
  bindProgress(progress: HTMLProgressElement): {sync(): void};
  cancel(element: Element): void;
  bindDialog(dialog: HTMLDialogElement, options?: {placement?: 'center' | 'right'}): {open(): void; close(options?: {immediate?: boolean}): void};
  bindPopover(popover: HTMLElement, trigger: HTMLElement): {open(): void; close(): void} | null;
  bindPresence(element: HTMLElement): {show(): Promise<boolean>; hide(options?: {focusTarget?: HTMLElement}): Promise<boolean>; readonly visible: boolean};
  bindHold(button: HTMLButtonElement, options: {onConfirm(): void; confirmKeyboard?: () => boolean | Promise<boolean>}): {reset(options?: {immediate?: boolean}): void; cancel(options?: {immediate?: boolean}): void};
  bindToast(host: HTMLElement, options?: {duration?: number}): {show(message: string): void; dismiss(): void};
  bindDisclosure(details: HTMLDetailsElement): void;
  /** Keeps a slot at the larger of two states' heights, so swapping them does not move the page. Returns a function that measures again. */
  reserveSlot(slot: HTMLElement, first: HTMLElement, second: HTMLElement): () => void;
  destroy(): void;
  readonly input: Origin;
  readonly reduced: boolean;
}

export function createMotion(options?: {root?: HTMLElement}): Motion;
