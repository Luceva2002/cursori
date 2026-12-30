// Small still pictures of the voice orbs, for the search and the index of the gallery, where 24 live ones would be too much.
// Run it against the built site:  npm run build && npx vite preview --port 4180 &  then  node tools/thumbs.mjs http://localhost:4180/
import { mkdir, writeFile } from 'node:fs/promises';
import { open } from './stage.mjs';

const url = process.argv[2] ?? 'http://localhost:4180/';
const out = new URL('../site/thumbs/orbs/', import.meta.url);
await mkdir(out, { recursive: true });

// tall enough to hold every orb at once: an orb out of sight stops drawing
const { browser, page } = await open({ width: 1440, height: 3600, scale: 2 });
await page.goto(`${url}#orbs`);
await page.waitForSelector('.card-orb canvas');
await page.getByRole('button', { name: 'idle', exact: true }).click();
await page.waitForTimeout(6000);
const pictures = await page.evaluate(() =>
  [...document.querySelectorAll('.card-orb')].map((card) => {
    const from = card.querySelector('canvas');
    const to = document.createElement('canvas');
    to.width = to.height = 128;
    to.getContext('2d').drawImage(from, 0, 0, 128, 128);
    return { id: card.querySelector('a').getAttribute('href').split('/')[1], data: to.toDataURL('image/webp', 0.9) };
  }),
);
for (const { id, data } of pictures) await writeFile(new URL(`${id}.webp`, out), Buffer.from(data.split(',')[1], 'base64'));
console.log(`${pictures.length} pictures in site/thumbs/orbs`);
await browser.close();
