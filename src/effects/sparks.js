import { stage, still } from './shared.js';

/** Sparks: short strokes fly out of every click, like a pen flicked on paper. */
export function sparks(root, { count = 8, from = 8, reach = 36, ms = 520, color = '#eef1f6', selector = '' } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  s.on('pointerdown', (event) => {
    if (selector && !(event.target instanceof Element && event.target.closest(selector))) return;
    const { x, y } = s.at(event);
    const turn = Math.random() * Math.PI;
    for (let index = 0; index < count; index += 1) {
      const angle = turn + (index / count) * Math.PI * 2;
      const far = reach * (0.7 + Math.random() * 0.5);
      const spark = s.add('i', `position:absolute;left:-1px;top:-5px;width:2px;height:10px;border-radius:1px;background:${color};transform-origin:50% 50%`);
      const place = (distance, length) =>
        `translate(${x + Math.cos(angle) * distance}px, ${y + Math.sin(angle) * distance}px) rotate(${(angle * 180) / Math.PI + 90}deg) scaleY(${length})`;
      spark.animate(
        [
          { transform: place(from, 1), opacity: 1 },
          { transform: place(far, 0.15), opacity: 0.2 },
        ],
        { duration: ms, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      ).onfinish = () => spark.remove();
    }
  });
  return s.stop;
}
