// Opens a few pages of the site, moves the mouse on them and saves what is seen. node tools/look.mjs <out folder>
import { drawCursor, open, serve } from './stage.mjs';

const out = process.argv[2];
const site = await serve(`${process.cwd()}/build`);
const { browser, page } = await open({ width: 1280, height: 800, scale: 1 });
await page.goto(site.url);
await page.waitForTimeout(800);
console.log('fine pointer:', await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches));
await page.mouse.move(400, 300);
console.log('cursor on gallery:', await drawCursor(page, 400, 300));
await page.screenshot({ path: `${out}/gallery.png` });

const sweep = async (points) => {
  for (const [x, y] of points) {
    await page.mouse.move(x, y, { steps: 6 });
    await page.waitForTimeout(60);
  }
};
for (const id of process.argv.slice(3)) {
  await page.goto(`${site.url}#${id}`);
  await page.waitForTimeout(300);
  const box = await page.locator('#stage').boundingBox();
  const press = await page.locator('#press').boundingBox();
  await sweep([[box.x + 40, box.y + 60], [box.x + box.width * 0.5, box.y + 120], [box.x + box.width * 0.75, box.y + box.height * 0.35]]);
  const plate = await page.locator('.plate').boundingBox();
  await sweep([[plate.x + plate.width * 0.8, plate.y + plate.height * 0.75]]);
  await page.waitForTimeout(250);
  await drawCursor(page, plate.x + plate.width * 0.8, plate.y + plate.height * 0.75);
  await page.screenshot({ path: `${out}/${id}-card.png`, clip: { x: box.x - 10, y: box.y - 10, width: box.width + 20, height: box.height + 20 } });
  await sweep([[press.x + press.width * 0.7, press.y + press.height * 0.6]]);
  await page.mouse.down();
  await page.waitForTimeout(140);
  console.log(id, 'on press:', await drawCursor(page, press.x + press.width * 0.7, press.y + press.height * 0.6));
  await page.screenshot({ path: `${out}/${id}-press.png`, clip: { x: box.x - 10, y: box.y - 10, width: box.width + 20, height: box.height + 20 } });
  await page.mouse.up();
}
await page.goto(`${site.url}#chrome`);
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/chrome-page.png`, fullPage: true });
await browser.close();
site.close();
