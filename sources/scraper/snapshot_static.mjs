// Render every mirrored page in headless Chrome and save the finished DOM as a
// script-free copy, so content drawn by JavaScript (inline SVGs, etc.) is kept.
//
// usage: node sources/scraper/snapshot_static.mjs [mirror_dir]      (default: mirror)
// output: <mirror>/offline/static/<page path>/index.html — opens straight from disk.
// Needs: npm install --prefix tools   (uses the installed Google Chrome)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MIRROR = path.resolve(process.argv[2] || 'sources/official');
const OFFLINE = path.join(MIRROR, 'offline');
const PORT = 8150;
const BASE = `http://localhost:${PORT}`;
const pages = JSON.parse(fs.readFileSync(path.join(MIRROR, 'manifest.json'), 'utf8')).pages.map(p => p.path);
const mirrored = new Set(pages);

const server = spawn('python3', ['-I', path.join(path.dirname(fileURLToPath(import.meta.url)), 'serve_offline.py'), OFFLINE, String(PORT)], { stdio: ['ignore', 'pipe', 'ignore'] });
await new Promise(res => server.stdout.once('data', res));

// Turn the site-absolute URLs of a page saved at static/<pagePath>/index.html into
// relative ones; links to pages that aren't mirrored go to the live site.
function relativize(html, pagePath) {
  const up = '../'.repeat(pagePath.split('/').filter(Boolean).length + 1);
  html = html.replace(/(?<=["'\s(,=])\/(assets\/|_cdn\/|favicon\.png|favicon\.ico|site\.webmanifest)/g, `${up}$1`);
  return html.replace(/href="(\/[^"#]*)(#[^"]*)?"/g, (_, p, frag = '') => {
    const clean = p.replace(/\/$/, '') || '/';
    return mirrored.has(clean)
      ? `href="${up}static${clean}/index.html${frag}"`
      : `href="https://teenage.engineering${p}${frag}"`;
  });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); // analytics only; content is all local
  for (const pagePath of pages) {
    const page = await ctx.newPage();
    await page.goto(BASE + pagePath, { waitUntil: 'load' });
    await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }));
    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    const html = await page.evaluate(() => {
      // Scripts, and the analytics pixel (an <img> hitting /_api/mw/track/view).
      document.querySelectorAll('script, link[rel=modulepreload], img[src^="/_api/"]').forEach(e => e.remove());
      // From file:// the page's origin is opaque, so crossorigin <link>s (font preload,
      // lazily added CSS) would be blocked by CORS; plain links load fine.
      document.querySelectorAll('link[crossorigin]').forEach(e => e.removeAttribute('crossorigin'));
      // JS pins --client-width to the window's pixel width; the CSS default (100vw) adapts.
      const root = document.documentElement;
      root.style.removeProperty('--client-width');
      if (!root.getAttribute('style')) root.removeAttribute('style');
      return '<!DOCTYPE html>\n' + root.outerHTML;
    });
    const dest = path.join(OFFLINE, 'static', pagePath, 'index.html');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, relativize(html, pagePath));
    console.log('static', pagePath);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
