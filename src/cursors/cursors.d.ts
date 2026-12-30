export type CursorPack =
  | 'chrome' | 'gold' | 'black' | 'rose' | 'holo'
  | 'clay' | 'glass' | 'pixel' | 'neon' | 'comic' | 'balloon' | 'fur' | 'slime' | 'bones' | 'doodle' | 'lava' | 'robot'
  | 'gummy' | 'wood' | 'ice' | 'wool' | 'origami' | 'tar' | 'plastic' | 'cardboard' | 'patch' | 'marble' | 'circuit' | 'gem'
  | (string & {});

export interface CursorOptions {
  /** The element the cursors apply to. Default: the whole page. */
  root?: HTMLElement;
  /** The finger goes down in two steps on a click. Default: true. */
  press?: boolean;
  /** A click on nothing gets an answer. Default: false. */
  rude?: boolean;
}

export interface CursorHandle {
  set(pack: CursorPack): void;
  rude(on: boolean): void;
  destroy(): void;
}

export declare const POINTER: string;
export declare const GRAB: string;
export declare function cursors(pack?: CursorPack, options?: CursorOptions): CursorHandle;
export default cursors;
