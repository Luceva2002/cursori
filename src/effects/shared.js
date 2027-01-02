/** True where the person asked for less motion: the effects that only move things stay off. */
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What a cursor effect usually leans on, when the page says nothing else. */
export const CLICKABLE = 'a[href], button, summary, [role="button"], .cursor-pointer';

/**
 * A see-through layer over `root` where an effect draws, with the pointer measured from its corner.
 * `root` is an element, or the whole page when left out. Everything it hands out is taken back by `stop`.
 * With `under`, the layer lies under what `root` holds instead: a field is a ground, and a button or a word stays in front of it.
 */
export function stage(root = document.body, { under = false } = {}) {
  const whole = root === document.body || root === document.documentElement;
  const host = whole ? document.body : root;
  if (!whole && getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = `position:${whole ? 'fixed' : 'absolute'};inset:0;overflow:hidden;pointer-events:none;z-index:${under ? -1 : 2147483000};border-radius:inherit`;
  // under its content but over its own ground: the element keeps the layer from sinking behind it
  if (under && !whole && getComputedStyle(host).isolation !== 'isolate') host.style.isolation = 'isolate';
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
    /** Something more to take back at `stop`. */
    undo(off) {
      undo.push(off);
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

/** A canvas that fills the layer of a stage, sharp on dense screens. Returns its 2D context and its size in CSS pixels, kept up to date. */
export function sheet(s) {
  const canvas = s.add('canvas', 'position:absolute;inset:0;width:100%;height:100%');
  const paint = canvas.getContext('2d');
  const size = { w: 0, h: 0 };
  const fit = () => {
    const box = s.layer.getBoundingClientRect();
    const dense = Math.min(2, devicePixelRatio || 1);
    size.w = box.width;
    size.h = box.height;
    canvas.width = Math.round(box.width * dense);
    canvas.height = Math.round(box.height * dense);
    paint.setTransform(dense, 0, 0, dense, 0, 0);
  };
  fit();
  const watcher = new ResizeObserver(fit);
  watcher.observe(s.layer);
  s.undo(() => watcher.disconnect());
  return { paint, size };
}
