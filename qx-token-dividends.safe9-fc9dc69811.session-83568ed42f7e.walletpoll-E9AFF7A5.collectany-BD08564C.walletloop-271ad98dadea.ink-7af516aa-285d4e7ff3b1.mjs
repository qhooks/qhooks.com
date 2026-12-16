import {dividendsFlagOn, DIVIDEND_LAUNCHER, routeFor, encodeClaim} from './qx-dividends.mjs';
import {keccak_256} from './full-launch/prototypes/qpools/client/vendor/hashes/sha3.js';
import {plainPoolKey, poolQuoteArgs} from './qx-best-pool.mjs';

const ZERO = '0x' + '0'.repeat(40);
const lc = x => String(x || '').toLowerCase();
const word = x => BigInt(x).toString(16).padStart(64, '0');
const aw = x => lc(x).slice(2).padStart(64, '0');
export const signature = s => '0x' + Array.from(keccak_256(new TextEncoder().encode(s)), x => x.toString(16).padStart(2, '0')).join('');
export const selector = s => signature(s).slice(0, 10);
const ws = h => { if (!/^0x(?:[0-9a-f]{64})+$/i.test(h || '')) throw Error(PANEL_COPY.readError); return h.slice(2).match(/.{64}/g).map(x => BigInt('0x' + x)); };
const address = n => '0x' + n.toString(16).padStart(40, '0');
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
export const PANEL_COPY = Object.freeze({
 title: 'Dividends', stakeRow: 'Your stake', readyRow: 'Ready to claim', stake: 'Stake', unstake: 'Unstake', claim: 'Claim', max: 'Max', retry: 'Retry',
 intro: (ticker, share, symbols) => `Stake ${ticker} to earn ${share / 100}% of its trading fees, paid in ${list(symbols)}.`,
 stakeNote: 'Unstake anytime. You earn from the moment you stake.',
 preview: (token, assets) => `You get ${token} and about ${list(assets)}.`,
 fallback: quote => `If an asset can't be bought right now, you get that part in ${quote} instead.`,
 claimed: amounts => `Claimed: ${list(amounts)} sent to your wallet.`,
 fellBack: (asset, quote) => `${asset} couldn't be bought right now, so that part came in ${quote}.`,
 nothing: 'Nothing to claim yet. New fees are paid out over the next day.',
 notStaked: "Tokens in your wallet don't earn. Stake them to start earning.",
 tokenOnly: ticker => `Claim ${ticker} only`, connect: 'Connect wallet', reading: 'Reading dividends…',
 readError: 'Dividends could not be read. Retry to refresh the amounts.', amountError: 'Enter an amount within your available balance.',
 changed: 'The wallet or token changed. Retry with the current wallet.', failed: 'The transaction did not go through.',
 confirmed: 'Transaction confirmed.', receiptError: 'Claim confirmed. Payment details could not be read. Retry to refresh the amounts.',
 estimate: value => `Approximately ${value} USD`, amount: action => `${action} amount`,
});

export async function detectDividend({chainId, token, rpc, pools, findLaunch, launcher = DIVIDEND_LAUNCHER}) {
 if (!launcher) return null;
 if (!findLaunch) ({findLaunch} = await import('./qx-simple-collect.collectany-2041B99C.ink-7af516aa-a96d11d85011.mjs'));
 let readError;
 const checkedRpc = async (...args) => { try { return await rpc(...args); } catch (e) { readError = e; throw e; } };
 const launch = await findLaunch(chainId, token, {rpc: checkedRpc, pools});
 if (!launch) { if (readError) throw readError; return null; }
 if (lc(launch.creator) !== lc(launch.payout)) return null;
 const vault = lc(launch.payout);
 const code = await rpc('eth_getCode', [vault, 'latest']);
 if (!/^0x[0-9a-f]+$/i.test(code || '') || /^0x0*$/i.test(code)) return null;
 const got = address(ws(await rpc('eth_call', [{to: vault, data: selector('LAUNCHER()')}, 'latest']))[0]);
 return lc(got) === lc(launcher) ? {...launch, vault} : null;
}

