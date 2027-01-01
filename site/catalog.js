// What opensuite holds. The pages of the gallery, its index and its search are drawn from these lists.

export const PACKS = [
  { id: 'chrome', name: 'Chrome', swatch: 'linear-gradient(160deg, #fff, #c9ced8 30%, #5c616d 55%, #eef1f6 75%, #8d93a1)' },
  { id: 'gold', name: 'Gold', swatch: 'linear-gradient(160deg, #fff6d6, #f0c24b 30%, #7a4a08 55%, #ffe08a 75%, #c98f1c)' },
  { id: 'black', name: 'Black', swatch: 'linear-gradient(160deg, #aab0bd, #3a3e49 30%, #08080a 55%, #7b8190 75%, #1c1e24)' },
  { id: 'rose', name: 'Rose', swatch: 'linear-gradient(160deg, #fff0ec, #f0a9a4 30%, #7d3a44 55%, #ffd0c9 75%, #d88a8f)' },
  { id: 'holo', name: 'Holo', swatch: 'linear-gradient(160deg, #b8fff0, #8fa8ff 30%, #d77bff 55%, #ffb3d1 75%, #8cf5c8)' },
];

/** The other skins: the same seven states, each in a material of its own. The finest come first: they are what the home and the gallery open with. */
const SKINS = [
  ['gem', 'Gem', 'A cut ruby with large facets.'],
  ['fur', 'Fur', 'A purple monster, soft to the click.'],
  ['glass', 'Glass', 'Thick frosted glass with an aqua tint.'],
  ['lava', 'Lava', 'Cracked basalt with magma underneath.'],
  ['slime', 'Slime', 'Green goo that drips.'],
  ['balloon', 'Balloon', 'Pink foil balloons, creases and all.'],
  ['origami', 'Origami', 'Folded paper with sharp creases.'],
  ['wool', 'Wool', 'Crocheted in cream yarn with a red stripe.'],
  ['ice', 'Ice', 'Carved ice with cracks inside.'],
  ['gummy', 'Gummy', 'Red jelly candy, lit from behind.'],
  ['marble', 'Marble', 'White marble, like a statue.'],
  ['wood', 'Wood', 'Carved oak with the grain showing.'],
  ['clay', 'Clay', 'Hand-made plasticine, thumbprints included.'],
  ['neon', 'Neon', 'Pink and cyan tubes off a sign.'],
  ['robot', 'Robot', 'Steel plates, joints and bolts.'],
  ['circuit', 'Circuit', 'A printed circuit board with a red light.'],
  ['plastic', 'Plastic', 'A see-through purple shell with the circuits inside.'],
  ['patch', 'Patch', 'An embroidered patch in blue thread.'],
  ['tar', 'Tar', 'Glossy black goo that stretches.'],
  ['bones', 'Bones', 'A skeleton hand and an arrowhead of bone.'],
  ['pixel', 'Pixel', 'The cursor of an old computer, square by square.'],
  ['cardboard', 'Cardboard', 'Cut from a box, outlined in marker, held by tape.'],
  ['comic', 'Comic', 'A yellow sticker with ink outlines and halftone dots.'],
  ['doodle', 'Doodle', 'Drawn with a thick marker, in a hurry.'],
];

export const CURSOR_STATES = [
  { id: 'arrow', when: 'Everywhere else' },
  { id: 'pointer', when: 'Over links and buttons' },
  { id: 'press-1', when: 'Finger going down' },
  { id: 'press-2', when: 'Finger down' },
  { id: 'grab', when: 'Over what can be dragged' },
  { id: 'grabbing', when: 'While dragging' },
  { id: 'rude', when: 'A click on nothing, if you turn it on' },
];

const range = (key, label, min, max, step, value, about) => ({ key, label, min, max, step, value, about });

