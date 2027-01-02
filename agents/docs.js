// What an assistant needs to know to use opensuite, written once from the catalog.
// Three things read it: the build (llms.txt and the shadcn registry), the MCP server, and the "Use with AI" page.
import { CURSORS, CURSOR_STATES, EFFECTS, ORBS, ORB_STATES, SPINNERS } from '../site/catalog.js';
import { EXAMPLES } from '../site/examples.js';

export * from './where.js';
import { HOME, MCP_URL, REPO, SITE, TOOLS, shadcnAdd } from './where.js';

const EXAMPLE_FILES = {
  voice: { item: 'voice-assistant', files: ['VoiceAssistant.jsx', 'voice-assistant.css'], uses: ['orbs'] },
  loading: { item: 'loading-states', files: ['LoadingStates.jsx', 'loading-states.css'], uses: ['spinners'] },
  landing: { item: 'landing', files: ['Landing.jsx', 'landing.css'], uses: ['cursors', 'effects', 'cursors-gem'] },
};

export const FAMILY = {
  cursors: {
    name: 'Cursors',
    say: `${CURSORS.length} custom cursors, each a full set of seven states: ${CURSOR_STATES.map((state) => state.id).join(', ')}. Pictures and a stylesheet, plus a small script for the pressed finger.`,
    needs: [],
    item: 'cursors',
    list: CURSORS,
    files: ['src/cursors/index.js', 'src/cursors/Cursors.jsx', 'src/cursors/cursors.js', 'src/cursors/index.d.ts'],
    usage: (id = 'chrome') => `import 'opensuite/${id}.css';
import { Cursors } from 'opensuite/cursors';

// the whole page wears it
<Cursors pack="${id}" />

// only what it wraps
<Cursors pack="${id}">
  <Card />
</Cursors>

// as a hook, on the page or on a ref
useCursors('${id}', { press: true, rude: false });

// without React
import { cursors } from 'opensuite/cursors';
const skin = cursors('${id}');
skin.destroy();

// no script at all: add the stylesheet and <html data-cursors="${id}">`,
    props: [
      ['pack', "'chrome'", `The cursor: ${CURSORS.map((item) => item.id).join(', ')}. Its stylesheet must be on the page.`],
      ['press', 'true', 'The finger goes down in two steps on a click.'],
      ['rude', 'false', 'A click on nothing gets an answer.'],
      ['as', "'div'", 'The element that wraps the children.'],
      ['children', 'none', 'Left out, the whole page wears the cursor.'],
    ],
    notes: [
      "Each cursor has its own stylesheet, 'opensuite/<pack>.css'. 'opensuite/cursors.css' holds all of them.",
      'Cursors show only where there is a mouse. Touch screens are left alone.',
    ],
  },
  effects: {
    name: 'Cursor effects',
    say: `${EFFECTS.length} things the cursor does as it moves and clicks: trails, lights, followers, fields. They work with any cursor and need nothing.`,
    needs: [],
    item: 'effects',
    list: EFFECTS,
    files: ['src/effects/index.js', 'src/effects/react.jsx', 'src/effects/shared.js', 'src/effects/index.d.ts'],
    usage: (id = 'ring') => {
      const spec = EFFECTS.find((item) => item.id === id) || EFFECTS[0];
      return `import { ${spec.component} } from 'opensuite/effects';

// on the whole page
<${spec.component} />

// only inside what it wraps
<${spec.component}>
  <section>…</section>
</${spec.component}>

// as a hook, with options, on a ref
import { ${spec.id}, useCursorEffect } from 'opensuite/effects';
useCursorEffect(${spec.id}, { ${spec.options[0] ? `${spec.options[0].key}: ${spec.options[0].value}` : ''} }, ref);

// without React: it returns the function that stops it
const stop = ${spec.id}(document.body);
stop();`;
    },
    props: null,
    notes: ["One effect alone, for the smallest bundle: import { ring } from 'opensuite/effects/ring'."],
  },
  orbs: {
    name: 'Voice orbs',
    say: `${ORBS.length} 3D orbs for a voice assistant. One component, VoiceOrb: the design prop picks the material, the state prop says what the assistant is doing (${ORB_STATES.map((state) => state.id).join(', ')}).`,
    needs: ['three'],
    item: 'orbs',
    list: ORBS,
    files: ['src/orbs/index.js', 'src/orbs/VoiceOrb.jsx', 'src/orbs/orbs.js', 'src/orbs/index.d.ts'],
    usage: (id = 'glass') => `import { VoiceOrb } from 'opensuite/orbs';

<VoiceOrb design="${id}" state="listening" size={220} />

// with your own audio: its loudness from 0 to 1, or the microphone itself
<VoiceOrb design="${id}" state="speaking" level={loudness} />
<VoiceOrb design="${id}" state="listening" mic={stream} />

// without React
import { voiceOrb } from 'opensuite/orbs';
const orb = voiceOrb(element, { design: '${id}' });
orb.state('thinking');
orb.level(0.6);
orb.stop();`,
    props: [
      ['design', "'glass'", `What it is made of: ${ORBS.map((item) => item.id).join(', ')}.`],
      ['state', "'idle'", 'What the assistant is doing: idle, listening, thinking or speaking.'],
      ['size', 'its box', 'Side in pixels. Left out, the orb fills the element it is in.'],
      ['level', 'made up', 'Loudness of your own audio, from 0 to 1. Left out, the orb makes up a voice while it listens and speaks.'],
      ['mic', 'none', 'A MediaStream, such as the microphone: the orb follows its loudness by itself.'],
      ['speed', '1', 'How fast it lives: 0.5 is half as fast.'],
      ['floor', 'true', 'The pool of light and the shadow under it.'],
      ['ref', 'none', 'Gives poke(), a little jump for a tap or a hover, and the canvas.'],
    ],
    notes: ['The orb draws with three.js, which has to be installed beside it.', "In Next.js the file that renders it needs 'use client'."],
  },
  spinners: {
    name: 'Loading spinners',
    say: `${SPINNERS.length} loading spinners, each with an idea of its own. One component, Spinner, drawn on a canvas in the colour of the text around it. Needs nothing.`,
    needs: [],
    item: 'spinners',
    list: SPINNERS,
    files: ['src/spinners/index.js', 'src/spinners/Spinner.jsx', 'src/spinners/spinners.js', 'src/spinners/index.d.ts'],
    usage: (id = 'orbit') => `import { Spinner } from 'opensuite/spinners';

<Spinner design="${id}" />

// bigger, slower, with one detail in another colour
<Spinner design="${id}" size={48} speed={0.8} accent="#c08081" />

// in a button: it takes the colour of the label
<button disabled>
  <Spinner design="${id}" size={16} /> Saving
</button>

// without React
import { spinner } from 'opensuite/spinners';
const wait = spinner(element, { design: '${id}' });
wait.stop();`,
    props: [
      ['design', "'orbit'", `Which one: ${SPINNERS.map((item) => item.id).join(', ')}.`],
      ['size', '32', 'Side in CSS pixels.'],
      ['color', 'the text colour', 'Any CSS colour.'],
      ['accent', 'same as the rest', 'The colour of the one detail that may differ.'],
      ['speed', '1', 'How fast it goes.'],
      ['label', "'Loading'", 'What a screen reader says.'],
    ],
    notes: ['It goes at half speed when the person asked for less motion.'],
  },
};

