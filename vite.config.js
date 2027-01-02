import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

// A link preview needs the full address of its picture, and that is known only where the site is built to go online.
const preview = () => ({
  name: 'link-preview',
  transformIndexHtml(page) {
    const home = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    return home ? page.replaceAll('content="/og.jpg"', `content="https://${home}/og.jpg"`) : page;
  },
});

// The gallery: `npm run dev` to work on it, `npm run build` writes it to build/. The library itself is src/, dist/ and packs/.
export default defineConfig({
  // Tailwind is here for the shadcn/ui components of the gallery's frame (site/components), which import from '@/…'
  plugins: [react(), tailwindcss(), preview()],
  resolve: {
    alias: [
      { find: '@', replacement: here('./site') },
      // the examples of the gallery import the library by its name, the way a project that installed it does: here the name leads to the source
      { find: /^opensuite\/(cursors|effects|orbs|spinners)$/, replacement: here('./src/$1/index.js') },
      { find: /^opensuite\/(.+)\.css$/, replacement: here('./dist/$1.css') },
    ],
  },
  build: {
    outDir: 'build',
    // the drawings of the cursors stay files of their own: a cursor cannot be read out of a stylesheet that carries them all inline
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
});