/** The cursors: what each is called and what to try on its stage. */
export const CURSORS = [
  {
    id: 'chrome',
    pack: 'chrome',
    name: 'Chrome',
    say: 'Polished metal, seven states.',
    blurb: 'The system cursor, recast in chrome. An arrow, a pointing hand whose finger goes down in two steps, an open hand that closes on a drag, and an answer for clicks on nothing. Comes in five metals.',
    hint: 'Hover the first button and press it. Drag the second. Then click on nothing.',
  },
  ...SKINS.map(([id, name, say]) => ({
    id,
    pack: id,
    name,
    say,
    blurb: `${say} The whole set of seven: an arrow, a pointing hand whose finger goes down in two steps, an open hand that closes on a drag, and an answer for clicks on nothing.`,
    hint: 'Hover the first button and press it. Drag the second. Then click on nothing.',
  })),
];

/** The cursor effects: what each is called, the component that runs it, what to try on its stage and what can be tuned. */
export const EFFECTS = [
  {
    id: 'trail',
    component: 'GhostTrail',
    group: 'Trails',
    name: 'Ghost trail',
    say: 'Move fast.',
    blurb: 'Copies of the cursor run after it, each one a little later, smaller and fainter than the one before.',
    hint: 'Sweep the mouse across the stage.',
    options: [range('count', 'Ghosts', 3, 16, 1, 9, 'How many copies follow the cursor.'), range('follow', 'Follow', 0.2, 0.7, 0.02, 0.42, 'How closely each copy keeps up with the one ahead. Lower is a longer tail.')],
  },
  {
    id: 'pixels',
    component: 'PixelTrail',
    group: 'Trails',
    name: 'Pixel trail',
    say: 'Draw with it.',
    blurb: 'The squares of a grid light up under the cursor and go out one by one.',
    hint: 'Sweep the mouse across the stage.',
    options: [range('size', 'Square', 12, 48, 2, 26, 'Side of one square, in pixels.'), range('fadeMs', 'Fade', 200, 1500, 50, 650, 'How long a square takes to go out, in milliseconds.')],
  },
  {
    id: 'comet',
    component: 'CometTrail',
    group: 'Trails',
    name: 'Comet',
    say: 'Draw with light.',
    blurb: 'A glowing line trails the cursor, thick and bright at the head, thin and of another colour at the tail.',
    hint: 'Sweep the mouse in curves.',
    options: [range('hue', 'Colour', 0, 360, 5, 185, 'Colour of the head, as a hue from 0 to 360.'), range('spread', 'Rainbow', 0, 300, 10, 150, 'How far the colour travels from head to tail.'), range('width', 'Width', 2, 16, 1, 7, 'Thickness at the head, in pixels.'), range('life', 'Tail', 150, 1200, 10, 420, 'How long the tail lasts behind the cursor, in milliseconds.')],
  },
  {
    id: 'stardust',
    component: 'StardustTrail',
    group: 'Trails',
    name: 'Stardust',
    say: 'Leave some sparkle.',
    blurb: 'The cursor sheds little stars that twinkle, fall and fade.',
    hint: 'Sweep the mouse across the stage.',
    options: [range('size', 'Size', 4, 20, 1, 11, 'Size of a star, in pixels.'), range('gravity', 'Gravity', 0, 0.4, 0.02, 0.1, 'How fast the stars fall.'), range('life', 'Life', 300, 2000, 50, 900, 'How long a star lasts, in milliseconds.')],
  },
  {
    id: 'bubbles',
    component: 'BubbleTrail',
    group: 'Trails',
    name: 'Bubbles',
    say: 'Blow some bubbles.',
    blurb: 'Soap bubbles leave the cursor, wobble upward as they grow, and pop.',
    hint: 'Move slowly, then fast.',
    options: [range('size', 'Size', 8, 36, 1, 16, 'Radius of a full-grown bubble, in pixels.'), range('life', 'Life', 500, 3000, 100, 1500, 'How long a bubble lasts, in milliseconds.')],
  },
  {
    id: 'textTrail',
    component: 'TextTrail',
    group: 'Trails',
    name: 'Text trail',
    say: 'Words in tow.',
    blurb: 'The letters of a phrase follow the cursor in single file, along the very path it took.',
    hint: 'Draw a loop with the mouse.',
    options: [range('size', 'Size', 10, 28, 1, 15, 'Size of the letters, in pixels.'), range('gap', 'Spacing', 8, 24, 1, 12, 'Distance between two letters along the path.'), range('hue', 'Colour', 0, 360, 5, 300, 'Colour of the first letter, as a hue.')],
  },
  {
    id: 'spotlight',
    component: 'Spotlight',
    group: 'Light',
    name: 'Spotlight',
    say: 'Light it up.',
    blurb: 'A pool of light follows the cursor and shows what is under it.',
    hint: 'Move slowly over the words and the button.',
    options: [range('radius', 'Radius', 120, 400, 10, 240, 'How far the light reaches, in pixels.'), range('follow', 'Follow', 0.05, 0.5, 0.01, 0.18, 'How quickly the light catches up with the cursor.')],
  },
  {
    id: 'flashlight',
    component: 'Flashlight',
    group: 'Light',
    name: 'Flashlight',
    say: 'Find the button.',
    blurb: 'The stage goes dark and the cursor is the only light: what it points at is all there is to see.',
    hint: 'Look for the button in the dark.',
    options: [range('radius', 'Radius', 60, 320, 10, 150, 'How far the light reaches, in pixels.'), range('dark', 'Darkness', 0.4, 1, 0.02, 0.9, 'How dark the rest of the stage gets.')],
  },
  {
    id: 'ring',
    component: 'RingCursor',
    group: 'Followers',
    name: 'Ring',
    say: 'It opens for buttons.',
    blurb: 'A chrome ring runs after the cursor, opens over what can be clicked and closes on a press.',
    hint: 'Hover a button, then press it.',
    options: [range('size', 'Size', 20, 70, 2, 38, 'Width of the ring at rest, in pixels.'), range('grow', 'Grow', 1, 3, 0.1, 1.9, 'How much it opens over what can be clicked.'), range('follow', 'Follow', 0.08, 0.5, 0.01, 0.2, 'How quickly it catches up with the cursor.')],
  },
  {
    id: 'invert',
    component: 'InvertCursor',
    group: 'Followers',
    name: 'Invert',
    say: 'Black turns white.',
    blurb: 'A disc under the cursor turns every colour it passes over into its opposite, and swells over what can be clicked.',
    hint: 'Pass over the words and the button.',
    options: [range('size', 'Size', 40, 160, 4, 84, 'Width of the disc, in pixels.'), range('grow', 'Grow', 1, 2.5, 0.1, 1.7, 'How much it swells over what can be clicked.')],
  },
  {
    id: 'target',
    component: 'TargetCursor',
    group: 'Followers',
    name: 'Target',
    say: 'Locks on.',
    blurb: 'Four corners travel with the cursor and lock onto whatever can be clicked, taking its size.',
    hint: 'Go to the button, then away from it.',
    options: [range('idle', 'Idle size', 16, 48, 2, 26, 'Side of the square around a free cursor, in pixels.'), range('gap', 'Gap', 0, 16, 1, 7, 'Space left around what it locks onto.'), range('arm', 'Corner', 6, 18, 1, 10, 'Length of each corner.')],
  },
  {
    id: 'label',
    component: 'LabelCursor',
    group: 'Followers',
    name: 'Label',
    say: 'It says what a click does.',
    blurb: 'Over anything that carries a data-cursor-label attribute, the cursor shows its words on a chrome tag.',
    hint: 'Hover the button.',
    options: [range('follow', 'Follow', 0.1, 0.6, 0.02, 0.3, 'How quickly the tag catches up with the cursor.')],
  },
  {
    id: 'blob',
    component: 'BlobCursor',
    group: 'Followers',
    name: 'Blob',
    say: 'Lava lamp.',
    blurb: 'Three drops chase the cursor at different paces and melt into one another, like lava in a lamp.',
    hint: 'Move, stop, move again.',
    options: [range('size', 'Size', 24, 90, 2, 48, 'Width of the largest drop, in pixels.'), range('follow', 'Follow', 0.08, 0.5, 0.02, 0.26, 'How quickly the first drop catches up.')],
  },
  {
    id: 'jelly',
    component: 'JellyCursor',
    group: 'Followers',
    name: 'Jelly',
    say: 'Squash and stretch.',
    blurb: 'A soft dot chases the cursor and stretches in the direction it runs, the faster the longer.',
    hint: 'Flick the mouse from side to side.',
    options: [range('size', 'Size', 12, 60, 2, 28, 'Width of the dot, in pixels.'), range('follow', 'Follow', 0.08, 0.5, 0.02, 0.2, 'How quickly it catches up with the cursor.'), range('stretch', 'Stretch', 0, 0.08, 0.005, 0.035, 'How much speed lengthens it.')],
  },
  {
    id: 'crosshair',
    component: 'CrosshairCursor',
    group: 'Followers',
    name: 'Crosshair',
    say: 'Measure everything.',
    blurb: 'Two hairlines cross the whole stage at the cursor, with its coordinates beside it, like a drawing tool.',
    hint: 'Move to a corner of the stage.',
    options: [range('gap', 'Gap', 0, 40, 2, 16, 'Clear space around the cursor, in pixels.')],
  },
  {
    id: 'dots',
    component: 'DotGrid',
    group: 'Fields',
    name: 'Dot grid',
    say: 'Stir the dots.',
    blurb: 'A field of dots that swell, light up and step aside wherever the cursor passes.',
    hint: 'Move slowly across the stage.',
    options: [range('gap', 'Spacing', 14, 44, 2, 24, 'Distance between two dots, in pixels.'), range('radius', 'Reach', 60, 300, 10, 130, 'How far the cursor is felt.'), range('hue', 'Colour', 0, 360, 5, 265, 'Colour of the lit dots, as a hue.'), range('push', 'Push', 0, 24, 1, 9, 'How far the dots step aside.')],
  },
  {
    id: 'compass',
    component: 'CompassField',
    group: 'Fields',
    name: 'Compass',
    say: 'All eyes on you.',
    blurb: 'A field of needles that all turn to point at the cursor, brighter the nearer they are.',
    hint: 'Circle around the stage.',
    options: [range('gap', 'Spacing', 20, 60, 2, 34, 'Distance between two needles, in pixels.'), range('length', 'Length', 6, 30, 1, 16, 'Length of a needle.'), range('hue', 'Colour', 0, 360, 5, 160, 'Colour of the far needles, as a hue.')],
  },
  {
    id: 'sparks',
    component: 'ClickSparks',
    group: 'Clicks',
    name: 'Sparks',
    say: 'Click anywhere.',
    blurb: 'Short strokes fly out of every click, like a pen flicked on paper.',
    hint: 'Click the stage, the button, anything.',
    options: [range('count', 'Strokes', 4, 16, 1, 8, 'How many strokes fly out.'), range('reach', 'Reach', 16, 80, 2, 36, 'How far they travel, in pixels.'), range('ms', 'Time', 250, 1000, 10, 520, 'How long the flight lasts, in milliseconds.')],
  },
  {
    id: 'ripple',
    component: 'ClickRipple',
    group: 'Clicks',
    name: 'Ripple',
    say: 'Click anywhere.',
    blurb: 'Chrome rings spread from every click, one after the other, and thin out as they go.',
    hint: 'Click the stage, the button, anything.',
    options: [range('rings', 'Rings', 1, 5, 1, 3, 'How many rings a click sends out.'), range('size', 'Size', 80, 320, 10, 170, 'Width of a ring at its widest, in pixels.'), range('ms', 'Time', 400, 1600, 50, 900, 'How long a ring lasts, in milliseconds.')],
  },
  {
    id: 'confetti',
    component: 'ClickConfetti',
    group: 'Clicks',
    name: 'Confetti',
    say: 'Click to celebrate.',
    blurb: 'Every click throws a handful of paper that flutters down and fades.',
    hint: 'Click the stage, the button, anything.',
    options: [range('count', 'Pieces', 8, 80, 2, 30, 'How many pieces a click throws.'), range('power', 'Power', 3, 18, 1, 9, 'How hard they are thrown.'), range('gravity', 'Gravity', 0.05, 0.8, 0.05, 0.3, 'How fast they fall.')],
  },
  {
    id: 'magnet',
    component: 'Magnet',
    group: 'Hover',
    name: 'Magnet',
    say: 'Buttons come to you.',
    blurb: 'What can be clicked leans toward the cursor while it is over it, and springs back when it leaves.',
    hint: 'Move around inside the button.',
    options: [range('pull', 'Pull', 0.1, 0.8, 0.05, 0.35, 'Share of the distance from its middle that the button travels.'), range('max', 'Limit', 4, 40, 1, 16, 'The farthest it can go, in pixels.')],
  },
  {
    id: 'tilt',
    component: 'Tilt',
    group: 'Hover',
    name: 'Tilt',
    say: 'It leans in.',
    blurb: 'What is marked with data-tilt leans under the cursor like a card on a fingertip: the side the cursor is on goes down.',
    hint: 'Move around over the button.',
    options: [range('degrees', 'Degrees', 2, 24, 1, 10, 'How far it leans at its edge.'), range('lift', 'Lift', 1, 1.1, 0.01, 1.03, 'How much it grows while it leans.')],
  },
];

