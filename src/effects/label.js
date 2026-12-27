import { CHROME, stage } from './shared.js';

/** Label: over anything that carries the attribute, the cursor shows its words on a chrome tag. */
export function label(root, { attribute = 'data-cursor-label', offset = [18, 22], follow = 0.3 } = {}) {
  const s = stage(root);
  const tag = s.add(
    'span',
    `position:absolute;left:0;top:0;padding:6px 12px;border-radius:999px;font:600 12px/1 system-ui, sans-serif;letter-spacing:.02em;white-space:nowrap;color:#0b0c10;background:${CHROME};box-shadow:0 6px 18px rgba(0,0,0,.45), inset 0 0 0 1px rgba(255,255,255,.6);opacity:0;transition:opacity .18s;will-change:transform`,
  );
  let aim = null;
  let x = 0;
  let y = 0;
  let scale = 0.6;
  let shown = false;
  s.on('pointermove', (event) => {
    if (!aim) ({ x, y } = s.at(event));
    aim = s.at(event);
    const words = event.target instanceof Element ? event.target.closest(`[${attribute}]`)?.getAttribute(attribute) : '';
    shown = Boolean(words);
    if (words) tag.textContent = words;
    tag.style.opacity = shown ? 1 : 0;
  });
  s.on('pointerleave', () => {
    aim = null;
    shown = false;
    tag.style.opacity = 0;
  });
  s.loop(() => {
    if (!aim) return;
    x += (aim.x - x) * follow;
    y += (aim.y - y) * follow;
    scale += ((shown ? 1 : 0.6) - scale) * 0.25;
    tag.style.transform = `translate(${x + offset[0]}px, ${y + offset[1]}px) scale(${scale})`;
    tag.style.transformOrigin = '0 0';
  });
  return s.stop;
}
