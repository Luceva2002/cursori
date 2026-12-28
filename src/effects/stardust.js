import { sheet, stage, still } from './shared.js';

/** Stardust: the cursor sheds little stars that twinkle, fall and fade. */
export function stardust(root, { colors = ['#ffe45e', '#ff6fb5', '#7afcff', '#ffffff'], size = 11, gravity = 0.1, life = 900, every = 9 } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  const { paint, size: room } = sheet(s);
  let stars = [];
  let last = null;
  s.on('pointermove', (event) => {
    const now = s.at(event);
    if (last && Math.hypot(now.x - last.x, now.y - last.y) < every) return;
    last = now;
    stars.push({
      x: now.x,
      y: now.y,
      vx: (Math.random() - 0.5) * 1.6,
      vy: (Math.random() - 0.7) * 1.6,
      born: performance.now(),
      seed: Math.random() * 6,
      big: size * (0.5 + Math.random() * 0.7),
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  });
  s.on('pointerleave', () => (last = null));
  s.loop((now) => {
    paint.clearRect(0, 0, room.w, room.h);
    stars = stars.filter((star) => now - star.born < life);
    stars.forEach((star) => {
      const age = (now - star.born) / life;
      star.vy += gravity;
      star.x += star.vx;
      star.y += star.vy;
      const reach = star.big * (1 - age * 0.6) * (0.75 + 0.25 * Math.sin(now / 70 + star.seed));
      paint.globalAlpha = 1 - age;
      paint.fillStyle = star.color;
      paint.beginPath();
      // a star with four points: far, near, far, near… around its middle
      for (let corner = 0; corner < 8; corner += 1) {
        const angle = star.seed + (corner * Math.PI) / 4;
        const far = corner % 2 ? reach * 0.32 : reach;
        paint.lineTo(star.x + Math.cos(angle) * far, star.y + Math.sin(angle) * far);
      }
      paint.fill();
    });
    paint.globalAlpha = 1;
  });
  return s.stop;
}
