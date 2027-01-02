'use client';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { spinner } from './spinners.js';

/**
 * A loading spinner: a small drawing that says "wait".
 *
 *   <Spinner design="hourglass" size={40} />
 *
 * It takes the colour of the text around it, unless `color` says otherwise.
 * `accent` colours the one detail that may differ: the moon, the sand, the pupils.
 * The ref gives the canvas.
 */
export const Spinner = forwardRef(function Spinner({ design = 'orbit', size = 32, color = '', accent = '', speed = 1, label = 'Loading', ...rest }, ref) {
  const canvas = useRef(null);
  const drawn = useRef(null);

  useEffect(() => {
    drawn.current = spinner(canvas.current, { design, size, color, accent, speed, label });
    return () => {
      drawn.current.stop();
      drawn.current = null;
    };
  }, []);

  useEffect(() => void drawn.current?.design(design), [design]);
  useEffect(() => void drawn.current?.size(size), [size]);
  useEffect(() => void drawn.current?.color(color), [color]);
  useEffect(() => void drawn.current?.accent(accent), [accent]);
  useEffect(() => void drawn.current?.speed(speed), [speed]);

  useImperativeHandle(ref, () => ({
    get canvas() {
      return canvas.current;
    },
  }), []);

  return <canvas ref={canvas} role="progressbar" aria-label={label} {...rest} />;
});

export default Spinner;
