# opensuite

![opensuite, open React components: the name and seven loading spinners beside five voice orbs and five custom cursors](docs/cover.jpg)

**Live gallery: [openswite.vercel.app](https://openswite.vercel.app)**

An open React component library that grows one family at a time. Today it holds four: 25 custom cursors, 22 cursor effects, 24 voice orbs and 24 loading spinners. Every piece runs live in the gallery, has controls to tune it and shows the code to copy. Under each component there is a plain script, for the sites that have no React.

The gallery is made to find things fast: a search over every component (`⌘K`, `Ctrl K` or `/`), a filter on each family, the previous and the next component one arrow key away, and a light and a dark theme.

![The gallery: the index on the left, the search, and a tile for each of the four families with the thing itself on it](docs/site.jpg)

## Install

```sh
npm i opensuite
```

That is all: `pnpm add`, `yarn add` and `bun add` work the same. React 18 or later is the only thing it asks for. three.js comes along for the voice orbs and stays out of every page that shows none.

```jsx
import 'opensuite/chrome.css';
import { Cursors } from 'opensuite/cursors';
import { RingCursor } from 'opensuite/effects';
import { VoiceOrb } from 'opensuite/orbs';
import { Spinner } from 'opensuite/spinners';

export default function App() {
  return (
    <>
      <Cursors pack="chrome" />
      <RingCursor />
      <VoiceOrb design="glass" state="listening" size={160} />
      <Spinner design="hourglass" size={32} />
    </>
  );
}
```

Each family has a door of its own (`opensuite/cursors`, `opensuite/effects`, `opensuite/orbs`, `opensuite/spinners`), so a page loads only what it uses; `opensuite` alone holds them all. It works with Vite, with Next.js (server components included: the pieces mark themselves as client components) and with TypeScript, whose types come in the package. To own the code instead of installing it, the Code tab of every component in the gallery lists the files to copy.

| Family | What it holds | Import from | Needs |
| --- | --- | --- | --- |
| Cursors | 25 packs, seven states each | `opensuite/cursors` | React |
| Cursor effects | 22 effects | `opensuite/effects` | React |
| Voice orbs | 24 designs, four states each | `opensuite/orbs` | React, three |
| Loading spinners | 24 drawings, any size, any colour | `opensuite/spinners` | React |

## Examples

![Three examples made with the library: a voice assistant with its orb, a list of projects that loads with its spinners, and the top of a landing page with a cursor of its own](docs/examples.jpg)

Three screens a real product has, built with the pieces and [live in the gallery](https://openswite.vercel.app/#examples): a voice assistant whose orb listens, thinks and answers; a list that loads, with a spinner in each of the three places one goes; the top of a landing page with its own cursor, a light that follows it, buttons that lean and clicks that spark. Each is a component and a stylesheet in [`site/examples`](site/examples): install the package, copy the two files, and it runs.

## Use with AI

![The Use with AI page of the gallery: the command that adds the opensuite MCP server to Claude Code, and the four tools an assistant gets](docs/ai.jpg)

An assistant can look the library up instead of guessing, so it writes the right import the first time. All of it is [on one page of the gallery](https://openswite.vercel.app/#ai).

- **An MCP server** at `https://openswite.vercel.app/api/mcp`, with no key and no sign-in. Four tools: `list_components`, `search_components`, `get_component` (what a piece does, how to install and use it, its props) and `get_source`. In Claude Code: `claude mcp add --transport http opensuite https://openswite.vercel.app/api/mcp`. In Codex: `codex mcp add opensuite --url https://openswite.vercel.app/api/mcp`. In Grok Build, the editor that was Cursor: the same address under `mcpServers` in `.cursor/mcp.json`.
- **The library as plain text**: [`llms.txt`](https://openswite.vercel.app/llms.txt) is the map, [`llms-full.txt`](https://openswite.vercel.app/llms-full.txt) is everything in one file.
- **The source in your project**, with the [shadcn](https://ui.shadcn.com) CLI and no package at all. It asks for no Tailwind and no `components.json`, copies the files into `components/opensuite` and installs what they need:

```bash
npx shadcn@latest add https://openswite.vercel.app/r/opensuite.json
```

In place of `opensuite`, one family (`orbs`, `spinners`, `effects`, `cursors`), one cursor (`cursors-gem`) or a whole example (`voice-assistant`, `loading-states`, `landing`). The list is in [`registry.json`](https://openswite.vercel.app/r/registry.json).

## Cursors

[![The cursors and their effects in 15 seconds: every cursor and effect, one after the other](docs/cursors.gif)](docs/cursors.mp4)

Click the animation for the full video, with sound.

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

![The page of the cursor effects in the gallery: flashlight, invert, text trail, blob, compass, target, dot grid and bubbles, each one live on its card](docs/effects.jpg)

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

With neither `level` nor `mic` the orb makes up a voice. It works at any size, down to a line of text. Without React, `voiceOrb(element, { design: 'fur' })` returns `state()`, `level()`, `design()`, `size()`, `poke()` and `stop()`. The orbs are drawn with three.js, which the other families never load.

## Loading spinners

![The twenty-four loading spinners, all turning at once](docs/spinners.gif)

Not one more ring that turns. Small drawings that say wait, each with an idea of its own: two eyes that look round the room, an hourglass that turns over, a moon on its round.

`eyes`, `sprout`, `hourglass`, `orbit`, `puzzle`, `cradle`, `plane`, `tumble`, `phases`, `cup`, `snake`, `tally`, `goo`, `metronome`, `gears`, `scribble`, `knot`, `drop`, `liquid`, `helix`, `morph`, `braille`, `wave`, `bounce`.

```jsx
import { Spinner } from 'opensuite/spinners';

<Spinner design="hourglass" size={40} />

<button disabled>
  <Spinner design="eyes" size={18} /> Saving            // it takes the colour of the label
</button>

<Spinner design="orbit" size={64} accent="#c08081" />   // a second colour on one detail: here, the moon
```

A spinner takes the colour of the text around it and follows it when the theme changes; `color` sets another. `accent` colours the one detail that may differ, `speed` slows it down or hurries it, `label` is what a screen reader says. Where the system asks for less motion it goes at half speed. Without React, `spinner(element, { design: 'hourglass' })` returns `design()`, `size()`, `color()`, `accent()`, `speed()` and `stop()`. The spinners are drawn on a canvas and need nothing else.

## How it is laid out

- `src/cursors`, `src/effects`, `src/orbs`, `src/spinners`: one folder per family, each with its React components, the plain scripts under them and an `index.js`. A new family is one more folder.
- `packs/` holds the drawings of the cursors, `dist/` their stylesheets.
- `site/examples` holds the three examples: they import the library by its name, the way a project that installed it does.
- `site/` is the gallery, in React: `catalog.js` lists what the library holds and the pages are drawn from it. Its sidebar is the [shadcn/ui](https://ui.shadcn.com) Sidebar (`site/components/ui`, styled by Tailwind in `site/shadcn.css`); the library itself needs neither.

## Working on it

- `npm run dev` runs the gallery, `npm run build` writes it to `build/`.
- `npm run packs` writes the stylesheets in `dist/` from `packs/`.
- `npm run agents` writes what assistants and the shadcn CLI read, from the catalog and the source: the registry in `public/r`, `llms.txt`, `llms-full.txt`. It runs inside `npm run build`. The words come from `agents/docs.js`, which the MCP server in `api/mcp.js` reads too.
- `npm run lib` writes `lib/`, what the package on npm holds: `src/` with its JSX turned into plain JavaScript. It runs by itself before `npm publish`.
- `python3 tools/make_packs.py <folder with the chrome drawings>` builds the other metals from the chrome one.
- `python3 tools/make_pixel.py` draws the pixel cursors from the maps of squares written in the file.
- `python3 tools/make_skins.py <name> <sheet.png>` cuts a sheet of six cursors (arrow, pointer, pressed / open hand, closed hand, rude) into a new cursor, and measures where each one points.
- `node tools/film-spinners.mjs <frames folder>` films the loading spinners on one sheet, frame by frame; the command that turns the frames into `docs/spinners.gif` is at the top of the file.
- `node tools/film.mjs <frames folder>` films the built site frame by frame; `ffmpeg -framerate 30 -i %04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p out.mp4` puts the frames together.

The code of the library is written from scratch: the effects are common ideas of the web, rebuilt, and no code or drawing comes from another library. The cursors after chrome were drawn with an image generator, from the poses of the chrome set, except the pixel ones, which are drawn square by square in code. The voice orbs and the loading spinners are code alone.

## Licence

MIT: use it in anything, your clients' work included. See [LICENSE](LICENSE).
