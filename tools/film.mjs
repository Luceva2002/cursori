// Films the site for a preview: the gallery playing by itself, then a few cursors tried with the mouse.
// node tools/film.mjs <frames folder>   then ffmpeg puts the frames together (see README).
import { mkdir } from 'node:fs/promises';
import { drawCursor, open, serve } from './stage.mjs';

const out = process.argv[2];
const FPS = 30;
const STEP = 1000 / FPS;
await mkdir(out, { recursive: true });
const site = await serve(process.cwd());
const { browser, page } = await open({ width: 1280, height: 720, scale: 1.5 });
await page.clock.install();
await page.goto(site.url);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
await page.clock.pauseAt(new Date(Date.now() + 3000));

let count = 0;
let mouse = null; // where the real mouse is, once it is in the picture
const frame = async () => {
  await page.clock.runFor(STEP);
  // transitions and animations of the page run on the clock of the film, not on the one of the wall
  await page.evaluate((dt) => {
    document.getAnimations().forEach((animation) => {
      animation.pause();
      const end = animation.effect.getComputedTiming().endTime;
      const next = (animation.currentTime ?? 0) + dt;
      if (next >= end) animation.finish();
      else animation.currentTime = next;
    });
  }, STEP);
  if (mouse) await drawCursor(page, mouse.x, mouse.y);
  await page.screenshot({ path: `${out}/${String(count).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95 });
  count += 1;
};
const hold = async (seconds) => {
  for (let index = 0; index < Math.round(seconds * FPS); index += 1) await frame();
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const glide = async (x, y, seconds) => {
  const from = mouse ?? { x, y };
  const frames = Math.max(1, Math.round(seconds * FPS));
  for (let index = 1; index <= frames; index += 1) {
    const t = ease(index / frames);
    mouse = { x: from.x + (x - from.x) * t, y: from.y + (y - from.y) * t };
    await page.mouse.move(mouse.x, mouse.y);
    await frame();
  }
};
const scroll = async (to, seconds) => {
  const from = await page.evaluate(() => scrollY);
  const frames = Math.round(seconds * FPS);
  for (let index = 1; index <= frames; index += 1) {
    await page.evaluate((y) => scrollTo(0, y), from + (to - from) * ease(index / frames));
    await frame();
  }
};
const middle = async (selector, fx = 0.5, fy = 0.5) => {
  const box = await page.locator(selector).first().boundingBox();
  return [box.x + box.width * fx, box.y + box.height * fy];
};
const click = async (seconds = 0.2) => {
  await page.mouse.down();
  await hold(seconds);
  await page.mouse.up();
};
const go = async (id) => {
  await page.evaluate((hash) => (location.hash = hash), id);
  await page.evaluate(() => scrollTo(0, 228));
  await page.waitForTimeout(150);
};

// 1. the gallery, every card playing by itself
await hold(1.6);
await scroll(330, 1.1);
await hold(1.2);
await scroll(990, 1.3);
await hold(1.4);

// 2. the chrome cursor: point, press, drag, change metal
await go('chrome');
mouse = { x: 760, y: 420 };
await page.mouse.move(mouse.x, mouse.y);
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
await go('trail');
const stage = await page.locator('#stage').boundingBox();
const on = (fx, fy) => [stage.x + stage.width * fx, stage.y + stage.height * fy];
await glide(...on(0.12, 0.2), 0.5);
await glide(...on(0.5, 0.8), 0.45);
await glide(...on(0.88, 0.25), 0.45);
await glide(...on(0.55, 0.5), 0.4);
await glide(...on(0.2, 0.82), 0.45);
await hold(0.3);

// 4. target: locks onto the buttons and the card
await go('target');
await glide(...on(0.3, 0.2), 0.4);
await glide(...(await middle('#press')), 0.5);
await hold(0.35);
await glide(...(await middle('.stage .btn:not(.btn-metal)')), 0.4);
await hold(0.35);
await glide(...(await middle('.plate', 0.5, 0.45)), 0.6);
await hold(0.45);

// 5. ripple: a few clicks
await go('ripple');
for (const [fx, fy] of [[0.3, 0.3], [0.62, 0.62], [0.42, 0.78]]) {
  await glide(...on(fx, fy), 0.4);
  await click(0.1);
  await hold(0.3);
}
await hold(0.9);

console.log('frames:', count);
await browser.close();
site.close();
