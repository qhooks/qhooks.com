// Dividends at launch (2026-12-01, Randall approved the feature; contract + design: work/qhooks-dividends-20261201).
// A launch with dividends goes through QDividendLaunch, which takes the exact factory call /create already builds
// (launch or launchPaired, the 13-field 'pq' layout), creates the launch's QDividendVault and launches with the vault as
// creator: the vault holds the LP-fee payout for good, pays the creator their part at every harvest and streams the
// holders' part to stakers, paid in the creator's picks (up to five) when they claim.
//
// OFF by default. The block shows only when DIVIDENDS_FLAG is on (or localStorage 'qhooks:flag:dividends' is '1', for
// review), the launcher address is set and has code on the chain, and the chain has an asset table below. Fee and reward
// wording needs Randall's yes before the flag goes on.

export const DIVIDENDS_FLAG = true;
/// QDividendLaunch, the same address on every chain (deterministic deployer, salt keccak256("qhooks.dividends.launch.v1")).
/// Stays null until /chain-setup?set=dividends has run on a chain and the address is confirmed there. Lowercase only: the
/// fee quote refuses a mixed-case destination, so anything else keeps the block hidden.
export const DIVIDEND_LAUNCHER = '0xc7f3de24cb327d5f6877906a65f64082fa8722a9';
/// launch(address,bytes,(uint16,address[],uint16[]))
export const DIVIDEND_LAUNCH_SELECTOR = '0xad575864';
/// claim((bool,(address,uint24,int24,address)[])[],uint256[],bool) on a vault
export const VAULT_CLAIM_SELECTOR = '0xf8e6c40f';
/// DividendLaunch(address indexed token, bytes32 indexed poolId, address indexed creator, address vault, address factory,
/// uint8 quoteIndex, uint16 shareBps, address[] assets, uint16[] weights, address sender). Show "launched by sender for
/// creator"; give verified/profile attribution only when creator == sender.
export const DIVIDEND_LAUNCH_TOPIC = '0xd2908bbe0a434b7ea2b143610994d671b8047e7756c18435ab12a46116d764e7';
export const SHARE_OPTIONS = Object.freeze([2500, 5000, 7500, 10000]);
export const DEFAULT_SHARE = 5000;
export const MAX_ASSETS = 5;
/// Gas the vault adds to a launch (measured on RH and Base forks: +0.30M to +0.60M); used only for the offline estimate.
export const DIVIDEND_EXTRA_GAS = 600000;
/// The factory selectors the launcher accepts (launch, launchPaired; the 13-field layout).
export const WRAPPABLE = Object.freeze(['0x00cadb72', '0x04e6619e']);

const ZERO = '0x0000000000000000000000000000000000000000';
const RH_USDG = '0x5fc5360d0400a0fd4f2af552add042d716f1d168';
const RH_WETH = '0x0bd7d308f8e1639fab988df18a8011f41eacad73';
const BASE_USDC = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913';

// What a creator may pick per chain, and the v4 pool tiers that reach it. RH stocks trade against USDG (the terminal's
// STOCK_ROUTE: ETH -> USDG 0.05% -> stock), all verified with liquidity on a fork 2026-12-01 (contract/script/Probe.s.sol).
// `stock: true` assets follow the stock-pair region rule: hidden where stock tokens aren't offered.
export const DIVIDEND_ASSETS = Object.freeze({
  '4663': Object.freeze([
    {symbol: 'TSLA', address: '0x322f0929c4625ed5bad873c95208d54e1c003b2d', stock: true, tier: [3000, 60]},
    {symbol: 'AAPL', address: '0xaf3d76f1834a1d425780943c99ea8a608f8a93f9', stock: true, tier: [3000, 60]},
    {symbol: 'SPY', address: '0x117cc2133c37b721f49de2a7a74833232b3b4c0c', stock: true, tier: [3000, 60]},
    {symbol: 'META', address: '0xc0d6457c16cc70d6790dd43521c899c87ce02f35', stock: true, tier: [3000, 60]},
    {symbol: 'PLTR', address: '0x894e1ec2d74ffe5aef8dc8a9e84686accb964f2a', stock: true, tier: [10000, 200]},
    {symbol: 'USDG', address: RH_USDG},
    {symbol: 'ETH', address: ZERO, native: true},
  ].map(Object.freeze)),
  '8453': Object.freeze([
    {symbol: 'ETH', address: ZERO, native: true},
    {symbol: 'cbBTC', address: '0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf', tier: [500, 10], viaEth: true},
    {symbol: 'AERO', address: '0x940181a94a35a4569e4529a3cdfb74e38fd98631', tier: [3000, 60]},
    {symbol: 'USDC', address: BASE_USDC},
  ].map(Object.freeze)),
});

