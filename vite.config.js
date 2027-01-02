import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// A link preview needs the full address of its picture, and that is known only where the site is built to go online.
const preview = () => ({
  name: 'link-preview',
  transformIndexHtml(page) {
    const home = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    return home ? page.replaceAll('content="/cover.jpg"', `content="https://${home}/cover.jpg"`) : page;
  },
});

// The gallery: `npm run dev` to work on it, `npm run build` writes it to build/. The library itself is src/, dist/ and packs/.
export default defineConfig({
  // Tailwind is here for the shadcn/ui components of the gallery's frame (site/components), which import from '@/…'
  plugins: [react(), tailwindcss(), preview()],
  resolve: { alias: { '@': fileURLToPath(new URL('./site', import.meta.url)) } },
  build: {
    outDir: 'build',
    // the drawings of the cursors stay files of their own: a cursor cannot be read out of a stylesheet that carries them all inline
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
});
