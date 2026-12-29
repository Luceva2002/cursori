import * as library from '../src/index.js';
import SPOTS from '../dist/packs.js';

const PACKS = [
  { id: 'chrome', name: 'Chrome', swatch: 'linear-gradient(160deg, #fff, #c9ced8 30%, #5c616d 55%, #eef1f6 75%, #8d93a1)' },
  { id: 'gold', name: 'Gold', swatch: 'linear-gradient(160deg, #fff6d6, #f0c24b 30%, #7a4a08 55%, #ffe08a 75%, #c98f1c)' },
  { id: 'black', name: 'Black', swatch: 'linear-gradient(160deg, #aab0bd, #3a3e49 30%, #08080a 55%, #7b8190 75%, #1c1e24)' },
  { id: 'rose', name: 'Rose', swatch: 'linear-gradient(160deg, #fff0ec, #f0a9a4 30%, #7d3a44 55%, #ffd0c9 75%, #d88a8f)' },
  { id: 'holo', name: 'Holo', swatch: 'linear-gradient(160deg, #b8fff0, #8fa8ff 30%, #d77bff 55%, #ffb3d1 75%, #8cf5c8)' },
];

/** The other skins: the same seven states, each in a material of its own. */
const SKINS = [
  ['clay', 'Clay', 'Hand-made plasticine, thumbprints included.'],
  ['glass', 'Glass', 'Thick frosted glass with an aqua tint.'],
  ['pixel', 'Pixel', 'The cursor of an old computer, square by square.'],
  ['neon', 'Neon', 'Pink and cyan tubes off a sign.'],
  ['comic', 'Comic', 'A yellow sticker with ink outlines and halftone dots.'],
  ['balloon', 'Balloon', 'Pink foil balloons, creases and all.'],
  ['fur', 'Fur', 'A purple monster, soft to the click.'],
  ['slime', 'Slime', 'Green goo that drips.'],
  ['bones', 'Bones', 'A skeleton hand and an arrowhead of bone.'],
  ['doodle', 'Doodle', 'Drawn with a thick marker, in a hurry.'],
  ['lava', 'Lava', 'Cracked basalt with magma underneath.'],
  ['robot', 'Robot', 'Steel plates, joints and bolts.'],
  ['gummy', 'Gummy', 'Red jelly candy, lit from behind.'],
  ['wood', 'Wood', 'Carved oak with the grain showing.'],
  ['ice', 'Ice', 'Carved ice with cracks inside.'],
  ['wool', 'Wool', 'Crocheted in cream yarn with a red stripe.'],
  ['origami', 'Origami', 'Folded paper with sharp creases.'],
  ['tar', 'Tar', 'Glossy black goo that stretches.'],
  ['plastic', 'Plastic', 'A see-through purple shell with the circuits inside.'],
  ['cardboard', 'Cardboard', 'Cut from a box, outlined in marker, held by tape.'],
  ['patch', 'Patch', 'An embroidered patch in blue thread.'],
  ['marble', 'Marble', 'White marble, like a statue.'],
  ['circuit', 'Circuit', 'A printed circuit board with a red light.'],
  ['gem', 'Gem', 'A cut ruby with large facets.'],
];

const STATES = [
  { id: 'arrow', when: 'Everywhere else' },
  { id: 'pointer', when: 'Over links and buttons' },
  { id: 'press-1', when: 'Finger going down' },
  { id: 'press-2', when: 'Finger down' },
  { id: 'grab', when: 'Over what can be dragged' },
  { id: 'grabbing', when: 'While dragging' },
  { id: 'rude', when: 'A click on nothing, if you turn it on' },
];

const range = (key, label, min, max, step, value, about) => ({ key, label, min, max, step, value, about });

