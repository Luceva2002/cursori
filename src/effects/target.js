import { CLICKABLE, stage } from './shared.js';

/** Target: four corners travel with the cursor and lock onto whatever can be clicked, taking its size. */
export function target(root, { selector = CLICKABLE, idle = 26, gap = 7, arm = 10, color = '#e6e9ef', follow = 0.24 } = {}) {
  const s = stage(root);
  const corners = [
    ['top', 'left'],
    ['top', 'right'],
    ['bottom', 'right'],
    ['bottom', 'left'],
  ].map(([v, h]) =>
    s.add(
      'i',
      `position:absolute;left:0;top:0;width:${arm}px;height:${arm}px;margin:${-arm / 2}px 0 0 ${-arm / 2}px;opacity:0;transition:opacity .2s;will-change:transform;border-${v}:2px solid ${color};border-${h}:2px solid ${color};filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))`,
    ),
  );
  let aim = null;
  let locked = null;
  const now = { x: 0, y: 0, w: idle, h: idle };
  s.on('pointermove', (event) => {
    const first = !aim;
    aim = s.at(event);
    locked = event.target instanceof Element ? event.target.closest(selector) : null;
    if (first) Object.assign(now, { x: aim.x - idle / 2, y: aim.y - idle / 2 });
    corners.forEach((corner) => (corner.style.opacity = 1));
  });
  s.on('pointerleave', () => {
    aim = null;
    corners.forEach((corner) => (corner.style.opacity = 0));
  });
  s.loop(() => {
    if (!aim) return;
    const box = locked?.isConnected ? s.box(locked) : null;
    const want = box
      ? { x: box.x - gap, y: box.y - gap, w: box.w + gap * 2, h: box.h + gap * 2 }
      : { x: aim.x - idle / 2, y: aim.y - idle / 2, w: idle, h: idle };
    Object.keys(now).forEach((key) => (now[key] += (want[key] - now[key]) * follow));
    const inset = arm / 2;
    const places = [
      [now.x + inset, now.y + inset],
      [now.x + now.w - inset, now.y + inset],
      [now.x + now.w - inset, now.y + now.h - inset],
      [now.x + inset, now.y + now.h - inset],
    ];
    corners.forEach((corner, index) => (corner.style.transform = `translate(${places[index][0]}px, ${places[index][1]}px)`));
  });
  return s.stop;
}