/** The voice orbs: what each is made of and how it behaves in its four states. */
export const ORBS = [
  { id: 'glass', name: 'Glass', say: "A marble with a twist inside.", blurb: "A clear glass marble with a cat's-eye twist of three colours inside. The twist turns slowly at rest, thins out to listen, wrings itself while it thinks and opens wide with every syllable." },
  { id: 'lacquer', name: 'Lacquer', say: "One drop of blue paint.", blurb: "A ball of wet blue lacquer that holds the lights of the room. It dimples toward you to listen and sends rings across its skin when it speaks." },
  { id: 'chrome', name: 'Chrome', say: "A mirror you can talk to.", blurb: "Liquid chrome: it mirrors a studio that is not there, with a horizon and two coloured cards. The reflections slide as it thinks and ripple as it speaks." },
  { id: 'foil', name: 'Foil', say: "A sweet in its wrapper.", blurb: "Crimson foil with fine creases that catch the light. The creases crawl while it thinks and shiver with the voice." },
  { id: 'mochi', name: 'Mochi', say: "Soft, dusted with flour.", blurb: "A pink rice cake, matte and dusted. It sags a little at rest, perks up to listen and squashes like dough on every syllable." },
  { id: 'holo', name: 'Holo', say: "Colours that move when it does.", blurb: "Holographic film over a dark ball: a band of colour sweeps across it at every syllable, and a scan line travels down it while it thinks." },
  { id: 'aurora', name: 'Aurora', say: "Made of light alone.", blurb: "No surface at all: bands of northern light inside a glow. It dims and closes a bright ring around itself to listen, and the halo punches out with the voice." },
  { id: 'frost', name: 'Frost', say: "A lamp behind frosted glass.", blurb: "Frosted glass with a lamp inside. The lamp drifts at rest, comes forward to listen, circles while it thinks and beats with the voice." },
  { id: 'jelly', name: 'Jelly', say: "Wobbles, obviously.", blurb: "Green jelly with a dark heart, bright edges and a few bubbles caught inside. It wobbles after every move and never quite settles." },
  { id: 'bubble', name: 'Bubble', say: "Soap, about to pop.", blurb: "A soap bubble: almost nothing in the middle, colours running on the film. The film runs faster while it thinks and the bubble swings between flat and tall as it speaks." },
  { id: 'candy', name: 'Candy', say: "A striped boiled sweet.", blurb: "A boiled sweet with pink and white stripes. The stripes turn lazily, spin up while it thinks and twist with the voice." },
  { id: 'lava', name: 'Lava', say: "A lamp from the seventies.", blurb: "Hot drops that melt into each other and pull apart again. They gather to listen, churn while it thinks and push out one after the other when it speaks." },
  { id: 'stardust', name: 'Stardust', say: "A ball of sparkles.", blurb: "Hundreds of sparkles holding the shape of a ball. They twinkle at rest, wind into spiral arms while it thinks and burst outward with the voice." },
  { id: 'rings', name: 'Rings', say: "An atom, more or less.", blurb: "Three rings of light around a bright core. They become a breathing target to listen, tumble like an atom while it thinks and pulse outward when it speaks." },
  { id: 'disco', name: 'Disco', say: "A mirror ball.", blurb: "Little mirrors with dark grout between them. It turns one mirror per beat while it thinks, and the lights flash on every syllable." },
  { id: 'spikes', name: 'Spikes', say: "Red, and it bristles.", blurb: "A red ball of rounded spikes. They lie low to listen, wave around while it thinks and stand up in rings from the front as it speaks." },
  { id: 'ferro', name: 'Ferro', say: "Magnetic fluid.", blurb: "Black ferrofluid pulled into spikes by a magnet you cannot see. The spikes reach toward you to listen and rise and fall with the voice." },
  { id: 'beads', name: 'Beads', say: "A cluster of honey pearls.", blurb: "Over a hundred amber beads, lit from inside like honey. The ones facing you swell to listen, a wave runs round while it thinks and ripples spread from the front when it speaks." },
  { id: 'cloud', name: 'Cloud', say: "Weather with opinions.", blurb: "A cartoon cloud with a flat base. It pulls itself together to listen, turns into a storm with lightning while it thinks and billows from bottom to top as it speaks." },
  { id: 'fur', name: 'Fur', say: "A pink pompom.", blurb: "Thousands of pink hairs that trail behind every move. The fur settles to listen, swirls while it thinks and puffs up with the voice." },
  { id: 'urchin', name: 'Urchin', say: "Pale spines, dark tips.", blurb: "A sea urchin with thick pale spines that end dark. A slow wave runs through them at rest, and they flare with every syllable." },
  { id: 'buddy', name: 'Buddy', say: "The one with a face.", blurb: "A yellow ball with two eyes, cheeks and a mouth. It blinks at every change, looks around while it thinks and moves its mouth with the voice." },
  { id: 'saturn', name: 'Saturn', say: "A planet with a ring of crumbs.", blurb: "A striped planet inside a ring of crumbs. The ring tilts to listen, speeds up while it thinks and jumps like a level meter when it speaks." },
  { id: 'voxel', name: 'Voxel', say: "Built from little cubes.", blurb: "A ball built from glossy plastic cubes, coloured by layer. Layers make quarter turns like a puzzle while it thinks, and columns jump like a level meter when it speaks." },
];
// shown from the last made to the first: the newest designs lead
ORBS.reverse();

