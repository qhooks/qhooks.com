import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const modulePath = process.env.PLAYWRIGHT_MODULE || 'playwright';
const { chromium } = require(modulePath);
const root = resolve(process.argv[2] || '.');
const out = process.env.NAV_REPORT_DIR || resolve(root, '../navigation-evidence');
const live = process.env.NAV_LIVE === '1';
const origin = live ? 'https://qhooks.com' : 'http://127.0.0.1:5489';
const tabs = [
  { label: 'Trade', hash: '#/trade/pulse', path: '/' },
  { label: 'Hooks', hash: '#/hooks', path: '/hooks' },
  { label: 'Launch', hash: '#/launch', path: '/create' },
  { label: 'Community', hash: '#/community/boards', path: '/community' },
  { label: 'Portfolio', hash: '#/portfolio/holdings', path: '/portfolio' },
];
await mkdir(out, { recursive: true });
const results = [];
const browser = await chromium.launch({ headless: true, ...(process.env.NAV_CHROME ? { executablePath: process.env.NAV_CHROME } : {}) });
try {
  for (const width of [390, 1440]) {
    for (const kind of ['cold', 'tap', 'hash']) {
      for (const tab of tabs) {
        const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await context.route('**/*', async route => {
          const request = route.request(); const url = new URL(request.url());
          if (url.origin !== origin || request.method() !== 'GET') return route.abort();
          if (url.pathname.startsWith('/api/')) return route.fulfill({ json: { boards: [], lists: { trending: [], new: [], bonding: [], migrated: [] }, tokens: [], rows: [], orders: [], assets: [], items: [] } });
          if (live) return route.continue();
          let name = url.pathname === '/' ? 'home.html' : decodeURIComponent(url.pathname).replace(/^\//, '');
          if (name === 'app' || name === 'app/') name = 'app/index.html';
          if (['hooks', 'create', 'community', 'portfolio'].includes(name)) name += '.html';
          const file = resolve(root, name);
          if (!file.startsWith(root + sep)) return route.abort();
          try { if (!(await stat(file)).isFile()) throw Error(); return await route.fulfill({ path: file }); }
          catch { return route.fulfill({ status: 404, body: 'Fixture resource not found' }); }
        });
        try {
          await page.goto(origin + '/' + (kind === 'cold' ? tab.hash : '#/trade/discover'));
          if (kind === 'tap') {
            const links = page.locator('nav[aria-label="Main"] a').filter({ hasText: new RegExp('^' + tab.label + '$') });
            await links.first().waitFor({ state: 'attached' });
            const visible = await links.evaluateAll(nodes => nodes.map((node, index) => ({ index, visible: !!node.getClientRects().length })).filter(x => x.visible));
            assert.ok(visible.length, `${width}: ${tab.label} navigation is visible`);
            await links.nth(visible.at(-1).index).click();
          }
          if (kind === 'hash') {
            await page.locator('nav[aria-label="Main"]').first().waitFor({ state: 'attached' });
            await page.evaluate(hash => { location.hash = hash; }, tab.hash);
          }
          await page.waitForFunction(({ path }) => location.pathname === path || /Page not found/i.test(document.body.innerText), { path: tab.path });
          assert.doesNotMatch(await page.locator('body').innerText(), /Page not found/i);
          assert.equal(new URL(page.url()).pathname, tab.path);
          if (tab.path === '/') await page.locator('nav[aria-label="Main"]').first().waitFor({ state: 'attached' });
          else await page.locator('body').waitFor();
          await page.waitForTimeout(350);
          const body = await page.locator('body').innerText();
          assert.doesNotMatch(body, /Page not found/i, `${width} ${kind} ${tab.label}`);
          assert.ok(body.trim().length > 30, `${tab.label} has rendered content`);
          if (['/create', '/community', '/portfolio'].includes(tab.path))
            assert.equal(new URL(page.url()).searchParams.get('classic'), '1', 'Classic destination stays out of the app redirect loop');
          const location = page.url().replace(origin, '');
          results.push({ width, kind, tab: tab.label, input: tab.hash, location, noPageNotFound: true });
          if (kind === 'cold') await page.screenshot({ path: resolve(out, `${width}-${tab.label.toLowerCase()}.png`) }).catch(error => console.error('Screenshot unavailable:', width, tab.label, error.message.split('\n')[0]));
        } catch (error) {
          await page.screenshot({ path: resolve(out, `FAIL-${width}-${kind}-${tab.label}.png`) }).catch(() => {});
          throw Error(`${width} ${kind} ${tab.label} at ${page.url()}: ${(await page.locator('body').innerText()).slice(0,600)}`, { cause: error });
        } finally { await context.close(); }
      }
    }
  }
} finally { await browser.close(); }
await writeFile(resolve(out, 'navigation.json'), JSON.stringify({ passed: true, live, cases: results.length, results }, null, 2) + '\n');
console.log(`PASS navigation gate ${results.length} cold-load and navigation cases at 390 and 1440`);
