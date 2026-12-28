import { stage, still } from './shared.js';

/** Text trail: the letters of a phrase follow the cursor in single file, along the very path it took. The last letter is the nearest, so the phrase reads forward when the cursor runs to the right. */
export function textTrail(root, { text = 'follow the cursor ✦ ', size = 15, gap = 12, hue = 300, turn = 9 } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  const letters = [...text].map((letter, index) => {
    const node = s.add('span', `position:absolute;left:0;top:0;font:700 ${size}px/1 system-ui, sans-serif;color:hsl(${hue + index * turn} 95% 68%);opacity:0;transition:opacity .2s;will-change:transform;white-space:pre`);
    node.textContent = letter;
    return node;
  });
  const reach = (letters.length + 1) * gap;
  let path = [];
  s.on('pointermove', (event) => {
    const now = s.at(event);
    if (path[0] && Math.hypot(now.x - path[0].x, now.y - path[0].y) < 2) return;
    path.unshift(now);
    // no longer than the phrase needs
    let long = 0;
    for (let index = 1; index < path.length; index += 1) {
      long += Math.hypot(path[index].x - path[index - 1].x, path[index].y - path[index - 1].y);
      if (long > reach) {
        path.length = index + 1;
        break;
      }
    }
  });
  s.on('pointerleave', () => {
    path = [];
    letters.forEach((node) => (node.style.opacity = 0));
  });
  s.loop(() => {
    if (path.length < 2) return;
    let index = 1;
    let walked = 0;
    [...letters].reverse().forEach((node, place) => {
      const want = (place + 1) * gap;
      while (index < path.length - 1 && walked + Math.hypot(path[index].x - path[index - 1].x, path[index].y - path[index - 1].y) < want) {
        walked += Math.hypot(path[index].x - path[index - 1].x, path[index].y - path[index - 1].y);
        index += 1;
      }
      const from = path[index - 1];
      const to = path[index];
      const step = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      const share = Math.min(1, (want - walked) / step);
      node.style.opacity = walked + step >= want ? 1 : 0;
      node.style.transform = `translate(${from.x + (to.x - from.x) * share - size * 0.3}px, ${from.y + (to.y - from.y) * share + size * 0.6}px)`;
    });
  });
  return s.stop;
}
