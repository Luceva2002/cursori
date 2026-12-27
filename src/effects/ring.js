import { CHROME, CLICKABLE, stage } from './shared.js';

/** Ring: a chrome ring runs after the cursor, opens over what can be clicked and closes on a press. */
export function ring(root, { size = 38, grow = 1.9, follow = 0.2, selector = CLICKABLE } = {}) {
  const s = stage(root);
  const hoop = s.add(
    'div',
    `position:absolute;left:0;top:0;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;padding:3px;opacity:0;transition:opacity .25s;will-change:transform;background:${CHROME};-webkit-mask:linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);filter:drop-shadow(0 2px 6px rgba(0,0,0,.45))`,
  );
  let aim = null;
  let x = 0;
  let y = 0;
  let scale = 1;
  let want = 1;
  let down = false;
  const judge = (event) => {
    const over = event.target instanceof Element && event.target.closest(selector);
    want = down ? 0.6 : over ? grow : 1;
  };
  s.on('pointermove', (event) => {
    if (!aim) ({ x, y } = s.at(event));
    aim = s.at(event);
    hoop.style.opacity = 1;
    judge(event);
  });
  s.on('pointerdown', (event) => {
    down = true;
    judge(event);
  });
  s.on('pointerup', (event) => {
    down = false;
    judge(event);
  }, window);
  s.on('pointerleave', () => {
    aim = null;
    hoop.style.opacity = 0;
  });
  s.loop(() => {
    if (!aim) return;
    x += (aim.x - x) * follow;
    y += (aim.y - y) * follow;
    scale += (want - scale) * 0.22;
    hoop.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  });
  return s.stop;
}