/** Every cursor of the library: what it is called, what to try on its stage and what can be tuned. */
const LIST = [
  {
    id: 'chrome',
    pack: 'chrome',
    group: 'Cursors',
    name: 'Chrome',
    say: 'Polished metal, seven states.',
    blurb: 'The system cursor, recast in chrome. An arrow, a pointing hand whose finger goes down in two steps, an open hand that closes on a drag, and an answer for clicks on nothing. Comes in five metals.',
    hint: 'Hover the buttons, press one, drag the square.',
    source: 'src/cursors.js',
  },
  ...SKINS.map(([id, name, say]) => ({
    id,
    pack: id,
    group: 'Cursors',
    name,
    say,
    blurb: `${say} The whole set of seven: an arrow, a pointing hand whose finger goes down in two steps, an open hand that closes on a drag, and an answer for clicks on nothing.`,
    hint: 'Hover the buttons, press one, drag the square.',
    source: 'src/cursors.js',
  })),
  {
    id: 'trail',
    group: 'Trails',
    name: 'Ghost trail',
    say: 'Move fast.',
    blurb: 'Copies of the cursor run after it, each one a little later, smaller and fainter than the one before.',
    hint: 'Sweep the mouse across the stage.',
    options: [range('count', 'Ghosts', 3, 16, 1, 9, 'How many copies follow the cursor.'), range('follow', 'Follow', 0.2, 0.7, 0.02, 0.42, 'How closely each copy keeps up with the one ahead. Lower is a longer tail.')],
  },
  {
    id: 'pixels',
    group: 'Trails',
    name: 'Pixel trail',
    say: 'Draw with it.',
    blurb: 'The squares of a grid light up under the cursor and go out one by one.',
    hint: 'Sweep the mouse across the stage.',
    options: [range('size', 'Square', 12, 48, 2, 26, 'Side of one square, in pixels.'), range('fadeMs', 'Fade', 200, 1500, 50, 650, 'How long a square takes to go out, in milliseconds.')],
  },
  {
    id: 'comet',
    group: 'Trails',
    name: 'Comet',
    say: 'Draw with light.',
    blurb: 'A glowing line trails the cursor, thick and bright at the head, thin and of another colour at the tail.',
    hint: 'Sweep the mouse in curves.',
    options: [range('hue', 'Colour', 0, 360, 5, 185, 'Colour of the head, as a hue from 0 to 360.'), range('spread', 'Rainbow', 0, 300, 10, 150, 'How far the colour travels from head to tail.'), range('width', 'Width', 2, 16, 1, 7, 'Thickness at the head, in pixels.'), range('life', 'Tail', 150, 1200, 10, 420, 'How long the tail lasts behind the cursor, in milliseconds.')],
  },
  {
    id: 'stardust',
    group: 'Trails',
    name: 'Stardust',
    say: 'Leave some sparkle.',
    blurb: 'The cursor sheds little stars that twinkle, fall and fade.',
    hint: 'Sweep the mouse across the stage.',
    options: [range('size', 'Size', 4, 20, 1, 11, 'Size of a star, in pixels.'), range('gravity', 'Gravity', 0, 0.4, 0.02, 0.1, 'How fast the stars fall.'), range('life', 'Life', 300, 2000, 50, 900, 'How long a star lasts, in milliseconds.')],
  },
  {
    id: 'bubbles',
    group: 'Trails',
    name: 'Bubbles',
    say: 'Blow some bubbles.',
    blurb: 'Soap bubbles leave the cursor, wobble upward as they grow, and pop.',
    hint: 'Move slowly, then fast.',
    options: [range('size', 'Size', 8, 36, 1, 16, 'Radius of a full-grown bubble, in pixels.'), range('life', 'Life', 500, 3000, 100, 1500, 'How long a bubble lasts, in milliseconds.')],
  },
  {
    id: 'textTrail',
    group: 'Trails',
    name: 'Text trail',
    say: 'Words in tow.',
    blurb: 'The letters of a phrase follow the cursor in single file, along the very path it took.',
    hint: 'Draw a loop with the mouse.',
    options: [range('size', 'Size', 10, 28, 1, 15, 'Size of the letters, in pixels.'), range('gap', 'Spacing', 8, 24, 1, 12, 'Distance between two letters along the path.'), range('hue', 'Colour', 0, 360, 5, 300, 'Colour of the first letter, as a hue.')],
  },
  {
    id: 'spotlight',
    group: 'Light',
    name: 'Spotlight',
    say: 'Light it up.',
    blurb: 'A pool of light follows the cursor and shows what is under it.',
    hint: 'Move slowly over the grid and the card.',
    options: [range('radius', 'Radius', 120, 400, 10, 240, 'How far the light reaches, in pixels.'), range('follow', 'Follow', 0.05, 0.5, 0.01, 0.18, 'How quickly the light catches up with the cursor.')],
  },
  {
    id: 'flashlight',
    group: 'Light',
    name: 'Flashlight',
    say: 'Find the button.',
    blurb: 'The stage goes dark and the cursor is the only light: what it points at is all there is to see.',
    hint: 'Look for the card and the square in the dark.',
    options: [range('radius', 'Radius', 60, 320, 10, 150, 'How far the light reaches, in pixels.'), range('dark', 'Darkness', 0.4, 1, 0.02, 0.9, 'How dark the rest of the stage gets.')],
  },
  {
    id: 'ring',
    group: 'Followers',
    name: 'Ring',
    say: 'It opens for buttons.',
    blurb: 'A chrome ring runs after the cursor, opens over what can be clicked and closes on a press.',
    hint: 'Hover a button, then press it.',
    options: [range('size', 'Size', 20, 70, 2, 38, 'Width of the ring at rest, in pixels.'), range('grow', 'Grow', 1, 3, 0.1, 1.9, 'How much it opens over what can be clicked.'), range('follow', 'Follow', 0.08, 0.5, 0.01, 0.2, 'How quickly it catches up with the cursor.')],
  },
  {
    id: 'invert',
    group: 'Followers',
    name: 'Invert',
    say: 'Black turns white.',
    blurb: 'A disc under the cursor turns every colour it passes over into its opposite, and swells over what can be clicked.',
    hint: 'Pass over the words and the chrome button.',
    options: [range('size', 'Size', 40, 160, 4, 84, 'Width of the disc, in pixels.'), range('grow', 'Grow', 1, 2.5, 0.1, 1.7, 'How much it swells over what can be clicked.')],
  },
  {
    id: 'target',
    group: 'Followers',
    name: 'Target',
    say: 'Locks on.',
    blurb: 'Four corners travel with the cursor and lock onto whatever can be clicked, taking its size.',
    hint: 'Go from one button to the other, then to the card.',
    options: [range('idle', 'Idle size', 16, 48, 2, 26, 'Side of the square around a free cursor, in pixels.'), range('gap', 'Gap', 0, 16, 1, 7, 'Space left around what it locks onto.'), range('arm', 'Corner', 6, 18, 1, 10, 'Length of each corner.')],
  },
  {
    id: 'label',
    group: 'Followers',
    name: 'Label',
    say: 'It says what a click does.',
    blurb: 'Over anything that carries a data-cursor-label attribute, the cursor shows its words on a chrome tag.',
    hint: 'Hover the button, the card and the square.',
    options: [range('follow', 'Follow', 0.1, 0.6, 0.02, 0.3, 'How quickly the tag catches up with the cursor.')],
  },
  {
    id: 'blob',
    group: 'Followers',
    name: 'Blob',
    say: 'Lava lamp.',
    blurb: 'Three drops chase the cursor at different paces and melt into one another, like lava in a lamp.',
    hint: 'Move, stop, move again.',
    options: [range('size', 'Size', 24, 90, 2, 48, 'Width of the largest drop, in pixels.'), range('follow', 'Follow', 0.08, 0.5, 0.02, 0.26, 'How quickly the first drop catches up.')],
  },
  {
    id: 'jelly',
    group: 'Followers',
    name: 'Jelly',
    say: 'Squash and stretch.',
    blurb: 'A soft dot chases the cursor and stretches in the direction it runs, the faster the longer.',
    hint: 'Flick the mouse from side to side.',
    options: [range('size', 'Size', 12, 60, 2, 28, 'Width of the dot, in pixels.'), range('follow', 'Follow', 0.08, 0.5, 0.02, 0.2, 'How quickly it catches up with the cursor.'), range('stretch', 'Stretch', 0, 0.08, 0.005, 0.035, 'How much speed lengthens it.')],
  },
  {
    id: 'crosshair',
    group: 'Followers',
    name: 'Crosshair',
    say: 'Measure everything.',
    blurb: 'Two hairlines cross the whole stage at the cursor, with its coordinates beside it, like a drawing tool.',
    hint: 'Move to a corner of the card.',
    options: [range('gap', 'Gap', 0, 40, 2, 16, 'Clear space around the cursor, in pixels.')],
  },
  {
    id: 'dots',
    group: 'Fields',
    name: 'Dot grid',
    say: 'Stir the dots.',
    blurb: 'A field of dots that swell, light up and step aside wherever the cursor passes.',
    hint: 'Move slowly across the stage.',
    options: [range('gap', 'Spacing', 14, 44, 2, 24, 'Distance between two dots, in pixels.'), range('radius', 'Reach', 60, 300, 10, 130, 'How far the cursor is felt.'), range('hue', 'Colour', 0, 360, 5, 265, 'Colour of the lit dots, as a hue.'), range('push', 'Push', 0, 24, 1, 9, 'How far the dots step aside.')],
  },
  {
    id: 'compass',
    group: 'Fields',
    name: 'Compass',
    say: 'All eyes on you.',
    blurb: 'A field of needles that all turn to point at the cursor, brighter the nearer they are.',
    hint: 'Circle around the stage.',
    options: [range('gap', 'Spacing', 20, 60, 2, 34, 'Distance between two needles, in pixels.'), range('length', 'Length', 6, 30, 1, 16, 'Length of a needle.'), range('hue', 'Colour', 0, 360, 5, 160, 'Colour of the far needles, as a hue.')],
  },
  {
    id: 'sparks',
    group: 'Clicks',
    name: 'Sparks',
    say: 'Click anywhere.',
    blurb: 'Short strokes fly out of every click, like a pen flicked on paper.',
    hint: 'Click the stage, the buttons, anything.',
    options: [range('count', 'Strokes', 4, 16, 1, 8, 'How many strokes fly out.'), range('reach', 'Reach', 16, 80, 2, 36, 'How far they travel, in pixels.'), range('ms', 'Time', 250, 1000, 10, 520, 'How long the flight lasts, in milliseconds.')],
  },
  {
    id: 'ripple',
    group: 'Clicks',
    name: 'Ripple',
    say: 'Click anywhere.',
    blurb: 'Chrome rings spread from every click, one after the other, and thin out as they go.',
    hint: 'Click the stage, the buttons, anything.',
    options: [range('rings', 'Rings', 1, 5, 1, 3, 'How many rings a click sends out.'), range('size', 'Size', 80, 320, 10, 170, 'Width of a ring at its widest, in pixels.'), range('ms', 'Time', 400, 1600, 50, 900, 'How long a ring lasts, in milliseconds.')],
  },
  {
    id: 'confetti',
    group: 'Clicks',
    name: 'Confetti',
    say: 'Click to celebrate.',
    blurb: 'Every click throws a handful of paper that flutters down and fades.',
    hint: 'Click the stage, the buttons, anything.',
    options: [range('count', 'Pieces', 8, 80, 2, 30, 'How many pieces a click throws.'), range('power', 'Power', 3, 18, 1, 9, 'How hard they are thrown.'), range('gravity', 'Gravity', 0.05, 0.8, 0.05, 0.3, 'How fast they fall.')],
  },
  {
    id: 'magnet',
    group: 'Hover',
    name: 'Magnet',
    say: 'Buttons come to you.',
    blurb: 'What can be clicked leans toward the cursor while it is over it, and springs back when it leaves.',
    hint: 'Move around inside a button.',
    options: [range('pull', 'Pull', 0.1, 0.8, 0.05, 0.35, 'Share of the distance from its middle that the button travels.'), range('max', 'Limit', 4, 40, 1, 16, 'The farthest it can go, in pixels.')],
  },
  {
    id: 'tilt',
    group: 'Hover',
    name: 'Tilt',
    say: 'Cards lean in.',
    blurb: 'What is marked with data-tilt leans under the cursor like a card on a fingertip: the side the cursor is on goes down.',
    hint: 'Move around over the card.',
    options: [range('degrees', 'Degrees', 2, 24, 1, 10, 'How far it leans at its edge.'), range('lift', 'Lift', 1, 1.1, 0.01, 1.03, 'How much it grows while it leans.')],
  },
];

