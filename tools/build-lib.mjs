// Writes lib/, what the package on npm holds: src/ with its JSX turned into plain JavaScript, so that any bundler reads it as it is.
// node tools/build-lib.mjs   (it runs by itself before `npm pack` and `npm publish`)
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { transformWithOxc } from 'vite';

const FROM = 'src';
const TO = 'lib';

const walk = async (folder) => {
  const found = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(path)));
    else found.push(path);
  }
  return found;
};

// a file that was Name.jsx is Name.js in lib/, and so is every import of it
const plain = (code) => code.replace(/(from\s+['"]\.[^'"]*)\.jsx(['"])/g, '$1.js$2');

await rm(TO, { recursive: true, force: true });
const files = await walk(FROM);
for (const file of files) {
  const out = join(TO, file.slice(FROM.length + 1));
  await mkdir(dirname(out), { recursive: true });
  if (file.endsWith('.jsx')) {
    const source = await readFile(file, 'utf8');
    const { code } = await transformWithOxc(source, file, { jsx: { runtime: 'automatic' }, sourcemap: false });
    // the transform moves the imports it adds above everything: 'use client' must stay the first line for the frameworks that read it
    const client = /^\s*['"]use client['"];?/m.test(source);
    const body = plain(code).replace(/^\s*['"]use client['"];?\s*$/m, '');
    await writeFile(out.replace(/\.jsx$/, '.js'), `${client ? "'use client';\n" : ''}${body.trimStart()}`);
  } else if (file.endsWith('.js')) {
    await writeFile(out, plain(await readFile(file, 'utf8')));
  } else {
    await cp(file, out);
  }
}

// an effect can also be imported alone ('opensuite/effects/ring'): each gets its types from the ones of the family
const typed = await readFile(join(FROM, 'effects/index.d.ts'), 'utf8');
for (const file of files.filter((path) => /effects\/[a-zA-Z]+\.js$/.test(path) && !path.endsWith('index.js'))) {
  const names = [...(await readFile(file, 'utf8')).matchAll(/^export function (\w+)/gm)].map((match) => match[1]).filter((name) => typed.includes(`const ${name}:`));
  if (names.length) await writeFile(join(TO, file.slice(FROM.length + 1)).replace(/\.js$/, '.d.ts'), `export { ${names.join(', ')} } from './index';\n`);
}
console.log(`lib/: ${files.length} files from src/`);