export const FAMILIES = Object.keys(FAMILY);

// A component is named family/id, the way the site names its pages: orbs/glass, spinners/eyes, examples/voice.
export const COMPONENTS = [
  ...FAMILIES.flatMap((family) =>
    FAMILY[family].list.map((item) => ({
      id: `${family}/${item.id}`,
      family,
      key: item.id,
      name: item.name,
      say: item.say,
      blurb: item.blurb,
      group: item.group,
      spec: item,
    })),
  ),
  ...EXAMPLES.map((item) => ({
    id: `examples/${item.id}`,
    family: 'examples',
    key: item.id,
    name: item.name,
    say: item.note,
    blurb: item.say || item.note,
    spec: item,
  })),
];

export const find = (id) => {
  const wanted = String(id || '').trim().toLowerCase().replace(/^#/, '');
  return COMPONENTS.find((item) => item.id === wanted) || COMPONENTS.find((item) => item.key === wanted) || COMPONENTS.find((item) => item.name.toLowerCase() === wanted);
};

export const list = (family) => COMPONENTS.filter((item) => !family || item.family === family);

export function search(query, limit = 12) {
  const words = String(query || '').toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1);
  if (!words.length) return [];
  return COMPONENTS.map((item) => {
    const name = `${item.id} ${item.name}`.toLowerCase();
    const family = item.family === 'examples' ? 'example screen page' : FAMILY[item.family].name.toLowerCase();
    const about = item.family === 'examples' ? '' : FAMILY[item.family].say.toLowerCase();
    const text = `${item.say} ${item.blurb} ${item.group || ''}`.toLowerCase();
    let score = 0;
    for (const word of words) {
      const stem = word.replace(/(ing|s)$/, '');
      if (name.includes(stem)) score += 5;
      if (text.includes(stem)) score += 2;
      if (family.includes(stem)) score += 3;
      else if (about.includes(stem)) score += 1;
    }
    return { item, score };
  })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((hit) => hit.item);
}

