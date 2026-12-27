import { still } from './shared.js';

const within = (value, limit) => Math.max(-limit, Math.min(limit, value));

/** Tilt: what is marked leans under the cursor like a card on a fingertip: the side the cursor is on goes down. */
export function tilt(root = document.body, { selector = '[data-tilt]', degrees = 10, lift = 1.03 } = {}) {
  if (still()) return () => {};
  let leaning = null;
  const straighten = () => {
    if (leaning) {
      leaning.style.rotate = '';
      leaning.style.scale = '';
    }
    leaning = null;
  };
  const onMove = (event) => {
    const card = event.target instanceof Element ? event.target.closest(selector) : null;
    if (card !== leaning) straighten();
    if (!card) return;
    const box = card.getBoundingClientRect();
    const x = within((event.clientX - box.left) / box.width - 0.5, 0.5) * 2;
    const y = within((event.clientY - box.top) / box.height - 0.5, 0.5) * 2;
    if (!card.style.transition.includes('rotate')) card.style.transition = `${card.style.transition ? `${card.style.transition}, ` : ''}rotate .2s ease-out, scale .2s ease-out`;
    // one turn around the axis that lies across the way to the cursor
    card.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * degrees}deg`;
    card.style.scale = lift;
    leaning = card;
  };
  root.addEventListener('pointermove', onMove, { passive: true });
  root.addEventListener('pointerleave', straighten, { passive: true });
  return () => {
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', straighten);
    straighten();
  };
}
