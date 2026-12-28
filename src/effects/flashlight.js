import { stage } from './shared.js';

/** Flashlight: the stage goes dark and the cursor is the only light: what it points at is all there is to see. */
export function flashlight(root, { radius = 150, dark = 0.9, follow = 0.22 } = {}) {
  const s = stage(root);
  const night = s.add('div', 'position:absolute;inset:0;opacity:0;transition:opacity .35s');
  let aim = null;
  let x = 0;
  let y = 0;
  s.on('pointermove', (event) => {
    if (!aim) ({ x, y } = s.at(event));
    aim = s.at(event);
    night.style.opacity = 1;
  });
  s.on('pointerleave', () => {
    aim = null;
    night.style.opacity = 0;
  });
  s.loop(() => {
    if (!aim) return;
    x += (aim.x - x) * follow;
    y += (aim.y - y) * follow;
    night.style.background = `radial-gradient(circle ${radius}px at ${x}px ${y}px, transparent 0, transparent 45%, rgba(0, 0, 0, ${dark}) 100%)`;
  });
  return s.stop;
}