// The shadcn registry item that carries a component, and the files of the repository it is made of.
export const itemOf = (component) => {
  if (component.family === 'examples') return EXAMPLE_FILES[component.key].item;
  if (component.family === 'cursors') return `cursors-${component.key}`;
  return FAMILY[component.family].item;
};

export const sourcesOf = (component) => {
  if (component.family === 'examples') return EXAMPLE_FILES[component.key].files.map((file) => `site/examples/${file}`);
  if (component.family === 'cursors') return [...FAMILY.cursors.files, `dist/${component.key}.css`];
  if (component.family === 'effects') return [`src/effects/${component.key}.js`, 'src/effects/shared.js', 'src/effects/react.jsx', 'src/effects/index.d.ts'];
  return FAMILY[component.family].files;
};

export const exampleParts = (key) => EXAMPLE_FILES[key];

const table = (rows) => ['| Prop | Default | What it does |', '| --- | --- | --- |', ...rows.map((row) => `| ${row.join(' | ')} |`)].join('\n');
const code = (text, kind = 'jsx') => `\`\`\`${kind}\n${text}\n\`\`\``;

const install = (family, item) => {
  const needs = FAMILY[family]?.needs || [];
  return [
    '## Install',
    '',
    'The package, with everything in it:',
    '',
    code(`npm i opensuite${needs.length ? ` ${needs.join(' ')}` : ''}`, 'bash'),
    '',
    `Or the source in your project, with the shadcn CLI. No Tailwind and no components.json needed. The files land in ${HOME}:`,
    '',
    code(shadcnAdd(item), 'bash'),
    '',
    `With the second way, import from the folder instead of the package: '@/${HOME}/${family}' or the relative path to it. In a shadcn project set to plain JavaScript (tsx false in components.json) the CLI renames the type file to index.d.js: delete it, nothing imports it.`,
  ].join('\n');
};

// The card of one component: what get_component answers.
export function card(component) {
  if (component.family === 'examples') {
    const parts = EXAMPLE_FILES[component.key];
    return [
      `# ${component.name} (example)`,
      '',
      `${component.say} ${component.spec.say || ''}`.trim(),
      '',
      `A whole screen built with opensuite, ready to copy. See it: ${SITE}/#examples/${component.key}`,
      '',
      '## Install',
      '',
      code(shadcnAdd(parts.item), 'bash'),
      '',
      `It brings the screen (components/examples) and the opensuite families it uses: ${parts.uses.join(', ')}.`,
      '',
      `Source files: ${sourcesOf(component).join(', ')}. Read them with get_source.`,
    ].join('\n');
  }
  const family = FAMILY[component.family];
  const spec = component.spec;
  const props =
    component.family === 'effects'
      ? [...spec.options.map((option) => [option.key, String(option.value), option.about]), ['children', 'none', 'Left out, the effect works on the whole page. Given, only inside what the component wraps.']]
      : family.props;
  return [
    `# ${component.name} (${family.name.toLowerCase()})`,
    '',
    component.blurb,
    '',
    `See it: ${SITE}/#${component.id}`,
    '',
    install(component.family, itemOf(component)),
    '',
    '## Use',
    '',
    code(family.usage(component.key)),
    '',
    '## Props',
    '',
    table(props),
    '',
    ...family.notes.map((note) => `- ${note}`),
    '',
    `Source files: ${sourcesOf(component).join(', ')}.`,
  ].join('\n');
}