const side = document.getElementById('side');
const main = document.getElementById('main');
const metals = document.getElementById('metals');

/** What the visitor has chosen. Lives for the visit only. */
const chosen = { pack: 'chrome', press: true, rude: false, values: {} };
const skin = library.cursors(chosen.pack, { press: chosen.press, rude: chosen.rude });
let stops = [];

const valuesOf = (spec) => (chosen.values[spec.id] ??= Object.fromEntries((spec.options ?? []).map((option) => [option.key, option.value])));
const picture = (state, pack = chosen.pack) => `packs/${pack}/${state}@2x.png`;
const isMetal = (pack) => PACKS.some((metal) => metal.id === pack);
/** The skin a page shows: its own, or for the chrome page the metal that was picked. */
const packOf = (spec) => (spec.pack === 'chrome' && isMetal(chosen.pack) ? chosen.pack : spec.pack);
const escape = (text) => text.replace(/[&<>]/g, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[sign]);

/** Starts an effect on a stage with the values chosen for it. The trail wears the arrow of the chosen metal. */
const start = (spec, stage) => {
  if (spec.pack) {
    // the stage wears the skin of its page, whatever the rest of the site wears
    const worn = library.cursors(packOf(spec), { root: stage, press: chosen.press, rude: chosen.rude });
    return () => worn.destroy();
  }
  const extra = spec.id === 'trail' ? { image: picture('arrow') } : {};
  return library[spec.id](stage, { ...valuesOf(spec), ...extra });
};

