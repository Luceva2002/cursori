// What a film of the site is made with: a clock that only the film moves, a mouse that glides, and a frame saved at every step.
import { mkdir } from 'node:fs/promises';
import { drawCursor, open, serve } from './stage.mjs';

const FPS = 30;
const STEP = 1000 / FPS;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Opens the site at 1920x1080 and returns what to film it with. `finish` closes everything and returns the number of frames. */
export async function startReel(out) {
  await mkdir(out, { recursive: true });
  const site = await serve(`${process.cwd()}/build`);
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
  /** Opens the page of a cursor, with its stage in the picture. Returns how to name a point of the stage by its shares of width and height. */
  const go = async (id) => {
    await page.evaluate((hash) => (location.hash = hash), id);
    await page.evaluate(() => scrollTo(0, 228));
    await page.waitForTimeout(150);
    const stage = await page.locator('#stage').boundingBox();
    return (fx, fy) => [stage.x + stage.width * fx, stage.y + stage.height * fy];
  };
  const place = async (x, y) => {
    mouse = { x, y };
    await page.mouse.move(x, y);
  };
  const finish = async () => {
    await browser.close();
    site.close();
    return count;
  };
  return { page, frame, hold, glide, scroll, middle, click, go, place, finish };
}