export const ORB_STATES = [
  { id: 'idle', when: 'Nothing is happening: it floats, sighs, looks around' },
  { id: 'listening', when: 'The person is talking: it leans in and follows their voice' },
  { id: 'thinking', when: 'The answer is on its way: it turns something over' },
  { id: 'speaking', when: 'The assistant is talking: it moves with every syllable' },
];

/** The loading spinners: what each one draws. `accent` names the one detail that takes a second colour, where there is one. */
export const SPINNERS = [
  { id: 'eyes', name: 'Eyes', say: 'Someone is looking into it.', blurb: 'Two eyes look round the room while you wait, and blink once a lap.', accent: 'the pupils' },
  { id: 'sprout', name: 'Sprout', say: 'It is growing.', blurb: 'A sprout comes out of the ground, opens two leaves, sways a little and goes back under to start again.', accent: 'the leaves' },
  { id: 'hourglass', name: 'Hourglass', say: 'The oldest way to wait.', blurb: 'The sand runs down; when the top is empty the glass turns over.', accent: 'the sand' },
  { id: 'orbit', name: 'Orbit', say: 'A moon on its round.', blurb: 'A moon goes round its planet, behind it and then in front, smaller when it is far.', accent: 'the moon' },
  { id: 'puzzle', name: 'Puzzle', say: 'One tile at a time.', blurb: 'A sliding puzzle: eight tiles go round the one in the middle, which never moves.', accent: 'the tile in the middle' },
  { id: 'cradle', name: 'Cradle', say: 'Click, clack.', blurb: "Newton's cradle: the ball at one end leaves, and the ball at the other end answers.", accent: 'the two balls that swing' },
  { id: 'plane', name: 'Paper plane', say: 'On its way.', blurb: 'A paper plane flies a loop. The dashes it leaves behind stay where they are and fade.', accent: 'the plane' },
  { id: 'tumble', name: 'Tumble', say: 'Rolling along.', blurb: 'A square rolls corner over corner: it tips slowly, lands, and rests before the next.' },
  { id: 'phases', name: 'Phases', say: 'Give it a night.', blurb: 'The moon fills and empties. When it is dark, three stars come out.' },
  { id: 'cup', name: 'Cup', say: 'Time for a sip.', blurb: 'A cup that is still hot, with puffs of steam climbing off it.' },
  { id: 'snake', name: 'Snake', say: 'Eight bits of patience.', blurb: 'A pixel snake winds across a small board, after the one pixel it wants.', accent: 'the pixel it is after' },
  { id: 'tally', name: 'Tally', say: 'Counting the wait.', blurb: 'Four strokes are drawn one by one, a fifth goes across them, and the count starts again.', accent: 'the fifth stroke' },
  { id: 'goo', name: 'Goo', say: 'Sticky.', blurb: 'Three drops go round a bigger one, pulling away and never quite letting go.' },
  { id: 'metronome', name: 'Metronome', say: 'Keeps the time.', blurb: 'A metronome swings, slow and even, with its weight on the arm.', accent: 'the weight' },
  { id: 'gears', name: 'Gears', say: 'Something is working.', blurb: 'Two gears turn each other, teeth in teeth, the small one faster.', accent: 'the small gear' },
  { id: 'scribble', name: 'Scribble', say: 'Thinking with a pen.', blurb: 'A pen scribbles a ring in two rounds, then rubs it out from where it began.' },
  { id: 'knot', name: 'Knot', say: 'A line that chases itself.', blurb: 'A stroke runs along a three-leaf knot and never catches its own tail.', accent: 'the stroke' },
  { id: 'drop', name: 'Drop', say: 'Drip.', blurb: 'A drop falls, and the water answers in three rings that widen and fade.', accent: 'the drop' },
  { id: 'liquid', name: 'Liquid', say: 'Filling up.', blurb: 'A glass fills to the top, the water never quite still, and empties.', accent: 'the water' },
  { id: 'helix', name: 'Helix', say: 'Two strands, turning.', blurb: 'Two strands of beads turn around each other, the near ones larger and brighter.', accent: 'one of the strands' },
  { id: 'morph', name: 'Morph', say: 'One shape, then the next.', blurb: 'A circle becomes a square, a triangle, a pentagon and a circle again, turning all the while.' },
  { id: 'braille', name: 'Braille', say: 'Straight from the terminal.', blurb: 'The spinner of a command line, drawn large: the eight dots of a braille letter light up in a round.' },
  { id: 'wave', name: 'Pendulum wave', say: 'Out of step, then in.', blurb: 'Seven pendulums, each a little faster than the one before: they drift into waves and line up again every thirteen seconds.' },
  { id: 'bounce', name: 'Bounce', say: 'Boing.', blurb: 'A ball bounces: it flattens when it lands and stretches when it is fast.', accent: 'the ball' },
];