const lc = a => String(a || '').toLowerCase();
const hop = (currency, [fee, tickSpacing]) => ({currency: lc(currency), fee, tickSpacing, hooks: ZERO});

/// The launch quotes dividends support per chain: RH standard (WETH) and the USDG pair; Base standard (USDC).
export function quoteSupported(chainId, quote) {
  const q = lc(quote), c = String(chainId);
  return c === '4663' ? q === RH_WETH || q === RH_USDG : c === '8453' ? q === BASE_USDC : false;
}

/// Assets offered for a chain and launch quote (stocks only where stock tokens are offered).
export function dividendAssets(chainId, quote, {stocksOk = false} = {}) {
  if (!quoteSupported(chainId, quote)) return [];
  return (DIVIDEND_ASSETS[String(chainId)] || []).filter(a => !a.stock || stocksOk);
}

/// The vault route from the launch's quote coin to an asset (the claim's `Route`), or null when there is none.
/// An empty hop list means "no swap": the asset is the quote itself, or native ETH unwrapped from WETH.
export function routeFor(chainId, quote, asset) {
  const c = String(chainId), q = lc(quote), a = lc(asset);
  const row = (DIVIDEND_ASSETS[c] || []).find(x => x.address === a);
  if (!row || !quoteSupported(c, q)) return null;
  if (a === q) return {fromNative: false, hops: []};
  if (c === '4663') {
    if (q === RH_WETH) {
      if (row.native) return {fromNative: false, hops: []}; // unwrap
      if (a === RH_USDG) return {fromNative: true, hops: [hop(RH_USDG, [500, 10])]};
      return {fromNative: true, hops: [hop(RH_USDG, [500, 10]), hop(a, row.tier)]};
    }
    // USDG pair
    if (row.native) return {fromNative: false, hops: [hop(ZERO, [500, 10])]};
    return {fromNative: false, hops: [hop(a, row.tier)]};
  }
  if (c === '8453') {
    if (row.native) return {fromNative: false, hops: [hop(ZERO, [500, 10])]};
    if (row.viaEth) return {fromNative: false, hops: [hop(ZERO, [500, 10]), hop(a, row.tier)]};
    return {fromNative: false, hops: [hop(a, row.tier)]};
  }
  return null;
}

/// Equal weights in bps that add up to 10000 (the first takes the remainder).
export function equalWeights(n) {
  if (!Number.isInteger(n) || n < 1 || n > MAX_ASSETS) throw new TypeError('Pick one to five assets.');
  const w = Array(n).fill(Math.floor(10000 / n));
  w[0] += 10000 - w.reduce((s, x) => s + x, 0);
  return w;
}

/// Checks a dividend setting the way the vault will (share 1%..100%, 1-5 distinct assets, weights >= 5% adding to 100%).
export function validateDividends({shareBps, assets, weights}) {
  if (!Number.isInteger(shareBps) || shareBps < 100 || shareBps > 10000) throw new TypeError('Choose a dividend share.');
  if (!Array.isArray(assets) || assets.length < 1 || assets.length > MAX_ASSETS) throw new TypeError('Pick one to five assets for dividends.');
  const set = new Set(assets.map(lc));
  if (set.size !== assets.length || assets.some(a => !/^0x[0-9a-f]{40}$/.test(lc(a)))) throw new TypeError('Pick each asset once.');
  if (!Array.isArray(weights) || weights.length !== assets.length || weights.some(w => !Number.isInteger(w) || w < 500) ||
    weights.reduce((s, w) => s + w, 0) !== 10000) throw new TypeError('Asset weights must add up to 100%.');
  return {shareBps, assets: assets.map(lc), weights: [...weights]};
}

const word = v => BigInt(v).toString(16).padStart(64, '0');
const addrWord = a => lc(a).slice(2).padStart(64, '0');