// Price each directed pool cumulatively, including shared prefixes of different asset routes.
// A hop receives the marginal output of its predecessor. Quotes never run concurrently.
export async function buildClaim({chainId, quote, quoteAmount, assets, weights, quoteHop, getRoute = routeFor}) {
 if (!assets.length || assets.length !== weights.length || weights.reduce((a, b) => a + b, 0) !== 10000) throw Error(PANEL_COPY.readError);
 const routes = [], minOut = [], expected = [], inputs = [], fallback = [], used = new Map();
 let left = BigInt(quoteAmount);
 for (let i = 0; i < assets.length; i++) {
  const amount = i === assets.length - 1 ? left : BigInt(quoteAmount) * BigInt(weights[i]) / 10000n;
  left -= amount; inputs.push(amount);
  const route = getRoute(chainId, quote, assets[i]);
  routes.push(route || {fromNative: false, hops: []}); fallback.push(!route);
  let out = amount, input = route?.fromNative ? ZERO : lc(quote);
  if (!route) out = 0n;
  for (const hop of route?.hops || []) {
   const key = [input, lc(hop.currency), hop.fee, hop.tickSpacing, lc(hop.hooks || ZERO)].join(':');
   const before = used.get(key) || 0n, after = before + out;
   const previous = before ? BigInt(await quoteHop(input, hop, before)) : 0n;
   const cumulative = after ? BigInt(await quoteHop(input, hop, after)) : 0n;
   used.set(key, after); out = cumulative - previous;
   if (out < 0n) throw Error(PANEL_COPY.readError);
   input = lc(hop.currency);
  }
  expected.push(out); minOut.push(out * 99n / 100n);
 }
 return {routes, minOut, expected, inputs, fallback, data: encodeClaim(routes, minOut, true)};
}

export function parseAmount(s, decimals) {
 if (!/^\d+(?:\.\d*)?$/.test(s) || (s.split('.')[1]?.length || 0) > decimals) throw Error(PANEL_COPY.amountError);
 const [a, b = ''] = s.split('.'); return BigInt(a) * 10n ** BigInt(decimals) + BigInt(b.padEnd(decimals, '0') || '0');
}
export function exactAmount(n, decimals) {
 const s = BigInt(n).toString().padStart(decimals + 1, '0');
 return decimals ? s.slice(0, -decimals) + (s.slice(-decimals).replace(/0+$/, '') ? '.' + s.slice(-decimals).replace(/0+$/, '') : '') : s;
}
const fmt = (n, d) => Number(exactAmount(n, d)).toLocaleString('en-US', {maximumSignificantDigits: 6});

