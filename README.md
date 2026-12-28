# cursori

Cursors for the web: a chrome cursor in five metals and 22 cursor effects. Each one is a small script with no dependencies.

Open `index.html` through a local server (`npm run dev`) to try every cursor, tune it and copy its code.

## The chrome cursor

Seven states: `arrow`, `pointer`, `press-1`, `press-2`, `grab`, `grabbing`, `rude`. Five metals: `chrome`, `gold`, `black`, `rose`, `holo`.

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
- `node tools/film.mjs <frames folder>` films the site frame by frame; `ffmpeg -framerate 30 -i %04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p out.mp4` puts the frames together.

Everything here is written from scratch. The effects are common ideas of the web, rebuilt; no code or drawing comes from another library.