const clear = () => {
  stops.forEach((stop) => stop());
  stops = [];
};

/* ---- the code a page shows ---- */

const changed = (spec) =>
  (spec.options ?? [])
    .filter((option) => valuesOf(spec)[option.key] !== option.value)
    .map((option) => `${option.key}: ${valuesOf(spec)[option.key]}`)
    .join(', ');

const usage = (spec) => {
  if (spec.pack) {
    const pack = packOf(spec);
    const options = [!chosen.press && 'press: false', chosen.rude && 'rude: true'].filter(Boolean).join(', ');
    return `import 'cursori/${pack}.css';
import { cursors } from 'cursori';

const skin = cursors('${pack}'${options ? `, { ${options} }` : ''});

// later
skin.set('${pack === 'gold' ? 'clay' : 'gold'}'); // another skin: its stylesheet must be on the page
skin.destroy(); // the system cursors come back

// no script at all: add the stylesheet and <html data-cursors="${pack}">`;
  }
  const set = changed(spec);
  return `import { ${spec.id} } from 'cursori';

// on the whole page: pass an element first to keep it inside one
const stop = ${spec.id}(${set ? `document.body, { ${set} }` : ''});

// later, to take it away
stop();

// in React the effect cleans up after itself
useEffect(() => ${spec.id}(${set ? `ref.current, { ${set} }` : 'ref.current'}), []);`;
};