/// QDividendLaunch.launch(factory, factoryCall, (shareBps, assets, weights)) calldata.
export function encodeDividendLaunch(factory, factoryCall, d) {
  const {shareBps, assets, weights} = validateDividends(d);
  const call = lc(factoryCall);
  if (!/^0x([0-9a-f]{2})+$/.test(call) || !WRAPPABLE.includes(call.slice(0, 10))) throw new TypeError('This launch can’t carry dividends.');
  const body = call.slice(2), len = body.length / 2, padded = body.padEnd(Math.ceil(len / 32) * 64, '0');
  const tupleAt = 96 + 32 + padded.length / 2, n = assets.length;
  const tuple = word(shareBps) + word(96) + word(96 + 32 * (1 + n)) + word(n) + assets.map(addrWord).join('') + word(n) + weights.map(word).join('');
  return DIVIDEND_LAUNCH_SELECTOR + addrWord(factory) + word(96) + word(tupleAt) + word(len) + padded + tuple;
}

/// Reads a launcher calldata back (the pre-send check: what the wallet will sign is what the person saw).
export function decodeDividendLaunch(data) {
  const d = lc(data);
  if (!d.startsWith(DIVIDEND_LAUNCH_SELECTOR)) throw new TypeError('Not a dividend launch.');
  const b = d.slice(10), at = i => b.slice(i * 2, i * 2 + 64), num = i => Number(BigInt('0x' + at(i)));
  const factory = '0x' + at(0).slice(24), callAt = num(32), tupleAt = num(64);
  const len = num(callAt), call = '0x' + b.slice((callAt + 32) * 2, (callAt + 32 + len) * 2);
  const shareBps = num(tupleAt), aAt = tupleAt + num(tupleAt + 32), wAt = tupleAt + num(tupleAt + 64);
  const n = num(aAt), m = num(wAt);
  const assets = Array.from({length: n}, (_, i) => '0x' + at(aAt + 32 + 32 * i).slice(24));
  const weights = Array.from({length: m}, (_, i) => num(wAt + 32 + 32 * i));
  return {factory, call, shareBps, assets, weights};
}

/// Checks a transaction quoted for sending: to the launcher, wrapping a call to the expected factory, with the shown
/// settings. Returns the inner factory call ({to, data}) for the start-price check and the Launched-event read.
export function checkDividendTx(tx, {launcher, factory, dividends}) {
  if (lc(tx?.to) !== lc(launcher)) throw Error('The launch transaction changed. Review your launch again.');
  const d = decodeDividendLaunch(tx.data), want = validateDividends(dividends);
  if (d.factory !== lc(factory) || d.shareBps !== want.shareBps || d.assets.join() !== want.assets.join() || d.weights.join() !== want.weights.join())
    throw Error('Your dividend settings changed. Review your launch again.');
  return {to: d.factory, data: d.call};
}

/// The vault created by a confirmed dividend launch (from the launcher's DividendLaunch log), or null.
export function launchedVault(receipt, launcher) {
  const log = (receipt?.logs || []).find(l => lc(l.address) === lc(launcher) && lc(l.topics?.[0]) === DIVIDEND_LAUNCH_TOPIC);
  return log ? '0x' + lc(log.data).slice(2 + 24, 2 + 64) : null;
}

/// vault.claim(routes, minOut, fallbackToQuote) calldata, for the holder panel. The panel must quote the slices IN SEQUENCE
/// (each quote after the earlier slices' swaps), because slices that share a pool run one after another in the claim.
export function encodeClaim(routes, minOut, fallbackToQuote) {
  if (!Array.isArray(routes) || !Array.isArray(minOut) || routes.length !== minOut.length) throw new TypeError('Check the claim.');
  // Each Route is (bool fromNative, Hop[] hops): a dynamic tuple. Hop is (address, uint24, int24, address): static.
  const enc = routes.map(r => {
    const hops = r?.hops || [];
    return word(r?.fromNative ? 1 : 0) + word(64) + word(hops.length) +
      hops.map(h => addrWord(h.currency) + word(h.fee) + word(BigInt.asUintN(256, BigInt(h.tickSpacing))) + addrWord(h.hooks || ZERO)).join('');
  });
  const n = routes.length, offs = [];
  let at = 32 * n;
  for (const e of enc) { offs.push(at); at += e.length / 2; }
  const routesBlob = word(n) + offs.map(word).join('') + enc.join('');
  const minsBlob = word(n) + minOut.map(word).join('');
  return VAULT_CLAIM_SELECTOR + word(96) + word(96 + routesBlob.length / 2) + word(fallbackToQuote ? 1 : 0) + routesBlob + minsBlob;
}

