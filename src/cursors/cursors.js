/** What wears the pointing hand. The stylesheet is built from this same list: see build.mjs. */
export const POINTER =
  'a[href], button, summary, select, label[for], [role="button"], [role="link"], [role="tab"], input[type="button"], input[type="submit"], input[type="reset"], input[type="checkbox"], input[type="radio"], input[type="range"], .cursor-pointer';
/** What wears the open hand, and the closed one while it is held. */
export const GRAB = '[draggable="true"], .cursor-grab';
/** Where a click is expected even though no hand shows: a click there is not a click on nothing. */
const BUSY = `${POINTER}, ${GRAB}, input, textarea, [contenteditable], canvas, video, audio, iframe`;

/** Each step of the press, and the least time the finger stays down: a quick click would not be seen otherwise. */
const STEP_MS = 45;
const DOWN_MS = 120;
/** How long the answer to a click on nothing stays after the button comes up. */
const RUDE_MS = 500;

const STATES_TO_WARM = ['press-1', 'press-2', 'grabbing', 'rude'];

/**
 * Puts a cursor pack on the page and adds what a stylesheet alone cannot do: the finger that goes down in two steps,
 * the hand that stays closed for the whole drag, and, if asked, an answer to a click on nothing.
 * The stylesheet of the pack must be on the page. Returns how to change pack and how to stop.
 */
export function cursors(pack = 'chrome', { root = document.documentElement, press = true, rude = false } = {}) {
  root.dataset.cursors = pack;
  root.dataset.cursorsJs = '';

  // a browser fetches the picture of a cursor only when something wears it, and shows the one of the system meanwhile:
  // these, never seen, wear the ones a click needs
  const warm = document.createElement('span');
  warm.setAttribute('aria-hidden', 'true');
  warm.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;pointer-events:none';
  warm.append(
    ...STATES_TO_WARM.map((state) => {
      const worn = document.createElement('i');
      worn.style.cssText = 'position:absolute;width:0;height:0';
      // the stylesheet gives it its cursor, not a style written here: a picture named in a stylesheet is found from where that file is,
      // and a bundler may keep the pictures beside it, where the page itself would not look
      worn.dataset.cursorsWarm = state;
      return worn;
    }),
  );
  root.append(warm);

  let timers = [];
  let rudeTimer = 0;
  let since = 0;
  const wait = () => {
    timers.forEach((timer) => clearTimeout(timer));
    timers = [];
  };
  const later = (step, ms) => {
    timers.push(
      setTimeout(() => {
        if (step) root.dataset.cursorsPress = step;
        else delete root.dataset.cursorsPress;
      }, ms),
    );
  };
  const inside = (event) => (event.target instanceof Element && root.contains(event.target) ? event.target : null);

  const onDown = (event) => {
    const target = inside(event);
    if (!target || event.button !== 0) return;
    if (target.closest(GRAB)) {
      root.dataset.cursorsHold = 'grabbing';
    } else if (press && target.closest(POINTER)) {
      wait();
      since = event.timeStamp;
      root.dataset.cursorsPress = '1';
      later('2', STEP_MS);
    } else if (rude && !target.closest(BUSY)) {
      clearTimeout(rudeTimer);
      root.dataset.cursorsHold = 'rude';
    }
  };
  const onUp = (event) => {
    if (root.dataset.cursorsHold === 'grabbing') delete root.dataset.cursorsHold;
    if (root.dataset.cursorsHold === 'rude') {
      clearTimeout(rudeTimer);
      rudeTimer = setTimeout(() => delete root.dataset.cursorsHold, RUDE_MS);
    }
    if (!root.dataset.cursorsPress) return;
    const rest = Math.max(0, DOWN_MS - (event.timeStamp - since));
    if (!rest) wait();
    later('1', rest);
    later(null, rest + STEP_MS);
  };

  const ends = ['pointerup', 'pointercancel', 'dragend', 'blur'];
  window.addEventListener('pointerdown', onDown, { passive: true });
  ends.forEach((name) => window.addEventListener(name, onUp, { passive: true }));

  return {
    /** Changes pack: the name of one whose stylesheet is on the page. */
    set(name) {
      root.dataset.cursors = name;
    },
    /** Turns the answer to a click on nothing on or off. */
    rude(on) {
      rude = on;
    },
    /** Takes everything away: the system cursors come back. */
    destroy() {
      wait();
      clearTimeout(rudeTimer);
      window.removeEventListener('pointerdown', onDown);
      ends.forEach((name) => window.removeEventListener(name, onUp));
      warm.remove();
      ['cursors', 'cursorsJs', 'cursorsPress', 'cursorsHold'].forEach((key) => delete root.dataset[key]);
    },
  };
}

export default cursors;
