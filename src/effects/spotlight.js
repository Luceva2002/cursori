import { stage } from './shared.js';

/** Spotlight: a pool of light follows the cursor and shows what is under it. */
export function spotlight(root, { radius = 240, color = 'rgba(226, 231, 240, 0.2)', follow = 0.18 } = {}) {
  const s = stage(root);
  const light = s.add(
    'div',
    `position:absolute;left:0;top:0;width:${radius * 2}px;height:${radius * 2}px;margin:${-radius}px 0 0 ${-radius}px;border-radius:50%;opacity:0;transition:opacity .3s;will-change:transform;background:radial-gradient(closest-side, ${color}, transparent)`,
  );
  let aim = null;
  let x = 0;
  let y = 0;
  s.on('pointermove', (event) => {
    if (!aim) ({ x, y } = s.at(event));
    aim = s.at(event);
    light.style.opacity = 1;
  });
  s.on('pointerleave', () => {
    aim = null;
    light.style.opacity = 0;
  });
  s.loop(() => {
    if (!aim) return;
    x += (aim.x - x) * follow;
    y += (aim.y - y) * follow;
    light.style.transform = `translate(${x}px, ${y}px)`;
  });
  return s.stop;
}