/// Whether the block may show at all (the flag, a set launcher). Chain code is checked by the page.
export function dividendsFlagOn(storage = globalThis.localStorage) {
  let preview = false;
  try { preview = storage?.getItem('qhooks:flag:dividends') === '1'; } catch {}
  return (DIVIDENDS_FLAG || preview) && typeof DIVIDEND_LAUNCHER === 'string' && /^0x[0-9a-f]{40}$/.test(DIVIDEND_LAUNCHER);
}

const pct = bps => (bps % 100 ? (bps / 100).toFixed(2).replace(/0+$/, '') : String(bps / 100)) + '%';
const list = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];

/// Copy (pending Randall's yes on all fee/reward wording; see REPORT.md).
export const DIVIDEND_COPY = Object.freeze({
  title: 'Dividends',
  vaultLabel: 'Dividend vault (staked)',
  heldFees: 'Pay out held fees',
  noHeldFees: 'No held fees',
  retry: 'Retry',
  attribution: (creator, sender, short) => lc(creator) === lc(sender) ? 'launched by ' + short(creator) : 'launched by ' + short(sender) + ' for ' + short(creator),
  readError: 'Dividend fees cannot be read right now.',
  creatorLine: (bps, symbols) => 'Stakers get ' + pct(bps) + ' of your trading fees, paid in ' + list(symbols) + '. Set at launch.',
  collectNote: bps => bps >= 10000
    ? "Collect: stakers' 100% is paid out over the next day."
    : 'Collect: you get your ' + pct(10000 - bps) + " now; stakers' " + pct(bps) + ' is paid out over the next day.',
  toggle: 'Share fees with stakers',
  shareLabel: 'Share of your fees',
  assetsLabel: 'Paid in (up to 5)',
  lockedNote: 'Set in the launch and can’t be changed later.',
  pqNote: 'With dividends on, the dividend vault holds this launch’s fee settings for good, so no post-quantum key is needed.',
  poolsNote: 'Dividend launches use one pool.',
  pickNote: 'Pick at least one asset for dividends.',
  line: (shareBps, symbols) => shareBps >= 10000
    ? 'Stakers get all of your trading fees, paid in ' + list(symbols) + '.'
    : 'Stakers get ' + pct(shareBps) + ' of your trading fees, paid in ' + list(symbols) + '. You keep ' + pct(10000 - shareBps) + '.',
  summary: (shareBps, symbols) => 'Dividends: ' + pct(shareBps) + ' of fees to stakers, in ' + symbols.join(' · '),
});

// Strict ABI reader shared by the scheduled index and wallet read path.
export function decodeDividendEvent(log) {
  if (lc(log?.topics?.[0]) !== DIVIDEND_LAUNCH_TOPIC || log.topics.length !== 4) throw Error('Invalid dividend event');
  const body = String(log.data || '').replace(/^0x/, '');
  if (!/^(?:[0-9a-f]{64}){7,}$/i.test(body)) throw Error('Invalid dividend data');
  const wordAt = i => { if (!Number.isSafeInteger(i) || i < 0 || (i + 1) * 64 > body.length) throw Error('Invalid dividend offset'); return BigInt('0x' + body.slice(i * 64, (i + 1) * 64)); };
  const address = n => { if (n >> 160n) throw Error('Invalid dividend address'); return '0x' + n.toString(16).padStart(40, '0'); };
  const array = (offset, convert) => {
    if (offset % 32n || offset < 224n || offset > BigInt(body.length / 2 - 32)) throw Error('Invalid dividend offset');
    const at = Number(offset / 32n), n = wordAt(at);
    if (n < 1n || n > 5n) throw Error('Invalid dividend assets');
    return Array.from({length: Number(n)}, (_, i) => convert(wordAt(at + 1 + i)));
  };
  const bounded = (n, max) => { if (n > BigInt(max)) throw Error('Invalid dividend number'); return Number(n); };
  if (!log.topics.slice(1).every(t => /^0x[0-9a-f]{64}$/i.test(t))) throw Error('Invalid dividend topics');
  const assets = array(wordAt(4), address), weights = array(wordAt(5), n => bounded(n, 10000));
  if (assets.length !== weights.length || weights.reduce((a, b) => a + b, 0) !== 10000) throw Error('Invalid dividend weights');
  return {token: address(BigInt(log.topics[1])), poolId: lc(log.topics[2]), creator: address(BigInt(log.topics[3])),
    vault: address(wordAt(0)), factory: address(wordAt(1)), quoteIndex: bounded(wordAt(2), 255), shareBps: bounded(wordAt(3), 10000),
    assets, weights, sender: address(wordAt(6))};
}

