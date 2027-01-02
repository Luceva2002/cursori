// The addresses assistants and the shadcn CLI use, and the names of the tools the MCP server gives. Small, so the site can read it anywhere.
export const SITE = 'https://openswite.vercel.app';
export const REPO = 'https://github.com/Luceva2002/opensuite';
export const MCP_URL = `${SITE}/api/mcp`;
export const registryUrl = (item) => `${SITE}/r/${item}.json`;
export const shadcnAdd = (item) => `npx shadcn@latest add ${registryUrl(item)}`;

// Where the shadcn CLI puts the files, and how the code there is imported.
export const HOME = 'components/opensuite';

export const TOOLS = [
  { name: 'list_components', about: 'Every component, or the ones of one family.' },
  { name: 'search_components', about: 'Finds components by what they are or what they are for.' },
  { name: 'get_component', about: 'One component: what it does, how to install it, how to use it, its props.' },
  { name: 'get_source', about: 'The source files of a component, to read or to copy.' },
];