const codeBlock = (id, text) => `<div class="code"><button class="copy" type="button" data-copy="${id}">Copy</button><pre id="${id}">${escape(text)}</pre></div>`;

/* ---- what is on a stage ---- */

const scene = (spec) => `
  <div class="stage" id="stage">
    <div class="stage-copy">
      <p>${spec.say}</p>
      <div class="row">
        <button class="btn btn-metal" type="button" id="press" data-cursor-label="Press">Press me</button>
        <button class="btn" type="button" data-cursor-label="Hover">Hover me</button>
      </div>
      <p class="stage-hint">${spec.hint}</p>
    </div>
    <div class="stage-things">
      <div class="plate cursor-pointer" data-tilt data-cursor-label="Open" role="button" tabindex="0">
        <div><b>A card</b><br /><span>leans, locks, labels</span></div>
        <i></i>
      </div>
      <div class="puck cursor-grab" id="puck" data-cursor-label="Drag">drag</div>
    </div>
  </div>`;

const mini = () =>
  `<div class="mini"><button class="btn btn-metal" type="button" data-cursor-label="Press">Button</button><div class="tile cursor-pointer" data-tilt data-cursor-label="Open"><i></i></div></div>`;

const HAND = 'a[href], button, .cursor-pointer, [role="button"]';
/** The cursors that answer a click: on their stage the cursor that moves by itself also clicks. */
const CLICKERS = ['sparks', 'ripple', 'ring', 'confetti'];
const QUIET = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH = matchMedia('(hover: none)').matches;

/**
 * A cursor that moves by itself over a stage, so the effect is seen before anyone touches it, and on a phone too.
 * It gives way to the real one as soon as that comes in. Returns how to stop it.
 */
