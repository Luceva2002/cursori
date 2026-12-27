import { CLICKABLE, still } from './shared.js';

const within = (value, limit) => Math.max(-limit, Math.min(limit, value));

/** Magnet: what can be clicked leans toward the cursor while it is over it, and springs back when it leaves. */
export function magnet(root = document.body, { selector = CLICKABLE, pull = 0.35, max = 16 } = {}) {
  if (still()) return () => {};
  let held = null;
  const release = () => {
    if (held) held.style.translate = '';
    held = null;
  };
  const onMove = (event) => {
    const button = event.target instanceof Element ? event.target.closest(selector) : null;
    if (button !== held) release();
    if (!button) return;
    const box = button.getBoundingClientRect();
    // measured from where the button rests, not from where the pull has taken it
    const [dx, dy] = (button.style.translate || '0px 0px').split(' ').map(parseFloat);
    const x = within((event.clientX - (box.left - dx + box.width / 2)) * pull, max);
    const y = within((event.clientY - (box.top - (dy || 0) + box.height / 2)) * pull, max);
    if (!button.style.transition.includes('translate')) button.style.transition = `${button.style.transition ? `${button.style.transition}, ` : ''}translate .25s cubic-bezier(0.16, 1, 0.3, 1)`;
    button.style.translate = `${x}px ${y}px`;
    held = button;
  };
  root.addEventListener('pointermove', onMove, { passive: true });
  root.addEventListener('pointerleave', release, { passive: true });
  return () => {
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', release);
    release();
  };
}