// One page for a whole family: what llms-full.txt is made of.
export function familyDoc(id) {
  const family = FAMILY[id];
  const rows = family.list.map((item) => `- \`${item.id}\` ${item.name}: ${item.blurb}`);
  const options =
    id === 'effects'
      ? ['', '## Options of each effect', '', ...EFFECTS.map((spec) => `- \`${spec.id}\` (${spec.component}): ${spec.options.map((option) => `${option.key} ${option.value}, ${option.about.toLowerCase().replace(/\.$/, '')}`).join('; ') || 'none'}.`)]
      : ['', '## Props', '', table(family.props)];
  return [
    `# ${family.name}`,
    '',
    family.say,
    '',
    install(id, family.item),
    id === 'cursors' ? `\nOne cursor alone, with its pictures inside the stylesheet: \`${shadcnAdd('cursors-<pack>')}\`.` : '',
    '',
    '## Use',
    '',
    code(family.usage()),
    ...options,
    '',
    ...family.notes.map((note) => `- ${note}`),
    '',
    `## The ${family.list.length}`,
    '',
    ...rows,
  ].join('\n');
}

export function examplesDoc() {
  return [
    '# Examples',
    '',
    'Whole screens built with opensuite. Each is one component and one stylesheet, ready to copy.',
    '',
    ...EXAMPLES.flatMap((item) => [
      `## ${item.name}`,
      '',
      `${item.note} ${item.say || ''}`.trim(),
      '',
      `- See it: ${SITE}/#examples/${item.id}`,
      `- Install: \`${shadcnAdd(EXAMPLE_FILES[item.id].item)}\``,
      '',
    ]),
  ].join('\n');
}

const INTRO = `opensuite is a React component library with four families: ${CURSORS.length} custom cursors, ${EFFECTS.length} cursor effects, ${ORBS.length} voice orbs for AI assistants and ${SPINNERS.length} loading spinners. Every piece also works without React, as a plain script. MIT licence.`;

export function llmsTxt() {
  return [
    '# opensuite',
    '',
    `> ${INTRO}`,
    '',
    `Install everything with \`npm i opensuite\` and import one family at a time: \`opensuite/cursors\`, \`opensuite/effects\`, \`opensuite/orbs\` (also needs \`three\`), \`opensuite/spinners\`. Or copy the source into a project with the shadcn CLI: \`${shadcnAdd('<name>')}\`, where the name is opensuite, cursors, cursors-<pack>, effects, orbs, spinners, voice-assistant, loading-states or landing.`,
    '',
    `An MCP server answers at ${MCP_URL} (Streamable HTTP, no sign-in) with four tools: ${TOOLS.map((tool) => tool.name).join(', ')}.`,
    '',
    '## Docs',
    '',
    ...FAMILIES.map((id) => `- [${FAMILY[id].name}](${SITE}/llms/${id}.md): ${FAMILY[id].say}`),
    `- [Examples](${SITE}/llms/examples.md): ${EXAMPLES.map((item) => item.name.toLowerCase()).join(', ')}, as whole screens to copy.`,
    `- [Everything in one file](${SITE}/llms-full.txt)`,
    '',
    '## Source',
    '',
    `- [Registry index](${SITE}/r/registry.json): every item the shadcn CLI can add, with its address.`,
    `- [GitHub](${REPO})`,
    '',
    '## Components',
    '',
    ...FAMILIES.flatMap((id) => [`### ${FAMILY[id].name}`, '', ...FAMILY[id].list.map((item) => `- ${id}/${item.id}: ${item.say}`), '']),
  ].join('\n');
}

export function llmsFull() {
  return [`# opensuite`, '', `> ${INTRO}`, '', `Site: ${SITE}. Source: ${REPO}. MCP server: ${MCP_URL}.`, '', ...FAMILIES.map((id) => familyDoc(id).replace(/^#/gm, '##')), examplesDoc().replace(/^#/gm, '##')].join('\n\n');
}
