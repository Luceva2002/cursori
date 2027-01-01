import type { CanvasHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from 'react';

export type SpinnerDesign =
  | 'eyes' | 'sprout' | 'hourglass' | 'orbit' | 'puzzle' | 'cradle' | 'plane' | 'tumble' | 'phases' | 'cup' | 'snake' | 'tally'
  | 'goo' | 'metronome' | 'gears' | 'scribble' | 'knot' | 'drop' | 'liquid' | 'helix' | 'morph' | 'braille' | 'wave' | 'bounce'
  | (string & {});

export interface SpinnerOptions {
  /** Default: 'orbit'. */
  design?: SpinnerDesign;
  /** Side in CSS pixels. Default: 32. */
  size?: number;
  /** Any CSS colour. Left out, the spinner takes the colour of the text around it. */
  color?: string;
  /** The colour of the one detail that may differ. Left out, it is the same as the rest. */
  accent?: string;
  /** How fast it goes: 1 is normal. */
  speed?: number;
  /** What a screen reader says. Default: 'Loading'. */
  label?: string;
}

export interface SpinnerHandle {
  canvas: HTMLCanvasElement;
  design(): SpinnerDesign;
  design(name: SpinnerDesign): this;
  size(pixels: number): this;
  color(value: string): this;
  accent(value: string): this;
  speed(value: number): this;
  stop(): void;
}

export interface SpinnerProps extends SpinnerOptions, Omit<CanvasHTMLAttributes<HTMLCanvasElement>, 'size' | 'color'> {}

export interface SpinnerRef {
  readonly canvas: HTMLCanvasElement | null;
}

/** One moment of a design: the middle of the drawing is 0,0, its sides are at -1 and 1. */
export type SpinnerDraw = (context: CanvasRenderingContext2D, seconds: number, colours: { ink: string; accent: string }) => void;

export declare const Spinner: ForwardRefExoticComponent<SpinnerProps & RefAttributes<SpinnerRef>>;
export declare const spinnerDesigns: Record<string, SpinnerDraw>;
export declare const spinnerNames: string[];
export declare function spinner(target: HTMLElement, options?: SpinnerOptions): SpinnerHandle;
/** Stops the clock of every spinner at `seconds`, for a picture or a film. `null` lets it run again. */
export declare function setSpinnerTime(seconds: number | null): void;
