// Shared by the tools that look at the site: opens it in Chrome and draws the cursor the page asks for,
// since a screenshot never shows the real one. They read the built site: run `npm run build` first.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };

export const serve = (root) =>
  new Promise((resolve) => {
    const server = createServer(async (request, response) => {
      const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
      try {
        const body = await readFile(join(root, path === '/' ? 'index.html' : path));
        response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'text/html' });
        response.end(body);
      } catch {
        response.writeHead(404).end();
      }
    });
    server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() }));
  });

export const open = async ({ width, height, scale = 2 }) => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  page.on('console', (message) => message.type() === 'error' && console.log('CONSOLE', message.text()));
  return { browser, page };
};

/** Puts on the page a picture of the cursor that the element under (x, y) asks for, with its tip there. */
export const drawCursor = (page, x, y) =>
  page.evaluate(
    ([px, py]) => {
      let fake = document.getElementById('fake-cursor');
      if (!fake) {
        fake = document.createElement('img');
        fake.id = 'fake-cursor';
        fake.style.cssText = 'position:fixed;left:0;top:0;width:40px;height:40px;pointer-events:none;z-index:2147483647';
        document.documentElement.append(fake);
      }
      const under = document.elementFromPoint(px, py);
      const asked = under ? getComputedStyle(under).cursor : '';
      const urls = [...asked.matchAll(/url\("([^"]+)"\)/g)].map((match) => match[1]);
      const hot = asked.match(/\)\s(\d+)\s(\d+),/);
      const src = urls.find((url) => url.includes('@2x')) ?? urls[0];
      if (src && fake.src !== src) fake.src = src;
      fake.style.visibility = src ? 'visible' : 'hidden';
      fake.style.transform = `translate(${px - (hot ? Number(hot[1]) : 0)}px, ${py - (hot ? Number(hot[2]) : 0)}px)`;
      return asked.slice(0, 60);
    },
    [x, y],
  );
