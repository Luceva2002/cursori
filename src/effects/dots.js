import { sheet, stage } from './shared.js';

/** Dot grid: a field of dots that swell, light up and step aside wherever the cursor passes. */
export function dots(root, { gap = 24, radius = 130, hue = 265, spread = 90, push = 9 } = {}) {
  const s = stage(root, { under: true });
  const { paint, size } = sheet(s);
  let aim = null;
  let x = 0;
  let y = 0;
  let force = 0;
  s.on('pointermove', (event) => {
    if (!aim) ({ x, y } = s.at(event));
    aim = s.at(event);
  });
  s.on('pointerleave', () => (aim = null));
  s.loop(() => {
    if (aim) {
      x += (aim.x - x) * 0.25;
      y += (aim.y - y) * 0.25;
    }
    force += ((aim ? 1 : 0) - force) * 0.12;
    paint.clearRect(0, 0, size.w, size.h);
    for (let gx = gap / 2; gx < size.w; gx += gap) {
      for (let gy = gap / 2; gy < size.h; gy += gap) {
        const dx = gx - x;
        const dy = gy - y;
        const far = Math.hypot(dx, dy);
        const near = force * Math.max(0, 1 - far / radius) ** 2;
        const away = far ? (near * push) / far : 0;
        paint.fillStyle = near > 0.01 ? `hsl(${hue + near * spread} 100% ${62 + near * 12}% / ${0.25 + near * 0.75})` : 'rgba(255, 255, 255, 0.2)';
        paint.beginPath();
        paint.arc(gx + dx * away, gy + dy * away, 1.3 + near * 5, 0, Math.PI * 2);
        paint.fill();
      }
    }
  });
  return s.stop;
}