export async function mountDividends(host, meta, io, {flag = dividendsFlagOn, rpc, findLaunch, launcher = DIVIDEND_LAUNCHER, quoteHop, stocksOk = () => false} = {}) {
 if (!flag() || !host || !meta?.token) return null;
 const doc = host.ownerDocument;
 if (!doc.getElementById('qx-dividends-style')) { const css = doc.createElement('link'); css.id = 'qx-dividends-style'; css.rel = 'stylesheet'; css.href = '/qx-token-dividends.css'; doc.head.append(css); }
 const h = (tag, attrs = {}, ...kids) => { const n = doc.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); n.append(...kids); return n; };
 const box = h('section', {class: 'qxd-panel ta-data-more', 'aria-label': PANEL_COPY.title}); host.append(box);
 let generation = 0, busy = false, disposed = false, latest, notice = '';
 const call = async (to, sig, args = '') => ws(await rpc('eth_call', [{to, data: selector(sig) + args}, 'latest']));
 const tokenInfo = async a => {
  if (a === ZERO) return {symbol: 'ETH', decimals: 18};
  const [d, raw] = await Promise.all([call(a, 'decimals()'), rpc('eth_call', [{to: a, data: selector('symbol()')}, 'latest'])]);
  const data = raw.slice(2), words = ws(raw); let text;
  if (words[0] === 32n) { const len = Number(words[1]); if (len > 128 || data.length < 128 + len * 2) throw Error(PANEL_COPY.readError); text = data.slice(128, 128 + len * 2); }
  else text = data.slice(0, 64).replace(/(?:00)+$/, '');
  const symbol = new TextDecoder().decode(Uint8Array.from(text.match(/../g) || [], x => parseInt(x, 16)));
  if (!symbol || d[0] > 36n) throw Error(PANEL_COPY.readError);
  return {symbol, decimals: Number(d[0])};
 };
 function statusError(e, status) { status.textContent = PANEL_COPY.readError + ' ' + (e?.message || ''); }
 async function draw() {
  if (disposed || busy) return; const gen = ++generation, me = io.address(); latest = null;
  box.hidden = false;
  const status = h('p', {role: 'status', 'aria-live': 'polite'}, notice || PANEL_COPY.reading);
  const retry = h('button', {type: 'button', class: 'qx-btn'}, PANEL_COPY.retry); retry.onclick = () => { notice = ''; void draw(); };
  box.replaceChildren(h('h3', {}, PANEL_COPY.title), status, retry);
  try {
   const launch = await detectDividend({...meta, rpc, findLaunch, launcher});
   if (disposed || gen !== generation) return;
   if (!launch) { box.replaceChildren(); box.hidden = true; return; } box.hidden = false;
   const v = launch.vault;
   const [share, packed, token, quote] = await Promise.all([call(v, 'shareBps()'), call(v, 'assets()'), tokenInfo(meta.token), tokenInfo(launch.quote)]);
   const aAt = Number(packed[0] / 32n), wAt = Number(packed[1] / 32n), n = Number(packed[aAt]);
   if (n < 1 || n > 5 || Number(packed[wAt]) !== n) throw Error(PANEL_COPY.readError);
   const assets = packed.slice(aAt + 1, aAt + 1 + n).map(address), weights = packed.slice(wAt + 1, wAt + 1 + n).map(Number);
   const infos = await Promise.all(assets.map(tokenInfo));
   if (disposed || gen !== generation || me !== io.address()) return;
   const intro = h('p', {}, PANEL_COPY.intro(token.symbol, Number(share[0]), infos.map(x => x.symbol)));
   // Region eligibility never filters launch assets or claims. No buy prompt is rendered for any region.
   const stockAllowed = stocksOk(); box.dataset.stocksOk = String(stockAllowed);
   box.replaceChildren(h('h3', {}, PANEL_COPY.title), intro, status, retry);
   if (!me) { status.textContent = PANEL_COPY.connect; return; }
   const stakeRow = h('div', {class: 'qxd-row'}, h('span', {}, PANEL_COPY.stakeRow), h('span', {}, PANEL_COPY.reading));
   const readyRow = h('div', {class: 'qxd-row'}, h('span', {}, PANEL_COPY.readyRow), h('span', {}, PANEL_COPY.reading));
   for (const row of [stakeRow, readyRow]) { const retryRow = h('button', {type: 'button', class: 'qx-btn'}, PANEL_COPY.retry); retryRow.onclick = () => { notice = ''; void draw(); }; retryRow.hidden = true; row.insertBefore(retryRow, row.lastChild); }
   box.insertBefore(stakeRow, status); box.insertBefore(readyRow, status);
   // Render the two money rows before reading; any failure leaves both present with a retry.
   const [stake, balance, earned] = await Promise.all([call(v, 'stakedOf(address)', aw(me)), call(meta.token, 'balanceOf(address)', aw(me)), call(v, 'earned(address)', aw(me))]);
   if (disposed || gen !== generation || me !== io.address()) return;
   let plan, quoteError;
   try { plan = await buildClaim({chainId: meta.chainId, quote: launch.quote, quoteAmount: earned[1], assets, weights, quoteHop}); } catch (e) { quoteError = e; }
   if (disposed || gen !== generation || me !== io.address()) return;
   const tokenPart = fmt(earned[0], token.decimals) + ' ' + token.symbol;
   const parts = infos.map((x, i) => plan?.fallback[i] ? fmt(plan.inputs[i], quote.decimals) + ' ' + quote.symbol : fmt(plan?.expected[i] || 0n, x.decimals) + ' ' + x.symbol);
   stakeRow.lastChild.textContent = fmt(stake[0], token.decimals) + ' ' + token.symbol;
   readyRow.lastChild.textContent = plan ? [tokenPart, ...parts].join(' + ') : PANEL_COPY.readError;
   readyRow.querySelectorAll('button').forEach(button => { button.hidden = !quoteError; });
   const components = [[earned[0], token, meta.token], ...infos.map((info, i) => [plan?.expected[i] || 0n, info, assets[i]])].filter(([amount]) => amount > 0n);
   if (plan && !plan.fallback.some(Boolean) && components.length && components.every(([, , asset]) => Number.isFinite(io.price?.(asset)) && io.price(asset) > 0)) { const total = components.reduce((sum, [amount, info, asset]) => sum + Number(exactAmount(amount, info.decimals)) * io.price(asset), 0); readyRow.append(h('span', {}, PANEL_COPY.estimate(total.toLocaleString('en-US')))); }
   const controls = h('div', {class: 'qxd-controls'});
   for (const [action, available] of [[PANEL_COPY.stake, balance[0]], [PANEL_COPY.unstake, stake[0]]]) {
    const input = h('input', {inputmode: 'decimal', type: 'text', 'aria-label': PANEL_COPY.amount(action), autocomplete: 'off'});
    const max = h('button', {type: 'button', class: 'qx-btn'}, PANEL_COPY.max); max.onclick = () => { input.value = exactAmount(available, token.decimals); };
    const button = h('button', {type: 'button', class: 'qx-btn'}, action);
    button.onclick = () => act(async assert => {
     const amount = parseAmount(input.value, token.decimals); if (amount <= 0n || amount > available) throw Error(PANEL_COPY.amountError);
     if (action === PANEL_COPY.stake) {
      const allowance = await call(meta.token, 'allowance(address,address)', aw(me) + aw(v)); assert();
      if (allowance[0] < amount) { await io.send({to: meta.token, data: selector('approve(address,uint256)') + aw(v) + word(amount), value: '0x0'}, update, assert); assert(); }
     }
     await io.send({to: v, data: selector(action === PANEL_COPY.stake ? 'deposit(uint256)' : 'withdraw(uint256)') + word(amount), value: '0x0'}, update, assert); return PANEL_COPY.confirmed;
    });
    controls.append(h('div', {class: 'qxd-amount'}, input, max, button));
   }
   const claim = h('button', {type: 'button', class: 'qx-btn qx-btn-primary'}, PANEL_COPY.claim), only = h('button', {type: 'button', class: 'qx-btn'}, PANEL_COPY.tokenOnly(token.symbol));
   claim.disabled = !plan || earned[0] === 0n && earned[1] === 0n; only.disabled = earned[0] === 0n;
   claim.onclick = () => act(async assert => {
    const now = await call(v, 'earned(address)', aw(me));
    const fresh = await buildClaim({chainId: meta.chainId, quote: launch.quote, quoteAmount: now[1], assets, weights, quoteHop}); assert();
    const receipt = await io.send({to: v, data: fresh.data, value: '0x0'}, update, assert); assert();
    return claimReceiptCopy(receipt, {vault: v, me, token: meta.token, tokenInfo: token, assets, infos, quote: launch.quote, quoteInfo: quote});
   });
   only.onclick = () => act(async assert => { const receipt = await io.send({to: v, data: selector('claimToken()'), value: '0x0'}, update, assert); assert(); return claimReceiptCopy(receipt, {vault: v, me, token: meta.token, tokenInfo: token, assets, infos, quote: launch.quote, quoteInfo: quote}); });
   controls.append(claim, only); box.insertBefore(controls, status);
   box.insertBefore(h('p', {}, PANEL_COPY.stakeNote), status);
   box.insertBefore(h('p', {}, PANEL_COPY.fallback(quote.symbol)), status);
   if (!stake[0]) box.insertBefore(h('p', {}, PANEL_COPY.notStaked), status);
   box.insertBefore(h('p', {}, quoteError ? PANEL_COPY.readError : earned[0] || earned[1] ? PANEL_COPY.preview(tokenPart, parts) : PANEL_COPY.nothing), status);
   retry.hidden = !notice && !quoteError;
   latest = {gen, me}; status.textContent = notice || (quoteError ? PANEL_COPY.readError : '');
   function update(s) { if (!disposed && gen === generation) status.textContent = s; }
   async function act(fn) {
    if (busy || !latest) return;
    const assert = () => { if (disposed || gen !== generation || me !== io.address()) throw Error(PANEL_COPY.changed); };
    busy = true; box.querySelectorAll('button,input').forEach(x => { x.disabled = true; });
    try { assert(); notice = await fn(assert); } catch (e) { notice = e?.message || PANEL_COPY.failed; }
    finally { busy = false; if (!disposed) void draw(); }
   }
  } catch (e) { if (!disposed && gen === generation) { for (const row of box.querySelectorAll('.qxd-row')) { row.lastChild.textContent = PANEL_COPY.readError; row.querySelectorAll('button').forEach(button => { button.hidden = false; }); } statusError(e, status); } }
 }
 const off = io.onChange?.(() => { generation++; latest = null; if (!busy) void draw(); });
 void draw(); return {refresh: draw, dispose() { disposed = true; generation++; off?.(); box.remove(); }};
}