const autoplay = (stage, spec, phase = 0) => {
  if (QUIET) return () => {};
  const ghost = document.createElement('img');
  ghost.alt = '';
  ghost.style.cssText = 'position:absolute;left:0;top:0;width:40px;height:40px;pointer-events:none;z-index:2147483001;will-change:transform';
  ghost.src = picture('arrow', spec.pack ? packOf(spec) : chosen.pack);
  stage.append(ghost);
  let frame = 0;
  let away = true; // the real cursor is somewhere else
  let seen = false;
  let wearing = '';
  let nextClick = 1.2;
  let downUntil = 0;
  const born = performance.now();
  const watcher = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
  watcher.observe(stage);
  // what the page does with real clicks, the cursors of the site included, must not hear these
  const hush = (event) => !event.isTrusted && event.stopPropagation();
  const enter = (event) => event.isTrusted && ((away = false), (ghost.style.opacity = 0));
  const leave = (event) => event.isTrusted && ((away = true), (ghost.style.opacity = 1));
  stage.addEventListener('pointerdown', hush);
  stage.addEventListener('pointerenter', enter);
  stage.addEventListener('pointerleave', leave);
  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    if (!away || !seen) return;
    const box = stage.getBoundingClientRect();
    const t = (now - born) / 1000 + phase;
    const x = box.width / 2 + box.width * 0.34 * Math.sin(t * 0.9);
    const y = box.height / 2 + box.height * 0.24 * Math.sin(t * 1.9 + 0.6);
    const under = document.elementFromPoint(box.left + x, box.top + y);
    const target = under && stage.contains(under) ? under : stage;
    const where = { bubbles: true, clientX: box.left + x, clientY: box.top + y, pointerType: 'mouse', button: 0 };
    target.dispatchEvent(new PointerEvent('pointermove', where));
    if ((spec.pack || CLICKERS.includes(spec.id)) && t > nextClick) {
      nextClick = t + 1.3;
      downUntil = t + 0.16;
      target.dispatchEvent(new PointerEvent('pointerdown', where));
      setTimeout(() => window.dispatchEvent(new PointerEvent('pointerup', where)), 160);
    }
    const state = target.closest(HAND) ? (t < downUntil ? 'press-2' : 'pointer') : 'arrow';
    const pack = spec.pack ? packOf(spec) : chosen.pack;
    if (wearing !== state + pack) {
      wearing = state + pack;
      ghost.src = picture(state, pack);
    }
    const [hotX, hotY] = SPOTS[pack][state];
    ghost.style.transform = `translate(${x - hotX}px, ${y - hotY}px)`;
  };
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    watcher.disconnect();
    stage.removeEventListener('pointerdown', hush);
    stage.removeEventListener('pointerenter', enter);
    stage.removeEventListener('pointerleave', leave);
    ghost.remove();
  };
};

/** The square on a stage follows the mouse while it is held, and stays inside the stage. */
const draggable = (puck, stage) => {
  let from = null;
  let at = { x: 0, y: 0 };
  puck.addEventListener('pointerdown', (event) => {
    puck.setPointerCapture(event.pointerId);
    from = { x: event.clientX - at.x, y: event.clientY - at.y };
  });
  puck.addEventListener('pointermove', (event) => {
    if (!from) return;
    const room = stage.getBoundingClientRect();
    const box = puck.getBoundingClientRect();
    const want = { x: event.clientX - from.x, y: event.clientY - from.y };
    at = {
      x: Math.max(at.x + room.left - box.left + 8, Math.min(at.x + room.right - box.right - 8, want.x)),
      y: Math.max(at.y + room.top - box.top + 8, Math.min(at.y + room.bottom - box.bottom - 8, want.y)),
    };
    puck.style.translate = `${at.x}px ${at.y}px`;
  });
  ['pointerup', 'pointercancel'].forEach((name) => puck.addEventListener(name, () => (from = null)));
};

/* ---- pages ---- */

const SHOWN = ['arrow', 'pointer', 'grab', 'grabbing'];

const skinCard = (spec) => `
        <article class="card card-skin">
          <a class="stage skin-stage" href="#${spec.id}" data-cursors="${spec.pack}" aria-label="${spec.name} cursor">
            ${SHOWN.map((state) => `<img src="${picture(state, spec.pack)}" alt="" loading="lazy" />`).join('')}
          </a>
          <div class="card-foot">
            <a href="#${spec.id}">${spec.name}</a>
            <button class="wear" type="button" data-wear="${spec.pack}" aria-pressed="${chosen.pack === spec.pack}">${chosen.pack === spec.pack ? 'Wearing' : 'Wear it'}</button>
            <p>${spec.say}</p>
          </div>
        </article>`;

const effectCard = (spec) => `
        <article class="card">
          <div class="stage" data-try="${spec.id}">${mini(spec)}</div>
          <div class="card-foot">
            <a href="#${spec.id}">${spec.name}</a><span>${spec.group}</span>
            <p>${spec.blurb.split('. ')[0].replace(/\.$/, '')}.</p>
          </div>
        </article>`;

