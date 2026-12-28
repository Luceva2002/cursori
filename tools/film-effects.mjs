// Films one cursor after the other, each tried the same way on its own page: a sweep, the buttons, the card, a few clicks.
// node tools/film-effects.mjs <frames folder> <id> [<id> …]   One id gives the clip for the post of that cursor.
import { startReel } from './reel.mjs';

const [out, ...ids] = process.argv.slice(2);
const { hold, glide, middle, click, go, place, finish } = await startReel(out);

for (const id of ids) {
  const on = await go(id);
  await place(...on(0.06, 0.5));
  await hold(0.3);
  // a sweep in three curves across the stage
  await glide(...on(0.3, 0.14), 0.45);
  await glide(...on(0.52, 0.86), 0.5);
  await glide(...on(0.9, 0.2), 0.55);
  await glide(...on(0.62, 0.55), 0.4);
  // the buttons
  await glide(...(await middle('#press', 0.6, 0.55)), 0.55);
  await hold(0.2);
  await click(0.15);
  await hold(0.3);
  await glide(...(await middle('.stage .btn:not(.btn-metal)')), 0.35);
  await hold(0.25);
  // the card, then two clicks on nothing
  await glide(...(await middle('.plate', 0.45, 0.5)), 0.55);
  await hold(0.3);
  await glide(...on(0.4, 0.86), 0.5);
  await click(0.1);
  await hold(0.25);
  await glide(...on(0.16, 0.2), 0.45);
  await click(0.1);
  await hold(0.7);
}

console.log('frames:', await finish());
