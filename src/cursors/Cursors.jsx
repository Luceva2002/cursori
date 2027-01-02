'use client';
import { useEffect, useRef } from 'react';
import { cursors } from './cursors.js';

/**
 * Puts a cursor pack on the page, or on one element when `target` is the ref of that element.
 * The stylesheet of the pack must be on the page: `import 'opensuite/chrome.css'`.
 */
export function useCursors(pack = 'chrome', { press = true, rude = false } = {}, target) {
  const skin = useRef(null);
  useEffect(() => {
    skin.current = cursors(pack, { root: target ? target.current : undefined, press, rude });
    return () => {
      skin.current.destroy();
      skin.current = null;
    };
    // the two-step press is decided when the cursors start, so they start again when it changes
  }, [press, target]);
  useEffect(() => {
    skin.current?.set(pack);
  }, [pack]);
  useEffect(() => {
    skin.current?.rude(rude);
  }, [rude]);
}

/**
 * <Cursors pack="chrome" rude /> dresses the whole page and draws nothing.
 * With children it dresses only what it wraps: <Cursors pack="clay"><Card /></Cursors>.
 */
export function Cursors({ pack = 'chrome', press = true, rude = false, as: Tag = 'div', children, ...rest }) {
  const box = useRef(null);
  const inside = children != null;
  useCursors(pack, { press, rude }, inside ? box : undefined);
  return inside ? (
    <Tag ref={box} {...rest}>
      {children}
    </Tag>
  ) : null;
}

export default Cursors;
