import { sheet, stage, still } from './shared.js';

/** Comet: a glowing line trails the cursor, thick and bright at the head, thin and of another colour at the tail. */
export function comet(root, { hue = 185, spread = 150, width = 7, life = 420, glow = 16 } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  const { paint, size } = sheet(s);
  let points = [];
  s.on('pointermove', (event) => points.push({ ...s.at(event), born: performance.now() }));
  s.loop((now) => {
    paint.clearRect(0, 0, size.w, size.h);
    // a point of the path lasts a moment: so the tail is as long as the cursor is fast, and catches up when it rests
    points = points.filter((point) => now - point.born < life);
    if (points.length < 2) return;
    paint.lineCap = 'round';
    paint.globalCompositeOperation = 'lighter';
    paint.shadowBlur = glow;
    for (let index = 1; index < points.length; index += 1) {
      const near = index / points.length;
      paint.strokeStyle = `hsl(${hue + (1 - near) * spread} 100% 60% / ${near})`;
      paint.shadowColor = paint.strokeStyle;
      paint.lineWidth = Math.max(0.5, width * near);
      paint.beginPath();
      paint.moveTo(points[index - 1].x, points[index - 1].y);
      paint.lineTo(points[index].x, points[index].y);
      paint.stroke();
    }
    paint.globalCompositeOperation = 'source-over';
    paint.shadowBlur = 0;
  });
  return s.stop;
}