// ABI from QDividendVault.sol: holder and asset are indexed; Claimed carries the token payment.
export const PAYMENT_TOPICS = Object.freeze({paid: signature('AssetPaid(address,address,uint256,uint256)'), fallback: signature('AssetFallback(address,address,uint256)'), claimed: signature('Claimed(address,uint256,uint256)')});
export function claimReceiptCopy(receipt, {vault, me, tokenInfo, assets, infos, quoteInfo}) {
 const amounts = [], notes = []; let seen = false;
 try {
  for (const log of receipt?.logs || []) {
   if (lc(log.address) !== lc(vault) || lc(log.topics?.[1]) !== '0x' + aw(me)) continue;
   const topic = lc(log.topics[0]);
   if (!Object.values(PAYMENT_TOPICS).includes(topic)) continue;
   const data = ws(log.data);
   if (topic === PAYMENT_TOPICS.claimed) { seen = true; if (data[0]) amounts.unshift(fmt(data[0], tokenInfo.decimals) + ' ' + tokenInfo.symbol); }
   else {
    const at = assets.map(lc).indexOf('0x' + lc(log.topics[2]).slice(-40)); if (at < 0) continue;
    if (topic === PAYMENT_TOPICS.paid) amounts.push(fmt(data[1], infos[at].decimals) + ' ' + infos[at].symbol);
    else { amounts.push(fmt(data[0], quoteInfo.decimals) + ' ' + quoteInfo.symbol); notes.push(PANEL_COPY.fellBack(infos[at].symbol, quoteInfo.symbol)); }
   }
  }
  return seen ? [PANEL_COPY.claimed(amounts), ...notes].join(' ') : PANEL_COPY.receiptError;
 } catch { return PANEL_COPY.receiptError; }
}

