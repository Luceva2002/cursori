import { useState } from 'react';
import { HOME, MCP_URL, TOOLS, registryUrl, shadcnAdd } from '../agents/where.js';
import { CURSORS } from './catalog.js';
import { Code, Crumbs, Shelf, Table } from './parts.jsx';

// Where each assistant keeps its MCP servers. The address is the same everywhere.
const CLIENTS = [
  {
    id: 'claude',
    name: 'Claude Code',
    where: 'One command in a terminal, inside your project.',
    text: `claude mcp add --transport http opensuite ${MCP_URL}`,
  },
  {
    id: 'codex',
    name: 'Codex',
    where: 'One command in a terminal, or three lines in ~/.codex/config.toml.',
    text: `codex mcp add opensuite --url ${MCP_URL}

# or by hand, in ~/.codex/config.toml
[mcp_servers.opensuite]
url = "${MCP_URL}"`,
  },
  {
    id: 'grok',
    name: 'Grok Build',
    where: 'The editor that was called Cursor. In .cursor/mcp.json, in your project or in your home folder.',
    text: JSON.stringify({ mcpServers: { opensuite: { url: MCP_URL } } }, null, 2),
  },
  {
    id: 'other',
    name: 'Another',
    where: 'Any assistant that speaks MCP over Streamable HTTP. There is no key and no sign-in.',
    text: MCP_URL,
  },
];

const ASK = `Add a voice assistant screen with an opensuite orb: the buddy design, listening while I hold the button and speaking while the answer plays.

Put an opensuite spinner in the Save button while the form is sending.

Give this landing page the gem cursor from opensuite and a spotlight that follows it.`;

const READ = [
  ['/llms.txt', 'The map', 'What the library is, how to install it, and where every page below lives.'],
  ['/llms-full.txt', 'Everything', 'All four families and the examples in one file: usage, props, every design and what it does.'],
  ['/llms/orbs.md', 'One family', 'A page each for cursors, effects, orbs, spinners and examples, at /llms/<family>.md.'],
];

const ITEMS = [
  ['opensuite', 'All four families, with the chrome cursor.'],
  ['orbs', 'The voice orbs. Brings three.js.'],
  ['spinners', 'The loading spinners.'],
  ['effects', 'The cursor effects.'],
  ['cursors-gem', `One cursor with its script. There is one for each of the ${CURSORS.length}: cursors-<name>.`],
  ['voice-assistant', 'The voice assistant example, with the orbs.'],
  ['loading-states', 'The loading states example, with the spinners.'],
  ['landing', 'The landing page example, with the gem cursor and the effects.'],
];

/** Use with AI: how an assistant learns what the library has, so it writes the right import the first time. */
export default function AiPage() {
  const [using, setUsing] = useState('claude');
  const client = CLIENTS.find((item) => item.id === using);
  return (
    <>
      <div className="head">
        <Crumbs family={{ id: 'ai', name: 'Use with AI' }} />
        <div className="head-row">
          <h1>
            Ask your assistant, <em>it knows the library</em>.
          </h1>
        </div>
        <p className="lede">opensuite tells AI assistants what it has and how each piece is used, so they write the right import the first time. There are three ways in: a server they can ask, the whole library as plain text, and one command that copies the source.</p>
      </div>

      <Shelf title="MCP server" note="four tools, no key, no sign-in" />
      <div className="ai-pick">
        <div className="seg" role="group" aria-label="Assistant">
          {CLIENTS.map((item) => (
            <button key={item.id} type="button" aria-pressed={item.id === using} onClick={() => setUsing(item.id)}>
              {item.name}
            </button>
          ))}
        </div>
        <p className="note">{client.where}</p>
      </div>
      <Code text={client.text} />
      <div className="ai-table">
        <Table head={['Tool', 'What the assistant gets']} rows={TOOLS.map((tool) => [tool.name, tool.about])} />
      </div>

      <Shelf title="Then ask" note="in your own words" />
      <Code text={ASK} wrap />
      <p className="note">The assistant looks the piece up, reads how it is installed and used, and writes the code. It can read the source too, when it has to change something.</p>

      <Shelf title="llms.txt" note="the library as plain text" />
      <p className="note">For the assistants that read a page instead of calling a server. Paste an address into the chat, or let the assistant find it where it looks first.</p>
      <div className="ai-links">
        {READ.map(([href, name, about]) => (
          <a key={href} className="ai-link" href={href} target="_blank" rel="noreferrer">
            <b>{name}</b>
            <code>{href}</code>
            <span>{about}</span>
          </a>
        ))}
      </div>

      <Shelf title="shadcn CLI" note="the source in your project" />
      <p className="note">
        The command copies the files into <code>{HOME}</code> and installs what they need. It asks for no Tailwind and no components.json, and the code is yours to change. Each page of this site has its own command: pick shadcn where it says npm.
      </p>
      <Code text={shadcnAdd('opensuite')} />
      <div className="ai-table">
        <Table head={['Name', 'What it brings']} rows={ITEMS} />
      </div>
      <p className="note">
        The address is always <code>{registryUrl('<name>')}</code>. The whole list is in{' '}
        <a href="/r/registry.json" target="_blank" rel="noreferrer">
          registry.json
        </a>
        .
      </p>
    </>
  );
}
