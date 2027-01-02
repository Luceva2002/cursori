// Writes what assistants and the shadcn CLI read, into public/ so the site serves it:
//   public/r/<name>.json      one registry item per family, per cursor and per example
//   public/r/registry.json    the index of those items
//   public/llms.txt           the short map, public/llms-full.txt everything, public/llms/<family>.md one page each
// It runs inside `npm run build`, after the cursor stylesheets are written. Nothing here is kept in git.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { CURSORS } from '../site/catalog.js';
import { EXAMPLES } from '../site/examples.js';
import { FAMILIES, FAMILY, HOME, REPO, SITE, examplesDoc, exampleParts, familyDoc, llmsFull, llmsTxt, shadcnAdd } from '../agents/docs.js';

// Only for trying the registry on this machine: the items then point at each other here instead of at the site.
const origin = process.env.OPENSUITE_ORIGIN || SITE;
const address = (item) => `${origin}/r/${item}.json`;
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const file = async (from, to, change = (text) => text) => ({ path: from, type: 'registry:file', target: `~/${to}`, content: change(await read(from)) });

const item = (name, title, description, rest) => ({
  $schema: 'https://ui.shadcn.com/schema/registry-item.json',
  name,
  type: 'registry:item',
  title,
  description,
  author: 'Luca Evangelista',
  ...rest,
});

const items = [];

for (const id of FAMILIES) {
  const family = FAMILY[id];
  const names = id === 'effects' ? (await readdir(new URL('../src/effects', import.meta.url))).sort().map((name) => `src/effects/${name}`) : family.files;
  items.push(
    item(family.item, family.name, family.say, {
      ...(family.needs.length ? { dependencies: family.needs } : {}),
      files: await Promise.all(names.map((path) => file(path, `${HOME}/${id}/${path.split('/').pop()}`))),
      docs: `opensuite ${family.name.toLowerCase()} are in ${HOME}/${id}. Import from that folder.${id === 'cursors' ? ` The pictures come one cursor at a time: ${shadcnAdd('cursors-<pack>')}` : ''} Docs: ${SITE}/llms/${id}.md`,
    }),
  );
}

// A cursor travels as one stylesheet with its pictures inside, because the CLI carries text only.
const inline = async (css, pack) => {
  const urls = [...new Set(css.match(/url\('\.\.\/packs\/[^']+'\)/g) || [])];
  for (const url of urls) {
    const path = url.slice(8, -2);
    const data = await readFile(new URL(`../${path}`, import.meta.url));
    css = css.split(url).join(`url('data:image/png;base64,${data.toString('base64')}')`);
  }
  if (css.includes('../packs/')) throw new Error(`${pack}: a picture was left out of the stylesheet`);
  return css;
};

for (const cursor of CURSORS) {
  const css = await inline(await read(`dist/${cursor.id}.css`), cursor.id);
  items.push(
    item(`cursors-${cursor.id}`, `${cursor.name} cursor`, cursor.blurb, {
      registryDependencies: [address('cursors')],
      files: [{ path: `dist/${cursor.id}.css`, type: 'registry:file', target: `~/${HOME}/cursors/${cursor.id}.css`, content: css }],
      docs: `Import '${HOME}/cursors/${cursor.id}.css' once, then <Cursors pack="${cursor.id}" /> from '${HOME}/cursors'.`,
    }),
  );
}

// The examples import the package by name. Copied into a project they import the folder beside them.
const local = (text) =>
  text
    .replace(/^import 'opensuite\/cursors\.css';.*$/m, "import '../opensuite/cursors/gem.css'; // one cursor. Others: cursors-<pack> from the registry")
    .replace(/from 'opensuite\/(cursors|effects|orbs|spinners)'/g, "from '../opensuite/$1'");

for (const example of EXAMPLES) {
  const parts = exampleParts(example.id);
  const files = await Promise.all(parts.files.map((name) => file(`site/examples/${name}`, `components/examples/${name}`, local)));
  if (files.some((entry) => /from 'opensuite|import 'opensuite/.test(entry.content))) throw new Error(`${example.id}: an import still names the package`);
  items.push(
    item(parts.item, example.name, `${example.note} ${example.say || ''}`.trim(), {
      registryDependencies: parts.uses.map(address),
      files,
      docs: `The screen is in components/examples. See it: ${SITE}/#examples/${example.id}`,
    }),
  );
}

items.push(
  item('opensuite', 'opensuite', 'All four families at once: cursors (with the chrome one), cursor effects, voice orbs and loading spinners.', {
    registryDependencies: [...FAMILIES.map((id) => address(FAMILY[id].item)), address('cursors-chrome')],
    files: [],
    docs: `Everything is in ${HOME}. Other cursors: ${shadcnAdd('cursors-<pack>')}. Docs: ${SITE}/llms.txt`,
  }),
);

const out = new URL('../public/', import.meta.url);
await rm(new URL('r/', out), { recursive: true, force: true });
await rm(new URL('llms/', out), { recursive: true, force: true });
await mkdir(new URL('r/', out), { recursive: true });
await mkdir(new URL('llms/', out), { recursive: true });

await Promise.all(items.map((entry) => writeFile(new URL(`r/${entry.name}.json`, out), `${JSON.stringify(entry)}\n`)));

await writeFile(
  new URL('r/registry.json', out),
  `${JSON.stringify(
    {
      $schema: 'https://ui.shadcn.com/schema/registry.json',
      name: 'opensuite',
      homepage: SITE,
      items: items.map(({ $schema, files, ...entry }) => ({ ...entry, url: `${SITE}/r/${entry.name}.json`, files: files.map(({ content, ...rest }) => rest) })),
    },
    null,
    1,
  )}\n`,
);

await writeFile(new URL('llms.txt', out), `${llmsTxt()}\n`);
await writeFile(new URL('llms-full.txt', out), `${llmsFull()}\n`);
await Promise.all(FAMILIES.map((id) => writeFile(new URL(`llms/${id}.md`, out), `${familyDoc(id)}\n\nSource: ${REPO}/tree/main/src/${id}\n`)));
await writeFile(new URL('llms/examples.md', out), `${examplesDoc()}\n`);

console.log(`agents: ${items.length} registry items, llms.txt, llms-full.txt, ${FAMILIES.length + 1} pages`);
