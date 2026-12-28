// Films the site for a preview: the gallery playing by itself, then a few cursors tried with the mouse.
// node tools/film.mjs <frames folder>   then ffmpeg puts the frames together (see README).
import { startReel } from './reel.mjs';

const { page, hold, glide, scroll, middle, click, go, place, finish } = await startReel(process.argv[2]);

// 1. the gallery, every card playing by itself
await hold(1.6);
await scroll(330, 1.1);
await hold(1.2);
await scroll(990, 1.3);
await hold(1.4);

// 2. the chrome cursor: point, press, drag, change metal
await go('chrome');
await place(760, 420);
await hold(0.4);
await glide(...(await middle('#press', 0.7, 0.6)), 0.7);
await hold(0.25);
await click(0.2);
await hold(0.35);
const puck = await middle('#puck');
await glide(...puck, 0.75);
await hold(0.2);
await page.mouse.down();
await hold(0.15);
await glide(puck[0] - 250, puck[1] - 60, 0.8);
await hold(0.15);
await page.mouse.up();
await hold(0.3);
await glide(...(await middle('[data-pack="gold"]')), 0.8);
await click(0.12);
await hold(0.7);
await glide(...(await middle('[data-pack="holo"]')), 0.4);
await click(0.12);
await hold(0.6);

// 3. ghost trail, with the cursor of the metal just chosen
let on = await go('trail');
await glide(...on(0.12, 0.2), 0.5);
await glide(...on(0.5, 0.8), 0.45);
await glide(...on(0.88, 0.25), 0.45);
await glide(...on(0.55, 0.5), 0.4);
await glide(...on(0.2, 0.82), 0.45);
await hold(0.3);

// 4. target: locks onto the buttons and the card
on = await go('target');
await glide(...on(0.3, 0.2), 0.4);
await glide(...(await middle('#press')), 0.5);
await hold(0.35);
await glide(...(await middle('.stage .btn:not(.btn-metal)')), 0.4);
await hold(0.35);
await glide(...(await middle('.plate', 0.5, 0.45)), 0.6);
await hold(0.45);

// 5. ripple: a few clicks
on = await go('ripple');
for (const [fx, fy] of [[0.3, 0.3], [0.62, 0.62], [0.42, 0.78]]) {
  await glide(...on(fx, fy), 0.4);
  await click(0.1);
  await hold(0.3);
}
await hold(0.9);

console.log('frames:', await finish());
