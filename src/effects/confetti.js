import { sheet, stage, still } from './shared.js';

/** Confetti: every click throws a handful of paper that flutters down and fades. */
export function confetti(root, { count = 30, colors = ['#ff4d6d', '#ffd23f', '#3bceac', '#4d96ff', '#b66dff'], power = 9, gravity = 0.3, life = 1400 } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  const { paint, size } = sheet(s);
  let pieces = [];
  s.on('pointerdown', (event) => {
    const { x, y } = s.at(event);
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = power * (0.35 + Math.random() * 0.65);
      pieces.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - power * 0.35,
        turn: Math.random() * 6,
        spin: (Math.random() - 0.5) * 0.5,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        born: performance.now(),
        color: colors[index % colors.length],
      });
    }
  });
  s.loop((now) => {
    paint.clearRect(0, 0, size.w, size.h);
    pieces = pieces.filter((piece) => now - piece.born < life);
    pieces.forEach((piece) => {
      const age = (now - piece.born) / life;
      piece.vx *= 0.97;
      piece.vy = piece.vy * 0.97 + gravity;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.turn += piece.spin;
      paint.save();
      paint.translate(piece.x, piece.y);
      paint.rotate(piece.turn);
      // paper seen from the side is thin: it flips as it falls
      paint.scale(1, Math.cos(piece.turn * 2.3));
      paint.globalAlpha = age > 0.7 ? (1 - age) / 0.3 : 1;
      paint.fillStyle = piece.color;
      paint.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
      paint.restore();
    });
  });
  return s.stop;
}
