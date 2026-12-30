# cursori

[![cursori in 15 seconds: every cursor and effect, one after the other](docs/cursori.gif)](docs/cursori.mp4)

Click the animation for the full video, with sound.

Cursors for the web: 25 custom cursors, from chrome to clay, slime and pixels, and 22 cursor effects. Each one is a small script with no dependencies.

Open `index.html` through a local server (`npm run dev`) to try every cursor, tune it and copy its code.

![The gallery: 25 cursors, 22 effects](docs/site.jpg)

## The cursors

![The twenty-four cursors after chrome, four states each](docs/cursors.jpg)

Every cursor is a set of seven states: `arrow`, `pointer`, `press-1`, `press-2`, `grab`, `grabbing`, `rude`.

- Chrome, in five metals: `chrome`, `gold`, `black`, `rose`, `holo`.
- Twenty-four more: `clay`, `glass`, `pixel`, `neon`, `comic`, `balloon`, `fur`, `slime`, `bones`, `doodle`, `lava`, `robot`, `gummy`, `wood`, `ice`, `wool`, `origami`, `tar`, `plastic`, `cardboard`, `patch`, `marble`, `circuit`, `gem`.

Each has its own stylesheet in `dist/`, named after it. The examples use chrome.

Stylesheet only:

```html
<link rel="stylesheet" href="dist/chrome.css" />
<html data-cursors="chrome">
```

With the script, the finger goes down in two steps, the hand stays closed for the whole drag and, if asked, a click on nothing gets an answer:

```js
import 'cursori/chrome.css';
import { cursors } from 'cursori';

const skin = cursors('chrome', { rude: true });
skin.set('gold');
skin.destroy();
```

Links, buttons and anything with the class `cursor-pointer` wear the hand. What has `draggable="true"` or the class `cursor-grab` wears the open hand.

## The effects

![Effect cards from the gallery: ghost trail, pixel trail, comet, stardust, bubbles, text trail](docs/effects.jpg)

In chrome: `trail`, `pixels`, `spotlight`, `ring`, `invert`, `target`, `label`, `sparks`, `ripple`, `magnet`, `tilt`.

In colour: `comet`, `stardust`, `bubbles`, `textTrail`, `flashlight`, `blob`, `jelly`, `crosshair`, `dots`, `compass`, `confetti`.

Every effect takes an element (the whole page when left out) and its options, and returns the function that stops it:

```js
import { ring } from 'cursori';

const stop = ring(document.body, { size: 44 });
stop();
```

In React: `useEffect(() => ring(ref.current), [])`.

## Working on it

- `npm run build` writes the stylesheets in `dist/` from `packs/`.
- `python3 tools/make_packs.py <folder with the chrome drawings>` builds the other metals from the chrome one.
- `python3 tools/make_skins.py <name> <sheet.png>` cuts a sheet of six cursors (arrow, pointer, pressed / open hand, closed hand, rude) into a new cursor, and measures where each one points.
- `node tools/film.mjs <frames folder>` films the site frame by frame; `ffmpeg -framerate 30 -i %04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p out.mp4` puts the frames together.

The code is written from scratch: the effects are common ideas of the web, rebuilt, and no code or drawing comes from another library. The twenty-four cursors after chrome were drawn with an image generator, from the poses of the chrome set.
