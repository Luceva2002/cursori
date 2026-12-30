import type { ElementType, ReactNode, RefObject, HTMLAttributes } from 'react';
import type { CursorPack } from './cursors';

export * from './cursors';

export interface CursorsProps extends HTMLAttributes<HTMLElement> {
  /** The pack: its stylesheet must be on the page. Default: 'chrome'. */
  pack?: CursorPack;
  /** The finger goes down in two steps on a click. Default: true. */
  press?: boolean;
  /** A click on nothing gets an answer. Default: false. */
  rude?: boolean;
  /** The element that wraps the children. Default: 'div'. */
  as?: ElementType;
  /** Left out, the whole page wears the pack. */
  children?: ReactNode;
}

export declare function Cursors(props: CursorsProps): ReactNode;
export declare function useCursors(pack?: CursorPack, options?: { press?: boolean; rude?: boolean }, target?: RefObject<HTMLElement | null>): void;
