// Films the cursors of the library: the mouse passes over every card and wears each one, then tries a few of them.
// node tools/film-skins.mjs <frames folder>   then ffmpeg puts the frames together (see README).
import { startReel } from './reel.mjs';

const { page, hold, glide, scroll, middle, click, go, place, finish } = await startReel(process.argv[2]);

const packs = await page.evaluate(() => [...document.querySelectorAll('.skin-stage')].map((card) => card.dataset.cursors));
const topOf = (pack) => page.evaluate((name) => document.querySelector(`.skin-stage[data-cursors="${name}"]`).getBoundingClientRect().top + scrollY, pack);

// 1. the shelf of the cursors: over every card the mouse becomes that cursor
await place(1180, 420);
await hold(1.2);
let row = -1;
for (const [index, pack] of packs.entries()) {
  const top = await topOf(pack);
  if (top !== row) {
    row = top;
    await scroll(top - 250, 0.5);
  }
  // a row is read left to right, the hand resting on each card for a moment
  await glide(...(await middle(`.skin-stage[data-cursors="${pack}"]`, 0.5, 0.78)), index % 4 === 0 ? 0.45 : 0.3);
  await hold(0.22);
}
await hold(0.4);

// 2. wear one on the whole site, and try it on an effect
await scroll((await topOf('slime')) - 250, 0.7);
await glide(...(await middle('[data-wear="slime"]')), 0.6);
await click(0.15);
await hold(0.5);
let on = await go('trail');
await place(...on(0.1, 0.5));
await glide(...on(0.12, 0.2), 0.4);
await glide(...on(0.5, 0.8), 0.45);
await glide(...on(0.88, 0.25), 0.45);
await glide(...on(0.55, 0.5), 0.4);
await glide(...on(0.2, 0.82), 0.45);
await hold(0.4);

// 3. the pages of three cursors: point, press, drag
for (const pack of ['lava', 'pixel', 'balloon']) {
  on = await go(pack);
  await place(...on(0.5, 0.15));
  await hold(0.35);
  await glide(...(await middle('#press', 0.7, 0.6)), 0.55);
  await hold(0.2);
  await click(0.22);
  await hold(0.3);
  const puck = await middle('#puck');
  await glide(...puck, 0.6);
  await hold(0.2);
  await page.mouse.down();
  await hold(0.15);
  await glide(puck[0] - 240, puck[1] - 70, 0.7);
  await hold(0.15);
  await page.mouse.up();
  await hold(0.35);
}

console.log('frames:', await finish());
