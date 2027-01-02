// The MCP server of opensuite: assistants ask it what there is, how a piece is used, and for its source.
// It runs as a Vercel function at /api/mcp, speaks Streamable HTTP, keeps no session and needs no sign-in.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import * as z from 'zod/v4';
import { COMPONENTS, FAMILIES, FAMILY, REPO, SITE, TOOLS, card, find, itemOf, list, registryUrl, search, sourcesOf } from '../agents/docs.js';

const about = Object.fromEntries(TOOLS.map((tool) => [tool.name, tool.about]));
const text = (value) => ({ content: [{ type: 'text', text: value }] });
const miss = (id) => ({
  isError: true,
  content: [{ type: 'text', text: `No component is called "${id}". Names look like orbs/glass, spinners/eyes, cursors/gem, effects/ring or examples/voice. Use list_components or search_components to find one.` }],
});
const line = (item) => `- ${item.id}: ${item.name}. ${item.say}`;
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

// The files travel with the function. If one is missing there, the public repository has it.
async function source(path) {
  try {
    return await readFile(join(process.cwd(), path), 'utf8');
  } catch {
    const answer = await fetch(`https://raw.githubusercontent.com/${REPO.split('github.com/')[1]}/main/${path}`);
    if (!answer.ok) throw new Error(`${path} could not be read`);
    return answer.text();
  }
}

const BIG = 30000;

function build() {
  const server = new McpServer(
    { name: 'opensuite', title: 'opensuite', version: '0.3.0', websiteUrl: SITE },
    {
      instructions: `opensuite is a React component library: ${FAMILIES.map((id) => `${FAMILY[id].list.length} ${FAMILY[id].name.toLowerCase()}`).join(', ')}, plus whole example screens. Find a piece with search_components or list_components, read how to install and use it with get_component, and read its code with get_source.`,
    },
  );

  server.registerTool(
    'list_components',
    {
      title: 'List components',
      description: `${about.list_components} Families: ${FAMILIES.join(', ')}, examples.`,
      inputSchema: { family: z.enum([...FAMILIES, 'examples']).optional().describe('Only this family. Left out, all of them.') },
      annotations: readOnly,
    },
    async ({ family }) => {
      const groups = family ? [family] : [...FAMILIES, 'examples'];
      return text(
        groups
          .map((id) => {
            const items = list(id);
            const head = id === 'examples' ? 'Examples: whole screens to copy' : `${FAMILY[id].name}: ${FAMILY[id].say}`;
            return `## ${head}\n\n${items.map(line).join('\n')}`;
          })
          .join('\n\n'),
      );
    },
  );

  server.registerTool(
    'search_components',
    {
      title: 'Search components',
      description: `${about.search_components} For instance "voice assistant", "loading button", "metal cursor", "light that follows the mouse".`,
      inputSchema: { query: z.string().min(1).describe('A few words.'), limit: z.number().int().min(1).max(30).optional().describe('How many to return. Default 12.') },
      annotations: readOnly,
    },
    async ({ query, limit }) => {
      const hits = search(query, limit || 12);
      if (!hits.length) return text(`Nothing matches "${query}". The families are ${FAMILIES.join(', ')} and examples: list_components shows everything (${COMPONENTS.length} pieces).`);
      return text(`${hits.length} for "${query}", best first:\n\n${hits.map(line).join('\n')}\n\nget_component gives the install command, the usage and the props of one.`);
    },
  );

  server.registerTool(
    'get_component',
    {
      title: 'Get a component',
      description: `${about.get_component} The name is family/id, such as orbs/glass or spinners/eyes.`,
      inputSchema: { id: z.string().min(1).describe('family/id, as list_components and search_components give it.') },
      annotations: readOnly,
    },
    async ({ id }) => {
      const component = find(id);
      return component ? text(card(component)) : miss(id);
    },
  );

  server.registerTool(
    'get_source',
    {
      title: 'Get the source',
      description: `${about.get_source} Left without a file, it returns every file of the component, and only names the very long ones.`,
      inputSchema: {
        id: z.string().min(1).describe('family/id, such as effects/ring.'),
        file: z.string().optional().describe('One file alone, by its path or its name, such as orbs.js.'),
      },
      annotations: readOnly,
    },
    async ({ id, file }) => {
      const component = find(id);
      if (!component) return miss(id);
      const paths = sourcesOf(component);
      const wanted = file ? paths.filter((path) => path === file || path.endsWith(`/${file}`)) : paths;
      if (!wanted.length) return { isError: true, content: [{ type: 'text', text: `${component.id} has no file "${file}". Its files: ${paths.join(', ')}.` }] };
      const parts = [];
      for (const path of wanted) {
        const content = await source(path);
        if (!file && content.length > BIG) parts.push(`## ${path}\n\n${Math.round(content.length / 1000)} kB, left out for its length. Ask again with file "${path.split('/').pop()}" to read it.`);
        else parts.push(`## ${path}\n\n\`\`\`${path.split('.').pop()}\n${content}\n\`\`\``);
      }
      const notes = [`The shadcn CLI copies these into a project: npx shadcn@latest add ${registryUrl(itemOf(component))}`];
      if (component.family === 'cursors') notes.push(`The stylesheet points at pictures in packs/${component.key} of the repository (${REPO}). The registry item above carries them inside the stylesheet.`);
      return text(`# Source of ${component.id}\n\n${notes.join('\n')}\n\n${parts.join('\n\n')}`);
    },
  );

  return server;
}

const refuse = (res, status, message) => {
  res.writeHead(status, { 'Content-Type': 'application/json', Allow: 'POST, OPTIONS' });
  res.end(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message }, id: null }));
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID');
  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.method !== 'POST') return refuse(res, 405, `This is the opensuite MCP server. It answers POST only: add it to an assistant as shown at ${SITE}/#ai`);

  const server = build();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => {
    transport.close();
    server.close();
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error('opensuite mcp:', error);
    if (!res.headersSent) refuse(res, 500, 'Internal server error');
  }
}