export function createQuoteHop({rpc, quoter, calldata}) {
 return async (input, hop, amount) => {
  const key = {...plainPoolKey(input, hop.currency, hop.fee, hop.tickSpacing), hooks: hop.hooks || ZERO};
  const args = poolQuoteArgs({hops: [{key, zeroForOne: key.currency0 === input}]}, amount);
  return ws(await rpc('eth_call', [{to: quoter, data: calldata(args.selector, args.types, args.values)}, 'latest']))[0];
 };
}

// The holder panel only displays existing stock picks; this matches the launch picker's stocksOk rule.
export const stocksOk = country => !!country && country !== 'US';

export async function mountTokenDividendsPage({document: doc = globalThis.document, window: win = globalThis.window} = {}) {
 if (!dividendsFlagOn()) return;
 const [{makeRpc}, wallet] = await Promise.all([import('./qx-simple-collect.collectany-2041B99C.ink-7af516aa-a96d11d85011.mjs'), import("/qx-chain.safe9-3a577e4a87.session-260f9321192a.walletpoll-01067495.walletloop-01067495664c.ink-7af516aa-26195d9db3ea.mjs")]);
 let mounted, key = '', version = 0;
 async function sync() {
  const display = win.qxTerminal?.display?.(), m = display?.meta;
  const official = doc.querySelector('[data-launch-caps][data-token]');
  const meta = m?.token ? m : !win.qxTerminal && official ? {chainId: official.dataset.chain, token: official.dataset.token} : null;
  const next = meta ? String(meta.chainId) + ':' + lc(meta.token) : '';
  if (key === next) return; key = next; const generation = ++version;
  mounted?.dispose(); mounted = null; if (!meta) return;
  const host = doc.getElementById('holders') || official?.parentElement;
  if (!host) return;
  const rpc = makeRpc(meta.chainId), quoter = wallet.QUOTER[String(meta.chainId)];
  const panel = await mountDividends(host, {...meta, pools: display?.pools}, {
   address: wallet.connectedAddress,
   send: (tx, on, assert) => wallet.send(meta.chainId, tx, on, assert),
   onChange: wallet.onWalletChange,
   price: asset => lc(asset) === lc(meta.token) ? win.qxTerminal?.display?.()?.summary?.priceUsd : undefined,
  }, {rpc, quoteHop: createQuoteHop({rpc, quoter, calldata: wallet.calldata}), stocksOk: () => stocksOk(null)});
  if (generation !== version) panel?.dispose(); else mounted = panel;
 }
 for (const event of ['qxt:paint', 'qxt:ready', 'qxt:clear', 'qxt:token']) doc.addEventListener(event, sync);
 void sync();
 return {dispose() { version++; mounted?.dispose(); for (const event of ['qxt:paint', 'qxt:ready', 'qxt:clear', 'qxt:token']) doc.removeEventListener(event, sync); }};
}
