import { CHROME, stage, still } from './shared.js';

/** Ripple: chrome rings spread from every click, one after the other, and thin out as they go. */
export function ripple(root, { rings = 3, size = 170, ms = 900, gapMs = 110 } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  s.on('pointerdown', (event) => {
    const { x, y } = s.at(event);
    for (let index = 0; index < rings; index += 1) {
      const ringNode = s.add(
        'i',
        `position:absolute;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;padding:3px;opacity:0;background:${CHROME};-webkit-mask:linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)`,
      );
      ringNode.animate(
        [
          { transform: 'scale(0.08)', opacity: 0.95 },
          { transform: 'scale(1)', opacity: 0 },
        ],
        { duration: ms, delay: index * gapMs, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      ).onfinish = () => ringNode.remove();
    }
  });
  return s.stop;
}
