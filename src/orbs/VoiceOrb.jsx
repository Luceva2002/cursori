'use client';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { micLevel, voiceOrb } from './orbs.js';

/**
 * A voice orb: a ball of real stuff that shows what the assistant is doing.
 *
 *   <VoiceOrb design="glass" state="listening" size={160} />
 *
 * `level` is the loudness of your own audio, 0 to 1. `mic` is a MediaStream the orb listens to by itself,
 * without drawing the component again. With neither, it makes up a voice.
 * The ref gives `poke()`, a little jump for a tap or a hover, and the canvas.
 */
export const VoiceOrb = forwardRef(function VoiceOrb(
  { design = 'glass', state = 'idle', level = null, mic = null, size = 0, speed = 1, floor = true, ...rest },
  ref,
) {
  const canvas = useRef(null);
  const orb = useRef(null);

  useEffect(() => {
    orb.current = voiceOrb(canvas.current, { design, state, size, speed, floor });
    return () => {
      orb.current.stop();
      orb.current = null;
    };
  }, []);

  useEffect(() => void orb.current?.design(design), [design]);
  useEffect(() => void orb.current?.state(state), [state]);
  useEffect(() => void orb.current?.size(size), [size]);
  useEffect(() => void orb.current?.speed(speed), [speed]);
  useEffect(() => void orb.current?.floor(floor), [floor]);

  useEffect(() => {
    if (mic) {
      const stop = micLevel(mic, (heard) => orb.current?.level(heard));
      return () => {
        stop();
        orb.current?.level(null);
      };
    }
    orb.current?.level(level);
  }, [mic, level]);

  useImperativeHandle(ref, () => ({
    poke: (force) => void orb.current?.poke(force),
    get canvas() {
      return canvas.current;
    },
  }), []);

  return <canvas ref={canvas} {...rest} />;
});

export default VoiceOrb;