export const VAULT_SELECTORS = Object.freeze({launcher: '0x7b7159bf', creator: '0x02d05d3f', share: '0x97aabf69', assets: '0x71a97305', owed: '0x3cce09f8', harvest: '0x4641257d', payCreator: '0xe00824bb'});
export const dividendEligible = (d, viewer) => !!d && lc(viewer) === lc(d.creator);
export const heldFeesAvailable = d => !!d?.creatorOwed?.some(n => BigInt(n) > 0n);
export const dividendAttribution = (d, short = a => a.slice(0, 6) + '…' + a.slice(-4)) => ({
  creator: d.creator, sender: d.sender, verifiedCreator: lc(d.creator) === lc(d.sender),
  profileCreator: lc(d.creator) === lc(d.sender) ? d.creator : null,
  attribution: DIVIDEND_COPY.attribution(d.creator, d.sender, short),
});
export function dividendHolder(holder, dividend, enabled = dividendsFlagOn()) {
  return enabled && dividend?.vault && lc(holder) === lc(dividend.vault)
    ? {label: DIVIDEND_COPY.vaultLabel, kind: 'staking', excluded: true, concentration: 'aggregate'} : null;
}

// Identification failures on a contract-shaped creator must reach the panel's retry UI.
export async function readDividendVault(launch, rpc, {enabled = dividendsFlagOn(), launcher = DIVIDEND_LAUNCHER} = {}) {
  if (!enabled || !launcher || !['4663', '8453'].includes(String(launch.chainId)) || lc(launch.creator) !== lc(launch.payout)) return null;
  const call = data => rpc('eth_call', [{to: launch.creator, data}, 'latest']);
  const code = await rpc('eth_getCode', [launch.creator, 'latest']);
  if (!code || code === '0x') return null;
  let origin;
  try { origin = await call(VAULT_SELECTORS.launcher); }
  catch (e) { if (e?.rpc?.code === 3 || /revert/i.test(e?.rpc?.message || '')) return null; throw e; }
  const addrResult = value => { if (!/^0x0{24}[0-9a-f]{40}$/i.test(value || '')) throw Error(DIVIDEND_COPY.readError); return lc('0x' + value.slice(-40)); };
  if (origin === '0x') return null;
  if (addrResult(origin) !== lc(launcher)) return null;
  const [creator, share, rawAssets] = await Promise.all([call(VAULT_SELECTORS.creator), call(VAULT_SELECTORS.share), call(VAULT_SELECTORS.assets)]);
  // assets() returns two dynamic arrays; reuse the event decoder with a synthetic static head.
  if (!/^0x(?:[0-9a-f]{64})+$/i.test(rawAssets || '')) throw Error(DIVIDEND_COPY.readError);
  const body = rawAssets.slice(2), at = i => BigInt('0x' + body.slice(i * 64, (i + 1) * 64));
  const array = offset => { if (offset % 32n || offset < 64n || offset > BigInt(body.length / 2 - 32)) throw Error(DIVIDEND_COPY.readError); const i = Number(offset / 32n), n = at(i); if (n < 1n || n > 5n || (i + 1 + Number(n)) * 64 > body.length) throw Error(DIVIDEND_COPY.readError); return Array.from({length: Number(n)}, (_, j) => at(i + 1 + j)); };
  const assets = array(at(0)).map(n => addrResult('0x' + n.toString(16).padStart(64, '0'))), weights = array(at(1)).map(Number);
  if (assets.length !== weights.length || weights.some(n => n < 0 || n > 10000) || weights.reduce((a,b) => a+b,0) !== 10000 || !/^0x[0-9a-f]{64}$/i.test(share) || BigInt(share) > 10000n) throw Error(DIVIDEND_COPY.readError);
  // Token fees are slot 0 and quote fees slot 1, independent of the chosen payout assets.
  const creatorOwed = await Promise.all([0, 1].map(i => call(VAULT_SELECTORS.owed + i.toString(16).padStart(64, '0')).then(v => { if (!/^0x[0-9a-f]{64}$/i.test(v)) throw Error(DIVIDEND_COPY.readError); return BigInt(v); })));
  return {vault: lc(launch.creator), creator: addrResult(creator), shareBps: Number(BigInt(share)), assets, weights, creatorOwed};
}