/** The families of the library, in the order they are shown. A new family is one more entry here, a folder in src/ and a page in site/. */
export const FAMILIES = [
  { id: 'cursors', name: 'Cursors', count: CURSORS.length, unit: 'sets, seven states each', say: 'Custom cursors in 25 materials, from chrome to clay, slime and pixels. Every one is a full set of seven states.' },
  { id: 'effects', name: 'Cursor effects', count: EFFECTS.length, unit: 'they work with any cursor', say: 'The cursor moves that good sites keep reinventing, rebuilt our way: trails, followers, lights, fields and clicks.' },
  { id: 'orbs', name: 'Voice orbs', count: ORBS.length, unit: 'designs, four states each', say: 'Balls of real stuff for voice assistants: glass, fur, jelly, light. Each one shows when it is idle, listening, thinking or speaking.' },
  { id: 'spinners', name: 'Loading spinners', count: SPINNERS.length, unit: 'drawings, any size, any colour', say: 'Not one more ring that turns: an hourglass, a moon on its round, a pair of eyes. Small drawings that say wait, in the colour of your text.' },
];

export const EFFECT_GROUPS = [...new Set(EFFECTS.map((spec) => spec.group))];

/** The order they are shown in: the ones nothing else looks like come first, the moves every site already has come last. */
const EFFECT_ORDER = [
  'flashlight',
  'invert',
  'textTrail',
  'blob',
  'compass',
  'target',
  'dots',
  'bubbles',
  'comet',
  'pixels',
  'crosshair',
  'jelly',
  'confetti',
  'stardust',
  'trail',
  'spotlight',
  'magnet',
  'tilt',
  'ring',
  'label',
  'sparks',
  'ripple',
];
EFFECTS.sort((one, other) => EFFECT_ORDER.indexOf(one.id) - EFFECT_ORDER.indexOf(other.id));

