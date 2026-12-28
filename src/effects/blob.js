import { stage } from './shared.js';

/** Blob: three drops chase the cursor at different paces and melt into one another, like lava in a lamp. */
export function blob(root, { size = 48, colors = ['#ff5f6d', '#ff9966', '#ffc371'], follow = 0.26 } = {}) {
  const s = stage(root);
  const name = `goo-${Math.random().toString(36).slice(2, 8)}`;
  // a blur, then everything but the densest part made clear: where two drops are near, they join
  s.layer.insertAdjacentHTML(
    'beforeend',
    `<svg width="0" height="0" style="position:absolute"><filter id="${name}"><feGaussianBlur in="SourceGraphic" stdDeviation="9"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg>`,
  );
  const pool = s.add('div', `position:absolute;inset:0;filter:url(#${name});opacity:0;transition:opacity .25s`);
  const drops = colors.map((color, index) => {
    const wide = size * (1 - index * 0.24);
    const node = document.createElement('i');
    node.style.cssText = `position:absolute;left:0;top:0;width:${wide}px;height:${wide}px;margin:${-wide / 2}px 0 0 ${-wide / 2}px;border-radius:50%;background:${color};will-change:transform`;
    pool.append(node);
    return { node, x: 0, y: 0, pace: follow / (1 + index * 0.9) };
  });
  let aim = null;
  s.on('pointermove', (event) => {
    const first = !aim;
    aim = s.at(event);
    if (first) drops.forEach((drop) => Object.assign(drop, aim));
    pool.style.opacity = 1;
  });
  s.on('pointerleave', () => {
    aim = null;
    pool.style.opacity = 0;
  });
  s.loop(() => {
    if (!aim) return;
    drops.forEach((drop) => {
      drop.x += (aim.x - drop.x) * drop.pace;
      drop.y += (aim.y - drop.y) * drop.pace;
      drop.node.style.transform = `translate(${drop.x}px, ${drop.y}px)`;
    });
  });
  return s.stop;
}
