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
        const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await context.route('**/*', async route => {
          const request = route.request(); const url = new URL(request.url());
          if (url.origin !== origin || request.method() !== 'GET') return route.abort();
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
            await links.nth(visible.at(-1).index).click();
          }
          if (kind === 'hash') {
            await page.locator('nav[aria-label="Main"]').first().waitFor({ state: 'attached' });
            await page.evaluate(hash => { location.hash = hash; }, tab.hash);
          }
          const expectedFallback={Hooks:'/hooks',Launch:'/create',Community:'/community',Portfolio:'/portfolio'}[tab.label];
          const expectedRoot={Trade:'nav[aria-label=Main]',Hooks:'.hooks-page',Launch:'[data-testid=launch-page]',Community:'[data-testid=community-boards-content], .community-page',Portfolio:'[data-testid=portfolio]'}[tab.label];
          await page.waitForFunction(({hash,selector,fallback})=> /Page not found/i.test(document.body.innerText) ||
            (fallback && location.pathname===fallback && document.body.innerText.trim().length>30) ||
            (location.pathname==='/' && location.hash===hash && !!document.querySelector(selector)),
            {hash:tab.hash,selector:expectedRoot,fallback:expectedFallback});
          const reached = new URL(page.url());
          const fallbackPath = {Hooks:'/hooks',Launch:'/create',Community:'/community',Portfolio:'/portfolio'}[tab.label];
          const native = reached.pathname === '/';
          if (native) {
            assert.equal(reached.hash,tab.hash,'Native navigation keeps the requested route');
            const routeRoot={Trade:'.trade-page, .pulse-page, [data-page=trade]',Hooks:'.hooks-page',Launch:'[data-testid=launch-page]',Community:'[data-testid=community-boards-content], .community-page',Portfolio:'[data-testid=portfolio]'}[tab.label];
            if(tab.label!=='Trade')await page.locator(routeRoot).first().waitFor();
            await page.locator('nav[aria-label="Main"]').first().waitFor({state:'attached'});
          } else {
            assert.equal(reached.pathname,fallbackPath,'Excluded section reaches its working live page');
            if(tab.label!=='Hooks')assert.equal(reached.searchParams.get('classic'),'1','Handoff cannot loop back into v2');
          }
          await page.waitForTimeout(150);
          const body = await page.locator('body').innerText();
          assert.doesNotMatch(body,/Page not found/i,`${width} ${kind} ${tab.label}`);
          assert.ok(body.trim().length>30,`${tab.label} has rendered content`);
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
for(const width of[390,1440])for(const token of[{chain:'4663',address:'0xadaab8e4c0048d230dd67c9db920f23c7bf8eb43'},{chain:'8453',address:'0x4200000000000000000000000000000000000006'},{chain:'solana',address:'So11111111111111111111111111111111111111112'}]){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage();
 await context.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin!==origin||route.request().method()!=='GET')return route.abort();if(u.pathname.startsWith('/api/terminal/x/token/'))return route.fulfill({json:{chainId:token.chain,token:{address:token.address,symbol:'NAV',name:'Navigation token',decimals:token.chain==='solana'?9:18},priceUsd:1,liquidityUsd:100000}});if(u.pathname.startsWith('/api/'))return route.fulfill({json:{items:[],rows:[],tokens:[]}});if(live)return route.continue();const name=u.pathname==='/'?'home.html':decodeURIComponent(u.pathname).slice(1);try{return await route.fulfill({path:resolve(root,name)});}catch{return route.fulfill({status:404,body:'Fixture resource not found'});}});
 try{const hash='#/token/'+token.chain+'/'+token.address;await page.goto(origin+'/'+hash);await page.getByRole('heading',{name:'Navigation token',exact:true}).waitFor({timeout:20000});assert.equal(new URL(page.url()).pathname,'/');assert.equal(new URL(page.url()).hash,hash);assert.doesNotMatch(await page.locator('body').innerText(),/Page not found/);results.push({width,kind:'token-open',chain:token.chain,location:page.url().replace(origin,''),noPageNotFound:true});await page.screenshot({path:resolve(out,width+'-token-'+token.chain+'.png')});}finally{await context.close();}
}
// A directly opened token hash does not exercise the real Pulse row link.
for (const width of [390, 1440]) {
  const chain = '8453';
  const address = '0x4200000000000000000000000000000000000006';
  const pulseHash = '#/trade/pulse';
  const tokenHash = '#/token/' + chain + '/' + address;
  const tokenPath = '/api/terminal/x/token/' + chain + '/' + address;
  const token = { address, symbol: 'PULSE-NAV', name: 'Pulse navigation fixture', decimals: 18 };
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
      .getByRole('link', { name: 'PULSE-NAV, Base, open token', exact: true });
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
    results.push({ width, kind: 'pulse-token-tap', chain, input: pulseHash, location: '/' + tokenHash, noPageNotFound: true });
    await page.screenshot({ path: resolve(out, width + '-pulse-token-tap.png') });
  } catch (error) {
    await page.screenshot({ path: resolve(out, 'FAIL-' + width + '-pulse-token-tap.png') }).catch(() => {});
    throw error;
  } finally { await context.close(); }
}
} finally { await browser.close(); }
await writeFile(resolve(out, 'navigation.json'), JSON.stringify({ passed: true, live, cases: results.length, results }, null, 2) + '\n');
console.log(`PASS navigation gate ${results.length} cold-load and navigation cases at 390 and 1440`);
