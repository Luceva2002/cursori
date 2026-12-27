import { stage, still } from './shared.js';

/** Pixel trail: the squares of a grid light up under the cursor and go out one by one. */
export function pixels(root, { size = 26, color = '#dfe3ea', fadeMs = 650 } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  const canvas = s.add('canvas', 'position:absolute;inset:0;width:100%;height:100%');
  const paint = canvas.getContext('2d');
  const lit = new Map();
  const fit = () => {
    const box = s.layer.getBoundingClientRect();
    const dense = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(box.width * dense);
    canvas.height = Math.round(box.height * dense);
    paint.setTransform(dense, 0, 0, dense, 0, 0);
  };
  fit();
  s.on('resize', fit, window);
  let last = null;
  s.on('pointermove', (event) => {
    const now = s.at(event);
    // every square between the last place and this one, so a fast move leaves no holes
    const steps = last ? Math.ceil(Math.hypot(now.x - last.x, now.y - last.y) / (size / 2)) : 1;
    for (let step = 1; step <= steps; step += 1) {
      const x = last ? last.x + ((now.x - last.x) * step) / steps : now.x;
      const y = last ? last.y + ((now.y - last.y) * step) / steps : now.y;
      lit.set(`${Math.floor(x / size)},${Math.floor(y / size)}`, performance.now());
    }
    last = now;
  });
  s.on('pointerleave', () => (last = null));
  s.loop((now) => {
    paint.clearRect(0, 0, canvas.width, canvas.height);
    paint.fillStyle = color;
    lit.forEach((since, key) => {
      const left = 1 - (now - since) / fadeMs;
      if (left <= 0) return lit.delete(key);
      const [column, row] = key.split(',').map(Number);
      paint.globalAlpha = left * left * 0.9;
      paint.fillRect(column * size + 1, row * size + 1, size - 2, size - 2);
    });
    paint.globalAlpha = 1;
  });
  return s.stop;
}
