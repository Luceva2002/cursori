import { sheet, stage } from './shared.js';

/** Compass: a field of needles that all turn to point at the cursor, brighter the nearer they are. */
export function compass(root, { gap = 34, length = 16, hue = 160, radius = 260 } = {}) {
  const s = stage(root, { under: true });
  const { paint, size } = sheet(s);
  let aim = null;
  let x = 0;
  let y = 0;
  s.on('pointermove', (event) => {
    if (!aim) ({ x, y } = s.at(event));
    aim = s.at(event);
  });
  s.loop(() => {
    if (aim) {
      x += (aim.x - x) * 0.2;
      y += (aim.y - y) * 0.2;
    } else {
      // before the cursor has ever come, the needles look at the middle
      x = size.w / 2;
      y = size.h / 2;
    }
    paint.clearRect(0, 0, size.w, size.h);
    paint.lineCap = 'round';
    paint.lineWidth = 2;
    for (let gx = gap / 2; gx < size.w; gx += gap) {
      for (let gy = gap / 2; gy < size.h; gy += gap) {
        const angle = Math.atan2(y - gy, x - gx);
        const near = Math.max(0, 1 - Math.hypot(x - gx, y - gy) / radius);
        const half = (length / 2) * (0.6 + near * 0.4);
        paint.strokeStyle = `hsl(${hue + near * 60} 100% ${55 + near * 15}% / ${0.18 + near * 0.82})`;
        paint.beginPath();
        paint.moveTo(gx - Math.cos(angle) * half, gy - Math.sin(angle) * half);
        paint.lineTo(gx + Math.cos(angle) * half, gy + Math.sin(angle) * half);
        paint.stroke();
      }
    }
  });
  return s.stop;
}
