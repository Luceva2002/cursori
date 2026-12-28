import { sheet, stage, still } from './shared.js';

/** Bubbles: soap bubbles leave the cursor, wobble upward as they grow, and pop. */
export function bubbles(root, { color = '#8fd8ff', size = 16, life = 1500, every = 20 } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  const { paint, size: room } = sheet(s);
  let all = [];
  let last = null;
  s.on('pointermove', (event) => {
    const now = s.at(event);
    if (last && Math.hypot(now.x - last.x, now.y - last.y) < every) return;
    last = now;
    all.push({ x: now.x, y: now.y, rise: 0.5 + Math.random() * 1.1, born: performance.now(), seed: Math.random() * 6, big: size * (0.45 + Math.random() * 0.8) });
  });
  s.on('pointerleave', () => (last = null));
  s.loop((now) => {
    paint.clearRect(0, 0, room.w, room.h);
    all = all.filter((bubble) => now - bubble.born < life);
    all.forEach((bubble) => {
      const age = (now - bubble.born) / life;
      bubble.y -= bubble.rise;
      bubble.x += Math.sin(now / 260 + bubble.seed) * 0.5;
      const radius = bubble.big * (0.35 + age * 0.65);
      paint.globalAlpha = age > 0.85 ? (1 - age) / 0.15 : 0.9;
      paint.strokeStyle = color;
      paint.lineWidth = 1.5;
      paint.beginPath();
      paint.arc(bubble.x, bubble.y, radius, 0, Math.PI * 2);
      paint.stroke();
      paint.fillStyle = `color-mix(in srgb, ${color} 14%, transparent)`;
      paint.fill();
      // the glint of light on its upper left
      paint.strokeStyle = '#ffffff';
      paint.beginPath();
      paint.arc(bubble.x, bubble.y, radius * 0.62, Math.PI * 1.1, Math.PI * 1.45);
      paint.stroke();
    });
    paint.globalAlpha = 1;
  });
  return s.stop;
}
