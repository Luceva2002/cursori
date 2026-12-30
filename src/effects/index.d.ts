import type { CSSProperties, ElementType, ReactNode, RefObject } from 'react';

/** A plain effect: an element (the whole page when left out), its options, and back comes the function that stops it. */
export type CursorEffect<Options = Record<string, unknown>> = (root?: HTMLElement, options?: Options) => () => void;

export type EffectProps<Options = Record<string, unknown>> = Options & {
  /** The element that wraps the children. Default: 'div'. */
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  /** Left out, the effect works on the whole page. */
  children?: ReactNode;
};

export declare function useCursorEffect<Options>(effect: CursorEffect<Options>, options?: Options, target?: RefObject<HTMLElement | null>): void;

export declare const trail: CursorEffect<Record<string, any>>;
export declare const pixels: CursorEffect<Record<string, any>>;
export declare const comet: CursorEffect<Record<string, any>>;
export declare const stardust: CursorEffect<Record<string, any>>;
export declare const bubbles: CursorEffect<Record<string, any>>;
export declare const textTrail: CursorEffect<Record<string, any>>;
export declare const spotlight: CursorEffect<Record<string, any>>;
export declare const flashlight: CursorEffect<Record<string, any>>;
export declare const ring: CursorEffect<Record<string, any>>;
export declare const invert: CursorEffect<Record<string, any>>;
export declare const target: CursorEffect<Record<string, any>>;
export declare const label: CursorEffect<Record<string, any>>;
export declare const blob: CursorEffect<Record<string, any>>;
export declare const jelly: CursorEffect<Record<string, any>>;
export declare const crosshair: CursorEffect<Record<string, any>>;
export declare const dots: CursorEffect<Record<string, any>>;
export declare const compass: CursorEffect<Record<string, any>>;
export declare const sparks: CursorEffect<Record<string, any>>;
export declare const ripple: CursorEffect<Record<string, any>>;
export declare const confetti: CursorEffect<Record<string, any>>;
export declare const magnet: CursorEffect<Record<string, any>>;
export declare const tilt: CursorEffect<Record<string, any>>;

export declare function GhostTrail(props: EffectProps<Record<string, any>>): ReactNode;
export declare function PixelTrail(props: EffectProps<Record<string, any>>): ReactNode;
export declare function CometTrail(props: EffectProps<Record<string, any>>): ReactNode;
export declare function StardustTrail(props: EffectProps<Record<string, any>>): ReactNode;
export declare function BubbleTrail(props: EffectProps<Record<string, any>>): ReactNode;
export declare function TextTrail(props: EffectProps<Record<string, any>>): ReactNode;
export declare function Spotlight(props: EffectProps<Record<string, any>>): ReactNode;
export declare function Flashlight(props: EffectProps<Record<string, any>>): ReactNode;
export declare function RingCursor(props: EffectProps<Record<string, any>>): ReactNode;
export declare function InvertCursor(props: EffectProps<Record<string, any>>): ReactNode;
export declare function TargetCursor(props: EffectProps<Record<string, any>>): ReactNode;
export declare function LabelCursor(props: EffectProps<Record<string, any>>): ReactNode;
export declare function BlobCursor(props: EffectProps<Record<string, any>>): ReactNode;
export declare function JellyCursor(props: EffectProps<Record<string, any>>): ReactNode;
export declare function CrosshairCursor(props: EffectProps<Record<string, any>>): ReactNode;
export declare function DotGrid(props: EffectProps<Record<string, any>>): ReactNode;
export declare function CompassField(props: EffectProps<Record<string, any>>): ReactNode;
export declare function ClickSparks(props: EffectProps<Record<string, any>>): ReactNode;
export declare function ClickRipple(props: EffectProps<Record<string, any>>): ReactNode;
export declare function ClickConfetti(props: EffectProps<Record<string, any>>): ReactNode;
export declare function Magnet(props: EffectProps<Record<string, any>>): ReactNode;
export declare function Tilt(props: EffectProps<Record<string, any>>): ReactNode;
