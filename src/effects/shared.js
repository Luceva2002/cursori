/** True where the person asked for less motion: the effects that only move things stay off. */
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What a cursor effect usually leans on, when the page says nothing else. */
export const CLICKABLE = 'a[href], button, summary, [role="button"], .cursor-pointer';

/**
 * A see-through layer over `root` where an effect draws, with the pointer measured from its corner.
 * `root` is an element, or the whole page when left out. Everything it hands out is taken back by `stop`.
 */
export function stage(root = document.body) {
  const whole = root === document.body || root === document.documentElement;
  const host = whole ? document.body : root;
  if (!whole && getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = `position:${whole ? 'fixed' : 'absolute'};inset:0;overflow:hidden;pointer-events:none;z-index:2147483000;border-radius:inherit`;
  host.append(layer);
  const undo = [];
  let frame = 0;
  return {
    host,
    layer,
    /** Where a pointer event is, from the corner of the layer. */
    at(event) {
      const box = layer.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    },
    /** The box of an element, from the corner of the layer. */
    box(element) {
      const own = layer.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      return { x: box.left - own.left, y: box.top - own.top, w: box.width, h: box.height };
    },
    /** Adds a node to the layer and returns it. */
    add(tag, css) {
      const node = document.createElement(tag);
      node.style.cssText = css;
      layer.append(node);
      return node;
    },
    on(type, handler, target = host) {
      target.addEventListener(type, handler, { passive: true });
      undo.push(() => target.removeEventListener(type, handler));
    },
    /** Calls `step` on every frame until `stop`. */
    loop(step) {
      const tick = (now) => {
        step(now);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      undo.forEach((off) => off());
      layer.remove();
    },
  };
}

/** The look of polished metal, as a CSS background: light from above, a dark band, light again. */
export const CHROME = 'linear-gradient(160deg, #ffffff 0%, #c9ced8 22%, #5c616d 46%, #eef1f6 60%, #8d93a1 80%, #f7f8fb 100%)';
