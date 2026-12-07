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
  { label: 'Hooks', hash: '#/hooks', path: '/' },
  { label: 'Launch', hash: '#/launch', path: '/' },
  { label: 'Community', hash: '#/community/boards', path: '/' },
  { label: 'Portfolio', hash: '#/portfolio/holdings', path: '/' },
];
await mkdir(out, { recursive: true });
const results = [];
const browser = await chromium.launch({ headless: true, ...(process.env.NAV_CHROME ? { executablePath: process.env.NAV_CHROME } : {}) });
try {
  for (const width of [390, 1440]) {
    for (const kind of ['cold', 'tap', 'hash']) {
      for (const tab of tabs) {
        const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await context.route('**/*', async route => {
          const request = route.request(); const url = new URL(request.url());
          if (url.origin !== origin || request.method() !== 'GET') return route.abort();
          if (process.env.NAV_NEGATIVE_CLASSIC === '1') return route.fulfill({ contentType:'text/html', body: url.pathname === '/' ? '<script>location.replace("/portfolio?classic=1")</script>' : '<main>Classic Portfolio regression fixture must fail the native-only release gate.</main>' });
          if(url.pathname.startsWith('/api/terminal/x/token/')){const parts=url.pathname.split('/');return route.fulfill({json:{chainId:parts[5],token:{address:parts[6],symbol:'NAV',name:'Navigation token',decimals:parts[5]==='solana'?9:18},priceUsd:1,liquidityUsd:100000}});}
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
            await links.nth(visible.at(-1).index).tap();
          }
          if (kind === 'hash') {
            await page.locator('nav[aria-label="Main"]').first().waitFor({ state: 'attached' });
            await page.evaluate(hash => { location.hash = hash; }, tab.hash);
          }
          const expectedRoot={Trade:'section[data-market-page=pulse]',Hooks:'.hooks-page',Launch:'[data-testid=launch-page]',Community:'[data-testid=community-boards-content], .community-page',Portfolio:'[data-testid=portfolio]'}[tab.label];
          await page.waitForFunction(({hash,selector}) => location.pathname !== '/' || /Page not found/i.test(document.body.innerText) ||
            (location.hash===hash && !!document.querySelector(selector)), {hash:tab.hash,selector:expectedRoot});
          const reached = new URL(page.url());
          assert.equal(reached.pathname,'/','Every bottom tab must remain in the native app; classic destinations are forbidden');
          assert.equal(reached.searchParams.has('classic'),false,'Classic query is forbidden');
          assert.equal(reached.hash,tab.hash,'Native navigation keeps the requested route');
          await page.locator(expectedRoot).first().waitFor();
          await page.locator('nav[aria-label="Main"]').first().waitFor({state:'attached'});
          await page.waitForTimeout(150);
          const body = await page.locator('body').innerText();
          assert.doesNotMatch(body,/Page not found/i,`${width} ${kind} ${tab.label}`);
          assert.ok(body.trim().length>30,`${tab.label} has rendered content`);
          assert.deepEqual(errors, [], 'No page errors in native navigation');
          const location = page.url().replace(origin, '');
          results.push({ width, kind, tab: tab.label, input: tab.hash, location, noPageNotFound: true, nativeOnly: true });
          if (kind === 'cold') await page.screenshot({ path: resolve(out, `${width}-${tab.label.toLowerCase()}.png`) }).catch(error => console.error('Screenshot unavailable:', width, tab.label, error.message.split('\n')[0]));
        } catch (error) {
          await page.screenshot({ path: resolve(out, `FAIL-${width}-${kind}-${tab.label}.png`) }).catch(() => {});
          throw Error(`${width} ${kind} ${tab.label} at ${page.url()}: ${(await page.locator('body').innerText()).slice(0,600)}`, { cause: error });
        } finally { await context.close(); }
      }
    }
  }
for(const width of[390,1440])for(const token of[{chain:'4663',address:'0x5f2b0542caa2e6b8dab50bfa846063a723b5823b'},{chain:'8453',address:'0x4200000000000000000000000000000000000006'},{chain:'solana',address:'So11111111111111111111111111111111111111112'}]){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage();
 await context.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin!==origin||route.request().method()!=='GET')return route.abort();if(u.pathname.startsWith('/api/terminal/x/token/'))return route.fulfill({json:{chainId:token.chain,token:{address:token.address,symbol:'NAV',name:'Navigation token',decimals:token.chain==='solana'?9:18},priceUsd:1,liquidityUsd:100000}});if(u.pathname.startsWith('/api/'))return route.fulfill({json:{items:[],rows:[],tokens:[]}});if(live)return route.continue();const name=u.pathname==='/'?'home.html':decodeURIComponent(u.pathname).slice(1);try{return await route.fulfill({path:resolve(root,name)});}catch{return route.fulfill({status:404,body:'Fixture resource not found'});}});
 try{const hash='#/token/'+token.chain+'/'+token.address;await page.goto(origin+'/'+hash);await page.getByRole('heading',{name:'Navigation token',exact:true}).waitFor({timeout:20000});assert.equal(new URL(page.url()).pathname,'/');assert.equal(new URL(page.url()).hash,hash);assert.doesNotMatch(await page.locator('body').innerText(),/Page not found/);results.push({width,kind:'token-open',chain:token.chain,location:page.url().replace(origin,''),noPageNotFound:true});await page.screenshot({path:resolve(out,width+'-token-'+token.chain+'.png')});}finally{await context.close();}
}
// A directly opened token hash does not exercise the real Pulse row link.
for (const width of [390, 1440]) for (const subject of [{chain:'4663',name:'Robinhood',address:'0x5f2b0542caa2e6b8dab50bfa846063a723b5823b'},{chain:'8453',name:'Base',address:'0x4200000000000000000000000000000000000006'},{chain:'solana',name:'Solana',address:'So11111111111111111111111111111111111111112'}]) {
  const {chain,address} = subject;
  const pulseHash = '#/trade/pulse';
  const tokenHash = '#/token/' + chain + '/' + address;
  const tokenPath = '/api/terminal/x/token/' + chain + '/' + address;
  const token = { address, symbol: 'PULSE-NAV', name: 'Pulse navigation fixture', decimals: chain === 'solana' ? 9 : 18 };
  const row = { chainId: chain, token, priceUsd: 1, marketCapUsd: 123456, liquidityUsd: 100000 };
  const context = await browser.newContext({
    viewport: { width, height: 900 }, hasTouch: width === 390,
    reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  let pulseReads = 0;
  let tokenReads = 0;
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin || request.method() !== 'GET') return route.abort();
    if (url.pathname === '/api/terminal/pulse') {
      pulseReads++;
      return route.fulfill({ json: { version: 1, lists: { newPairs: [row] }, failed: [] } });
    }
    if (url.pathname === tokenPath) {
      tokenReads++;
      return route.fulfill({ json: row });
    }
    if (url.pathname.startsWith('/api/')) return route.fulfill({ json: { items: [], rows: [], tokens: [] } });
    if (live) return route.continue();
    const name = url.pathname === '/' ? 'home.html' : decodeURIComponent(url.pathname).slice(1);
    const file = resolve(root, name);
    if (!file.startsWith(root + sep)) return route.abort();
    try {
      if (!(await stat(file)).isFile()) throw Error();
      return await route.fulfill({ path: file });
    } catch { return route.fulfill({ status: 404, body: 'Fixture resource not found' }); }
  });
  try {
    await page.goto(origin + '/' + pulseHash);
    const link = page.getByRole('region', { name: 'Pulse', exact: true })
      .getByRole('link', { name: 'PULSE-NAV, '+subject.name+', open token', exact: true });
    await link.waitFor({ state: 'visible' });
    assert.ok(pulseReads > 0, 'rendered link comes from the Pulse fixture');
    assert.equal(new URL(page.url()).hash, pulseHash, 'start on the actual Pulse route');
    await Promise.all([
      page.waitForURL(url => url.origin === origin && url.pathname === '/' && url.hash === tokenHash),
      width === 390 ? link.tap() : link.click(),
    ]);
    await page.getByRole('heading', { name: token.name, exact: true }).waitFor();
    assert.ok(tokenReads > 0, 'token route loaded its matching detail fixture');
    assert.doesNotMatch(await page.locator('body').innerText(), /Page not found/i);
    assert.deepEqual(errors, [], 'no page errors in the Pulse interaction');
    results.push({ width, kind: 'pulse-token-tap', chain, input: pulseHash, location: '/' + tokenHash, noPageNotFound: true, nativeOnly: true });
    await page.screenshot({ path: resolve(out, width + '-pulse-token-tap-'+chain+'.png') });
  } catch (error) {
    await page.screenshot({ path: resolve(out, 'FAIL-' + width + '-pulse-token-tap-'+chain+'.png') }).catch(() => {});
    throw error;
  } finally { await context.close(); }
}
} finally { await browser.close(); }
await writeFile(resolve(out, 'navigation.json'), JSON.stringify({ passed: true, live, cases: results.length, results }, null, 2) + '\n');
console.log(`PASS navigation gate ${results.length} cold-load and navigation cases at 390 and 1440`);
