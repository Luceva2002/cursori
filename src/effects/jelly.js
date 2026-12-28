import { stage } from './shared.js';

/** Jelly: a soft dot chases the cursor and stretches in the direction it runs, the faster the longer. */
export function jelly(root, { size = 28, color = '#ff4d6d', follow = 0.2, stretch = 0.035 } = {}) {
  const s = stage(root);
  const dot = s.add(
    'div',
    `position:absolute;left:0;top:0;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;background:${color};opacity:0;transition:opacity .25s;will-change:transform`,
  );
  let aim = null;
  let x = 0;
  let y = 0;
  let angle = 0;
  let long = 0;
  s.on('pointermove', (event) => {
    if (!aim) ({ x, y } = s.at(event));
    aim = s.at(event);
    dot.style.opacity = 0.92;
  });
  s.on('pointerleave', () => {
    aim = null;
    dot.style.opacity = 0;
  });
  s.loop(() => {
    if (!aim) return;
    const dx = (aim.x - x) * follow;
    const dy = (aim.y - y) * follow;
    x += dx;
    y += dy;
    const speed = Math.hypot(dx, dy);
    if (speed > 0.3) angle = Math.atan2(dy, dx);
    long += (Math.min(0.9, speed * stretch) - long) * 0.3;
    dot.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad) scale(${1 + long}, ${1 - long * 0.45})`;
  });
  return s.stop;
}
