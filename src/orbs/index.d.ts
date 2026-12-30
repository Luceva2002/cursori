import type { CanvasHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from 'react';

export type OrbDesign =
  | 'glass' | 'lacquer' | 'chrome' | 'foil' | 'mochi' | 'holo' | 'aurora' | 'frost' | 'jelly' | 'bubble' | 'candy' | 'lava'
  | 'stardust' | 'rings' | 'disco' | 'spikes' | 'ferro' | 'beads' | 'cloud' | 'fur' | 'urchin' | 'buddy' | 'saturn' | 'voxel'
  | (string & {});
export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface OrbOptions {
  /** Default: 'glass'. */
  design?: OrbDesign;
  /** Default: 'idle'. */
  state?: OrbState;
  /** Side in CSS pixels. Left out, the orb fills the element it is in. */
  size?: number;
  /** How fast it lives: 1 is normal. */
  speed?: number;
  /** The pool of light and the shadow under it. Default: true. */
  floor?: boolean;
}

export interface OrbHandle {
  canvas: HTMLCanvasElement;
  state(): OrbState;
  state(name: OrbState): this;
  /** 0..1 from your own audio. null goes back to the made-up voice. */
  level(value: number | null): this;
  design(): OrbDesign;
  design(name: OrbDesign): this;
  size(pixels: number): this;
  speed(value: number): this;
  floor(on: boolean): this;
  /** A little jump, for a tap or a hover. */
  poke(force?: number): this;
  stop(): void;
}

export interface VoiceOrbProps extends OrbOptions, Omit<CanvasHTMLAttributes<HTMLCanvasElement>, 'size'> {
  /** Loudness of your own audio, 0..1. */
  level?: number | null;
  /** A MediaStream the orb listens to by itself. */
  mic?: MediaStream | null;
}

export interface VoiceOrbRef {
  poke(force?: number): void;
  readonly canvas: HTMLCanvasElement | null;
}

export declare const VoiceOrb: ForwardRefExoticComponent<VoiceOrbProps & RefAttributes<VoiceOrbRef>>;
export declare const STATES: OrbState[];
export declare const designs: Record<string, () => unknown>;
export declare function voiceOrb(target: HTMLElement, options?: OrbOptions): OrbHandle;
/** Loudness of a microphone, or any MediaStream, as a number from 0 to 1. Returns the function that stops it. */
export declare function micLevel(stream: MediaStream, onLevel: (level: number) => void): () => void;
export declare function fakeVoice(seconds: number, seed?: number): number;
export declare function setTime(seconds: number | null, draw?: boolean): void;
