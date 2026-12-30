# opensuite

![opensuite, open React components: the name beside five voice orbs and five custom cursors](docs/cover.jpg)

**Live gallery: [openswite.vercel.app](https://openswite.vercel.app)**

An open React component library that grows one family at a time. Today it holds three: 25 custom cursors, 22 cursor effects and 24 voice orbs. Every piece runs live in the gallery, has controls to tune it and shows the code to copy. Under each component there is a plain script, for the sites that have no React.

The gallery is made to find things fast: a search over every component (`⌘K`, `Ctrl K` or `/`), a filter on each family, the previous and the next component one arrow key away, and a light and a dark theme.

![The gallery: the search, a door to each family with a live preview, then the cursors, the effects and the voice orbs](docs/site.jpg)

![The search over every component, and the gallery in its light and its dark theme](docs/themes.jpg)

```jsx
import 'opensuite/chrome.css';
import { Cursors } from 'opensuite/cursors';
import { RingCursor } from 'opensuite/effects';
import { VoiceOrb } from 'opensuite/orbs';

export default function App() {
  return (
    <>
      <Cursors pack="chrome" />
      <RingCursor />
      <VoiceOrb design="glass" state="listening" size={160} />
    </>
  );
}
```

`npm run dev` opens the gallery. The package is not on npm yet: until it is, each page of the gallery lists the files to copy.

| Family | What it holds | Import from | Needs |
| --- | --- | --- | --- |
| Cursors | 25 packs, seven states each | `opensuite/cursors` | React |
| Cursor effects | 22 effects | `opensuite/effects` | React |
| Voice orbs | 24 designs, four states each | `opensuite/orbs` | React, three |

## Cursors

[![The cursors and their effects in 15 seconds: every cursor and effect, one after the other](docs/cursors.gif)](docs/cursors.mp4)

Click the animation for the full video, with sound.

![The twenty-four cursors after chrome, four states each](docs/cursors.jpg)

Every cursor is a set of seven states: `arrow`, `pointer`, `press-1`, `press-2`, `grab`, `grabbing`, `rude`.

- Chrome, in five metals: `chrome`, `gold`, `black`, `rose`, `holo`.
- Twenty-four more: `clay`, `glass`, `pixel`, `neon`, `comic`, `balloon`, `fur`, `slime`, `bones`, `doodle`, `lava`, `robot`, `gummy`, `wood`, `ice`, `wool`, `origami`, `tar`, `plastic`, `cardboard`, `patch`, `marble`, `circuit`, `gem`.

Each has its own stylesheet in `dist/`, named after it.

```jsx
import 'opensuite/clay.css';
import { Cursors } from 'opensuite/cursors';

<Cursors pack="clay" rude />          // the whole page wears it

<Cursors pack="clay">                 // only what it wraps
  <Card />
</Cursors>
```

With the component the finger goes down in two steps, the hand stays closed for the whole drag and, with `rude`, a click on nothing gets an answer. Links, buttons and anything with the class `cursor-pointer` wear the hand. What has `draggable="true"` or the class `cursor-grab` wears the open hand.

Without React, `cursors('clay', { rude: true })` does the same and returns `set(pack)` and `destroy()`. With no script at all, add the stylesheet and `<html data-cursors="clay">`.

## Cursor effects

![Effect cards from the gallery: ghost trail, pixel trail, comet, stardust, bubbles, text trail](docs/effects.jpg)

- Trails: `GhostTrail`, `PixelTrail`, `CometTrail`, `StardustTrail`, `BubbleTrail`, `TextTrail`.
- Light: `Spotlight`, `Flashlight`.
- Followers: `RingCursor`, `InvertCursor`, `TargetCursor`, `LabelCursor`, `BlobCursor`, `JellyCursor`, `CrosshairCursor`.
- Fields: `DotGrid`, `CompassField`.
- Clicks: `ClickSparks`, `ClickRipple`, `ClickConfetti`.
- Hover: `Magnet`, `Tilt`.

```jsx
import { RingCursor } from 'opensuite/effects';

<RingCursor size={44} />              // on the whole page

<RingCursor size={44}>                // only inside what it wraps
  <section>…</section>
</RingCursor>
```

The options of an effect are the props of its component. Under each one is a plain script that takes an element (the whole page when left out) and its options, and returns the function that stops it: `const stop = ring(document.body, { size: 44 })`. The hook `useCursorEffect(ring, { size: 44 }, ref)` runs one on an element of yours.

## Voice orbs

![The twenty-four voice orbs while they speak](docs/orbs.jpg)

Balls of real stuff for voice assistants. Each one shows when it is `idle`, `listening`, `thinking` or `speaking`, and moves with the voice it hears.

`glass`, `lacquer`, `chrome`, `foil`, `mochi`, `holo`, `aurora`, `frost`, `jelly`, `bubble`, `candy`, `lava`, `stardust`, `rings`, `disco`, `spikes`, `ferro`, `beads`, `cloud`, `fur`, `urchin`, `buddy`, `saturn`, `voxel`.

```jsx
import { VoiceOrb } from 'opensuite/orbs';

<VoiceOrb design="fur" state="listening" size={160} />

<VoiceOrb design="fur" state="speaking" level={loudness} />   // your own audio, 0 to 1
<VoiceOrb design="fur" state="listening" mic={stream} />      // or the microphone itself
```

With neither `level` nor `mic` the orb makes up a voice. It works at any size, down to a line of text. Without React, `voiceOrb(element, { design: 'fur' })` returns `state()`, `level()`, `design()`, `size()`, `poke()` and `stop()`. The orbs are drawn with three.js, which the other two families never load.

![The page of the voice orbs in the gallery](docs/orbs-page.jpg)

## How it is laid out

- `src/cursors`, `src/effects`, `src/orbs`: one folder per family, each with its React components, the plain scripts under them and an `index.js`. A new family is one more folder.
- `packs/` holds the drawings of the cursors, `dist/` their stylesheets.
- `site/` is the gallery, in React: `catalog.js` lists what the library holds and the pages are drawn from it.

## Working on it

- `npm run dev` runs the gallery, `npm run build` writes it to `build/`.
- `npm run packs` writes the stylesheets in `dist/` from `packs/`.
- `python3 tools/make_packs.py <folder with the chrome drawings>` builds the other metals from the chrome one.
- `python3 tools/make_skins.py <name> <sheet.png>` cuts a sheet of six cursors (arrow, pointer, pressed / open hand, closed hand, rude) into a new cursor, and measures where each one points.
- `node tools/film.mjs <frames folder>` films the built site frame by frame; `ffmpeg -framerate 30 -i %04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p out.mp4` puts the frames together.

The code is written from scratch: the effects are common ideas of the web, rebuilt, and no code or drawing comes from another library. The twenty-four cursors after chrome were drawn with an image generator, from the poses of the chrome set. The voice orbs are code alone.