const gallery = () => {
  const skins = LIST.filter((spec) => spec.pack);
  const effects = LIST.filter((spec) => !spec.pack);
  main.innerHTML = `
    <div class="head">
      <p class="crumb">All cursors</p>
      <h1>${skins.length} cursors, <em>${effects.length} effects</em>.</h1>
      <p class="lede">Custom cursors in ${skins.length} materials, from chrome to clay, slime and pixels, and the cursor moves that good sites keep reinventing, rebuilt our way. Every cursor is a full set of seven states, every effect a small script with no dependencies. Hover a card to try its cursor, wear it on the whole site, open it to copy the code.</p>
    </div>
    <h2 class="shelf" id="shelf-cursors">Cursors <span>${skins.length} sets, seven states each</span></h2>
    <div class="grid grid-skins">${skins.map(skinCard).join('')}</div>
    <h2 class="shelf" id="shelf-effects">Effects <span>${effects.length}, they work with any cursor</span></h2>
    <div class="grid">${effects.map(effectCard).join('')}</div>`;
  main.querySelectorAll('[data-try]').forEach((stage, index) => {
    const spec = LIST.find((item) => item.id === stage.dataset.try);
    stops.push(start(spec, stage), autoplay(stage, spec, index * 0.8));
  });
};

const control = (spec, option) => `
  <label class="control" for="opt-${option.key}">
    <span>${option.label}</span><output id="out-${option.key}">${valuesOf(spec)[option.key]}</output>
    <input type="range" id="opt-${option.key}" data-key="${option.key}" min="${option.min}" max="${option.max}" step="${option.step}" value="${valuesOf(spec)[option.key]}" />
  </label>`;

const skinControls = (spec) => `
  ${
    spec.pack === 'chrome'
      ? `<label class="control" for="opt-pack"><span>Metal</span>
    <select id="opt-pack">${PACKS.map((pack) => `<option value="${pack.id}"${pack.id === packOf(spec) ? ' selected' : ''}>${pack.name}</option>`).join('')}</select>
  </label>`
      : ''
  }
  <div class="control"><span>On the whole site</span><button class="wear" type="button" data-wear="${packOf(spec)}" aria-pressed="${chosen.pack === packOf(spec)}">${chosen.pack === packOf(spec) ? 'Wearing' : 'Wear it'}</button></div>
  <label class="control" for="opt-press"><span>Finger goes down in two steps</span><input type="checkbox" id="opt-press"${chosen.press ? ' checked' : ''} /></label>
  <label class="control" for="opt-rude"><span>Answer a click on nothing</span><input type="checkbox" id="opt-rude"${chosen.rude ? ' checked' : ''} /></label>`;

