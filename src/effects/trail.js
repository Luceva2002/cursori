import { stage, still } from './shared.js';

const ARROW = new URL('../../packs/chrome/arrow@2x.png', import.meta.url).href;

/**
 * Ghost trail: copies of the cursor run after it, each one a little later, smaller and fainter than the one before.
 * `image` is the drawing of the cursor and `hotspot` its tip, in pixels of the drawing shown at `size`.
 */
export function trail(root, { count = 9, image = ARROW, size = 40, hotspot = [5, 3], follow = 0.42 } = {}) {
  if (still()) return () => {};
  const s = stage(root);
  const ghosts = Array.from({ length: count }, (_, index) => ({
    node: s.add('img', `position:absolute;left:0;top:0;width:${size}px;height:${size}px;opacity:0;will-change:transform`),
    x: 0,
    y: 0,
    fade: (1 - (index + 1) / (count + 1)) * 0.7,
    scale: 1 - (index / count) * 0.45,
  }));
  ghosts.forEach((ghost) => (ghost.node.src = image));
  let aim = null;
  s.on('pointermove', (event) => {
    const first = !aim;
    aim = s.at(event);
    if (first) ghosts.forEach((ghost) => Object.assign(ghost, aim));
  });
  s.on('pointerleave', () => (aim = null));
  s.loop(() => {
    let lead = aim;
    ghosts.forEach((ghost) => {
      if (lead) {
        ghost.x += (lead.x - ghost.x) * follow;
        ghost.y += (lead.y - ghost.y) * follow;
      }
      // a ghost that has caught up with the cursor hides under it
      const apart = aim ? Math.hypot(aim.x - ghost.x, aim.y - ghost.y) : 0;
      ghost.node.style.opacity = aim ? ghost.fade * Math.min(1, apart / 12) : 0;
      ghost.node.style.transform = `translate(${ghost.x - hotspot[0]}px, ${ghost.y - hotspot[1]}px) scale(${ghost.scale})`;
      ghost.node.style.transformOrigin = `${hotspot[0]}px ${hotspot[1]}px`;
      lead = ghost;
    });
  });
  return s.stop;
}