/**
 * What becomes of the cursor on the stage of an effect.
 * 'none': the effect is the pointer (a ring, a light, a crosshair), so the cursor is hidden.
 * 'rest': the cursor steps aside while it moves and comes back when it stops, because the effect leaves no mark where the pointer rests.
 * Left out: the cursor stays, because the effect answers to it (copies of it, a label hung on it, a click, a thing that leans toward it).
 */
const EFFECT_CURSOR = {
  pixels: 'rest',
  comet: 'rest',
  stardust: 'rest',
  bubbles: 'rest',
  textTrail: 'none',
  spotlight: 'none',
  flashlight: 'none',
  ring: 'none',
  invert: 'none',
  target: 'none',
  blob: 'none',
  jelly: 'none',
  crosshair: 'none',
  dots: 'none',
  compass: 'none',
};

/** The effects that need a thing of their own on the page (words to show, a card that leans, a field to stir): they stay on their stage. The others can be tried on the whole site. */
const EFFECT_NEEDS_A_THING = ['label', 'tilt', 'dots', 'compass'];

EFFECTS.forEach((spec) => {
  spec.cursor = EFFECT_CURSOR[spec.id];
  spec.sitewide = !EFFECT_NEEDS_A_THING.includes(spec.id);
});

const entry = (family, spec, group) => ({
  family,
  id: spec.id,
  name: spec.name,
  say: spec.say,
  group,
  href: `#${family}/${spec.id}`,
  // what the search reads: the name first, then everything else that is written about it
  words: [spec.name, spec.id, spec.component, group, spec.say, spec.blurb].filter(Boolean).join(' ').toLowerCase(),
});

/** Every component of every family, in the order of the index. */
export const ITEMS = [
  ...CURSORS.map((spec) => entry('cursors', spec, 'Cursor')),
  ...EFFECTS.map((spec) => entry('effects', spec, spec.group)),
  ...ORBS.map((spec) => entry('orbs', spec, 'Voice orb')),
  ...SPINNERS.map((spec) => entry('spinners', spec, 'Loading spinner')),
];

export const LISTS = { cursors: CURSORS, effects: EFFECTS, orbs: ORBS, spinners: SPINNERS };
