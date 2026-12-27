import { CLICKABLE, stage } from './shared.js';

/** Invert: a disc under the cursor turns every colour it passes over into its opposite, and swells over what can be clicked. */
export function invert(root, { size = 84, grow = 1.7, follow = 0.16, selector = CLICKABLE } = {}) {
  const s = stage(root);
  s.layer.style.mixBlendMode = 'difference';
  const disc = s.add(
    'div',
    `position:absolute;left:0;top:0;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;background:#fff;opacity:0;transition:opacity .25s;will-change:transform`,
  );
  let aim = null;
  let x = 0;
  let y = 0;
  let scale = 1;
  let want = 1;
  s.on('pointermove', (event) => {
    if (!aim) ({ x, y } = s.at(event));
    aim = s.at(event);
    disc.style.opacity = 1;
    want = event.target instanceof Element && event.target.closest(selector) ? grow : 1;
  });
  s.on('pointerleave', () => {
    aim = null;
    disc.style.opacity = 0;
  });
  s.loop(() => {
    if (!aim) return;
    x += (aim.x - x) * follow;
    y += (aim.y - y) * follow;
    scale += (want - scale) * 0.18;
    disc.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  });
  return s.stop;
}
