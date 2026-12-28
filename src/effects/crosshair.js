import { stage } from './shared.js';

/** Crosshair: two hairlines cross the whole stage at the cursor, with its coordinates beside it, like a drawing tool. */
export function crosshair(root, { color = '#39ff88', gap = 16, numbers = true } = {}) {
  const s = stage(root);
  const line = `position:absolute;background:${color};opacity:0;transition:opacity .2s`;
  const parts = {
    left: s.add('i', `${line};left:0;height:1px`),
    right: s.add('i', `${line};right:0;height:1px`),
    up: s.add('i', `${line};top:0;width:1px`),
    down: s.add('i', `${line};bottom:0;width:1px`),
  };
  const readout = s.add('span', `position:absolute;left:0;top:0;opacity:0;transition:opacity .2s;font:500 11px/1 ui-monospace, Menlo, Consolas, monospace;letter-spacing:.04em;white-space:nowrap;color:${color}`);
  const show = (opacity) => [...Object.values(parts), readout].forEach((node) => (node.style.opacity = node === readout && !numbers ? 0 : opacity));
  s.on('pointermove', (event) => {
    const { x, y } = s.at(event);
    const box = s.layer.getBoundingClientRect();
    const place = (node, edges) => Object.entries(edges).forEach(([edge, value]) => (node.style[edge] = `${Math.max(0, value)}px`));
    place(parts.left, { top: y, width: x - gap });
    place(parts.right, { top: y, width: box.width - x - gap });
    place(parts.up, { left: x, height: y - gap });
    place(parts.down, { left: x, height: box.height - y - gap });
    readout.textContent = `x ${Math.round(x)}  y ${Math.round(y)}`;
    readout.style.transform = `translate(${x + gap}px, ${y + gap}px)`;
    show(0.9);
  });
  s.on('pointerleave', () => show(0));
  return s.stop;
}