const optionsTable = (spec) => {
  const rows =
    spec.pack
      ? [
          ['pack', "'chrome'", `The skin: ${LIST.filter((item) => item.pack).map((item) => item.id).join(', ')}, and the metals gold, black, rose and holo.`],
          ['root', 'the page', 'The element the cursors apply to.'],
          ['press', 'true', 'The finger of the hand goes down in two steps on a click.'],
          ['rude', 'false', 'A click on nothing changes the cursor for a moment.'],
        ]
      : spec.options.map((option) => [option.key, String(option.value), option.about]);
  return `<div class="table-wrap"><table><thead><tr><th>Option</th><th>Default</th><th>What it does</th></tr></thead><tbody>${rows
    .map((row) => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`)
    .join('')}</tbody></table></div>`;
};

const detail = (spec) => {
  main.innerHTML = `
    <div class="head">
      <p class="crumb">${spec.group}</p>
      <h1>${spec.name}</h1>
      <p class="lede">${spec.blurb}</p>
    </div>
    <div class="tabs" role="tablist">
      <button class="tab" type="button" role="tab" id="tab-preview" aria-selected="true" aria-controls="pane-preview">Preview</button>
      <button class="tab" type="button" role="tab" id="tab-code" aria-selected="false" aria-controls="pane-code">Code</button>
    </div>
    <div class="block" id="pane-preview" role="tabpanel" aria-labelledby="tab-preview">
      ${scene(spec)}
      ${
        spec.pack
          ? `<div class="states">${STATES.map((state) => `<div class="state"><img src="${picture(state.id, packOf(spec))}" alt="" /><b>${state.id}</b><span>${state.when}</span></div>`).join('')}</div>`
          : ''
      }
      <h3>Customize</h3>
      <div class="controls" id="controls">${spec.pack ? skinControls(spec) : spec.options.map((option) => control(spec, option)).join('')}</div>
      <h3>Usage</h3>
      ${codeBlock('usage', usage(spec))}
      <h3>Options</h3>
      ${optionsTable(spec)}
    </div>
    <div class="block" id="pane-code" role="tabpanel" aria-labelledby="tab-code" hidden>
      <p class="note">The package is not on npm yet. Until it is, copy this file into your project${spec.pack ? ', with the stylesheet and the drawings of the skin you want' : ' together with shared.js, the small helper it imports'}.</p>
      ${codeBlock('source', 'Loading the source…')}
    </div>`;

  const stage = document.getElementById('stage');
  let stop = start(spec, stage);
  stops.push(() => stop());
  if (TOUCH) stops.push(autoplay(stage, spec));
  draggable(document.getElementById('puck'), stage);

  let presses = 0;
  document.getElementById('press').addEventListener('click', (event) => {
    presses += 1;
    event.currentTarget.textContent = `Pressed ${presses}×`;
  });

  const refresh = () => {
    document.getElementById('usage').textContent = usage(spec);
  };
  document.getElementById('controls').addEventListener('input', (event) => {
    const input = event.target;
    if (input.id === 'opt-pack') return setPack(input.value);
    if (input.id === 'opt-press' || input.id === 'opt-rude') {
      chosen[input.id.slice(4)] = input.checked;
      // the two-step press is decided when the cursors start, so they start again
      skin.destroy();
      Object.assign(skin, library.cursors(chosen.pack, { press: chosen.press, rude: chosen.rude }));
      stop();
      stop = start(spec, stage);
      return refresh();
    }
    valuesOf(spec)[input.dataset.key] = Number(input.value);
    document.getElementById(`out-${input.dataset.key}`).textContent = input.value;
    stop();
    stop = start(spec, stage);
    refresh();
  });

  const tabs = { preview: document.getElementById('tab-preview'), code: document.getElementById('tab-code') };
  const show = async (name) => {
    Object.entries(tabs).forEach(([key, tab]) => {
      tab.setAttribute('aria-selected', String(key === name));
      document.getElementById(`pane-${key}`).hidden = key !== name;
    });
    const source = document.getElementById('source');
    if (name !== 'code' || source.dataset.loaded) return;
    try {
      source.textContent = await (await fetch(spec.source ?? `src/effects/${spec.id}.js`)).text();
      source.dataset.loaded = 'yes';
    } catch {
      source.textContent = 'The source could not be loaded here. Reload the page and try again.';
    }
  };
  tabs.preview.addEventListener('click', () => show('preview'));
  tabs.code.addEventListener('click', () => show('code'));
};

/* ---- the frame around the pages ---- */

const groups = [...new Set(LIST.map((spec) => spec.group))];
const current = () => LIST.find((spec) => spec.id === location.hash.slice(1));

const drawSide = () => {
  const here = current()?.id ?? 'all';
  const link = (id, name) => `<li><a href="#${id}"${id === here ? ' aria-current="page"' : ''}>${name}</a></li>`;
  side.innerHTML = `<section><h2>Start</h2><ul>${link('all', 'All cursors')}</ul></section>${groups
    .map((group) => `<section><h2>${group}</h2><ul>${LIST.filter((spec) => spec.group === group).map((spec) => link(spec.id, spec.name)).join('')}</ul></section>`)
    .join('')}`;
};

const drawMetals = () => {
  metals.innerHTML = PACKS.map(
    (pack) => `<button class="metal" type="button" style="--swatch:${pack.swatch}" aria-pressed="${pack.id === chosen.pack}" aria-label="${pack.name}" title="${pack.name}" data-pack="${pack.id}"></button>`,
  ).join('');
  // a skin that is not a metal shows next to them, with the way back to its page
  if (!isMetal(chosen.pack)) {
    const worn = LIST.find((spec) => spec.pack === chosen.pack);
    metals.insertAdjacentHTML('afterbegin', `<a class="wearing" href="#${worn.id}"><img src="${picture('arrow')}" alt="" />${worn.name}</a>`);
  }
};

const draw = () => {
  clear();
  drawSide();
  const spec = current();
  if (spec) detail(spec);
  else gallery();
};

function setPack(pack) {
  chosen.pack = pack;
  // the site keeps its metal look under a skin that is not a metal
  document.documentElement.dataset.metal = isMetal(pack) ? pack : 'chrome';
  skin.set(pack);
  drawMetals();
  draw();
}

metals.addEventListener('click', (event) => {
  const pack = event.target.closest('[data-pack]')?.dataset.pack;
  if (pack) setPack(pack);
});

main.addEventListener('click', async (event) => {
  const wear = event.target.closest('[data-wear]');
  if (wear) return setPack(chosen.pack === wear.dataset.wear ? 'chrome' : wear.dataset.wear);
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Select the text to copy';
  }
  setTimeout(() => (button.textContent = 'Copy'), 1600);
});

window.addEventListener('hashchange', () => {
  draw();
  window.scrollTo(0, 0);
});

drawMetals();
draw();
