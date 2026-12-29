// Writes the stylesheets in dist/ from the packs: one per pack, and cursors.css with all of them.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { GRAB, POINTER } from './src/cursors.js';

const STATES = ['arrow', 'pointer', 'press-1', 'press-2', 'grab', 'grabbing', 'rude'];
const FALLBACK = { arrow: 'auto', pointer: 'pointer', 'press-1': 'pointer', 'press-2': 'pointer', grab: 'grab', grabbing: 'grabbing', rude: 'auto' };
const ORDER = ['chrome', 'gold', 'black', 'rose', 'holo'];

const base = `/* cursori: what wears which cursor. Only where there is a mouse. */
@media (hover: hover) and (pointer: fine) {
  [data-cursors] {
    cursor: var(--cur-arrow, auto);
  }

  [data-cursors] :is(${POINTER}) {
    cursor: var(--cur-pointer, pointer);
  }

  /* without the script the finger goes down in one step */
  [data-cursors]:not([data-cursors-js]) :is(${POINTER}):active {
    cursor: var(--cur-press-2, pointer);
  }

  [data-cursors] :is(${GRAB}) {
    cursor: var(--cur-grab, grab);
  }

  [data-cursors] :is(${GRAB}):active {
    cursor: var(--cur-grabbing, grabbing);
  }

  /* with the script: the finger goes down in two steps, with its tip where it is */
  [data-cursors][data-cursors-press='1'] {
    --cur-pointer: var(--cur-press-1);
  }

  [data-cursors][data-cursors-press='2'] {
    --cur-pointer: var(--cur-press-2);
  }

  /* the hand stays closed until the button comes up, also when the pointer runs ahead of what it drags */
  [data-cursors][data-cursors-hold='grabbing'],
  [data-cursors][data-cursors-hold='grabbing'] * {
    cursor: var(--cur-grabbing, grabbing) !important;
  }

  /* a click that lands on nothing gets an answer */
  [data-cursors][data-cursors-hold='rude'],
  [data-cursors][data-cursors-hold='rude'] * {
    cursor: var(--cur-rude, auto) !important;
  }
}
`;

const pack = ({ name, hotspots }, folder) => {
  const lines = (image) =>
    STATES.map((state) => `    --cur-${state}: ${image(state)} ${hotspots[state].join(' ')}, ${FALLBACK[state]};`).join('\n');
  const one = (state) => `url('${folder}/${name}/${state}.png')`;
  const two = (state) => `image-set(url('${folder}/${name}/${state}.png') 1x, url('${folder}/${name}/${state}@2x.png') 2x)`;
  return `/* cursori: ${name} */
@media (hover: hover) and (pointer: fine) {
  [data-cursors='${name}'] {
${lines(one)}
  }

  /* sharp on dense screens, where the browser can pick the larger drawing */
  @supports (cursor: ${two('arrow')} 0 0, auto) {
    [data-cursors='${name}'] {
${lines(two)}
    }
  }
}
`;
};

// the metals first, in their order, then the other skins by name
const rank = (name) => (ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length);
const names = (await readdir('packs')).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
const packs = await Promise.all(names.map(async (name) => JSON.parse(await readFile(`packs/${name}/pack.json`, 'utf8'))));
await mkdir('dist', { recursive: true });
await Promise.all(packs.map((p) => writeFile(`dist/${p.name}.css`, `${base}\n${pack(p, '../packs')}`)));
await writeFile('dist/cursors.css', `${base}\n${packs.map((p) => pack(p, '../packs')).join('\n')}`);
// where each cursor of each pack points, for a page that draws them itself
await writeFile('dist/packs.js', `export default ${JSON.stringify(Object.fromEntries(packs.map((p) => [p.name, p.hotspots])))};\n`);
console.log(`dist/: cursors.css, packs.js, ${packs.map((p) => `${p.name}.css`).join(', ')}`);

// A link preview needs the full address of its picture, and that is known only where the site is built to go online.
const home = process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (home) {
  const page = await readFile('index.html', 'utf8');
  await writeFile('index.html', page.replaceAll('content="og.jpg"', `content="https://${home}/og.jpg"`));
  console.log(`index.html: link preview picture at https://${home}/og.jpg`);
}
