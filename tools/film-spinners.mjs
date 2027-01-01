// Films the loading spinners, all on one sheet, frame by frame: the clock of the spinners is stopped at each frame, so nothing is skipped.
// node tools/film-spinners.mjs <frames folder> [seconds] [frames a second]
//   then, for the animation of the README:
// ffmpeg -framerate 15 -i <frames folder>/%04d.png -vf "split[a][b];[a]palettegen=max_colors=48[p];[b][p]paletteuse=dither=none" docs/spinners.gif
import { mkdir } from 'node:fs/promises';
import { open, serve } from './stage.mjs';

const out = process.argv[2] ?? 'frames';
const seconds = Number(process.argv[3] ?? 8);
const rate = Number(process.argv[4] ?? 15);
await mkdir(out, { recursive: true });

const site = await serve(new URL('..', import.meta.url).pathname);
const { browser, page } = await open({ width: 960, height: 668, scale: 1 });
await page.goto(`${site.url}tools/spinners-sheet.html`);
await page.waitForFunction(() => typeof window.setSpinnerTime === 'function');
// the film starts a little way in, so that no spinner is caught before it has drawn anything
for (let frame = 0; frame < seconds * rate; frame++) {
  await page.evaluate((at) => window.setSpinnerTime(at), 1.2 + frame / rate);
  await page.screenshot({ path: `${out}/${String(frame).padStart(4, '0')}.png` });
}
console.log(`${seconds * rate} frames in ${out}`);
await browser.close();
site.close();
