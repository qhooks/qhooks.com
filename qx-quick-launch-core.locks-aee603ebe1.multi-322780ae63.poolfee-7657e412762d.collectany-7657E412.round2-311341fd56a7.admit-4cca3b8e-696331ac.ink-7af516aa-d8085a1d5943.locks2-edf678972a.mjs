import{tableQuoteCode as __multiTableQuote}from"/qx-table-quotes.multi-cdd97ca308.mjs";
import {requireLaunchTicker} from './qx-launch-ticker.mjs';
import {LAUNCH_BUY_QUOTE,LAUNCH_BUY_QUOTE_CHAINS,TEAM_NATIVE_CHAINS,TEAM_BUY_LIVE,teamMeta} from './qx-team-buy-core.locks2-28e517c02f.mjs';
import {socialURL} from './qx-token-profile-core.mjs';
import {requireBannerHash} from './qx-token-banner.mjs';
// Quick launch (one transaction through QSimpleLaunch) and the launch-idea cards on /create.
// Public configuration and pure helpers only: no DOM, wallet, storage or network.
// Cards are built from the existing launch styles (CREATE_STYLES / presetRules / makeBlocks in qx-create-plan.mjs) and the
// block catalog. A card is shown only on chains whose chains.mjs row names a QSimpleLaunch factory (`simpleLaunch`).
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import {CREATE_STYLES,presetRules,makeBlocks,units} from './qx-create-plan.round2-7a73cc28dc1d.admit-4cca3b8e-f48c814a.ink-7af516aa-73a4df6d460e.locks2-298eec6840.mjs';
import {BLOCKS} from './qx-block-catalog.ink-7af516aa-76da512a2da8.locks2-54c01404c5.mjs';
import {BLOCK_BITS} from './full-launch/packages/multichain-launch/launch-blocks.locks2-3bf9b8e193.mjs';
import {nextChainFeePolicy} from '/full-launch/packages/multichain/fees.mjs';
import {RECAPTURE_OFFERED} from './qx-token-launch-options.locks-347f4778dc.collectany-2A4299C2.ink-7af516aa-2b6dc4d136d6.mjs';

// QSimpleLaunch style numbers (QSimpleLaunch.sol NONE..FLYWHEEL_STYLE; server/simple-launch.mjs STYLE_NAMES).
export const SIMPLE_STYLE_IDS = Object.freeze({none: 0, fair: 1, degen: 2, community: 3, hours: 4, burn: 5, flywheel: 6});
// Anti-snipe lengths the factory accepts (LaunchParams.snipeSeconds; 0 means the 15 s default).
export const SNIPE_OPTIONS = Object.freeze([15, 60, 300, 600]);
// Preset for everything the person does not type: the site's default 1% creator LP fee, no first buy, no reserve,
// the connected wallet as creator.
export const QUICK_PRESET = Object.freeze({fee: 10000, buyQuote: '0', minTokensOut: '0', reserveBps: 0});
// launch((string,string,string,uint8,uint24,bytes32,uint256,uint256,uint32,address,uint16)) on the deployed factory.
export const LAUNCH_SELECTOR = '0x30583324';
// launch((…, uint16 reserveBps, bytes32 pqKey, bool lockRoles)) on the next generation (chains.mjs simpleLaunchNext.abi 'pq').
export const LAUNCH_SELECTOR_PQ = '0x00cadb72';
/// launchPaired(LaunchParams (the 'pq' layout), uint8 quoteIndex) on the pairs launch contract.
export const LAUNCH_PAIRED_SELECTOR = '0x04e6619e';
export const LAUNCH_MULTI_SELECTOR = '0xed37f30b';
export const LAUNCHED_TOPIC = '0xb3dfc406bd21f3b0e4aec3411c79b38d392ec20d80835e456b24f42bc0ec245f';
export const META_LIMIT = 4096;
// Planning gas per style, measured on a Robinhood Chain fork (2026-11-08); a connected wallet's estimate replaces it.
export const PLANNING_GAS = Object.freeze({none: 600000, fair: 1100000, degen: 1100000, community: 1100000, hours: 1100000, burn: 1100000, flywheel: 2200000});

// Filter chips. A chip is shown only when at least one card on the selected chain carries it.
export const IDEA_GROUPS = Object.freeze([['all', 'All'], ['kits', 'Kits'], ['tokens', 'Tokens'], ['pools', 'Pools'], ['income', 'Income'], ['agents', 'Agents']]);

// Card copy. Every rule named here is set by the style's preset; nothing else is promised.
const ARB_CARD = {id: 'arb-burns', style: 'none', snipe: 15, group: 'tokens', name: 'Arb burns',
 what: 'Price gaps between pools buy and burn your token', why: 'A shared contract closes price gaps with other pools.'};
const CARDS = [
 // Kits (2026-11-12): Fair-preset launches with a longer anti-snipe window; numbers are QSimpleLaunch _preset FAIR and
 // QSimpleBlocks _blockCap. "floor" adds a next step on the done screen: /floor sends the pool's fees to a bid wall.
 {id: 'locked-pool', style: 'fair', snipe: 60, group: 'kits', kit: 'floor', name: 'One-tap locked pool',
  what: 'All your supply in one pool nobody can pull. A 50% anti-snipe charge fades to 0 over 60 seconds, with one buy cap per block shared by every wallet, then a 1% wallet cap and 30-second cooldown for ten minutes.',
  why: 'After launch, one more step turns your pool’s fees into a buy wall under the price.'},
 // "range" (2026-11-12): the same launch also makes the launch's own QRange and points its LP fees there (qx-range-kit.mjs).
 {id: 'auto-range', style: 'fair', snipe: 60, group: 'kits', kit: 'range', name: 'Adaptive liquidity',
  what: 'Your LP fees become liquidity in bands around the price, and the bands move with it after big moves. Same Fair start: a 50% anti-snipe charge fades to 0 over 60 seconds.',
  why: 'Fees keep liquidity around the price. Set up in the same launch; nobody can withdraw it.'},
 {id: 'bundle-shield', style: 'fair', snipe: 300, group: 'kits', name: 'Bundle shield',
  what: 'A 50% anti-snipe charge fades to 0 over five minutes, with one buy cap per block shared by every wallet, then a 1% wallet cap and 30-second cooldown for ten minutes.',
  why: 'Bundles of fresh wallets in the same block share one cap and pay the charge.'},
 {id: 'plain', style: 'none', snipe: 15, group: 'tokens', name: 'Plain token',
  what: 'Open trading from the first block. No tax, caps or launch games.',
  why: 'No extra tax on trades, only the pool fee, so every holder trades on the same terms.'},
 {id: 'fair', style: 'fair', snipe: 15, group: 'pools', name: 'Fair start',
  what: 'A 15-second anti-snipe charge, then a 1% wallet cap and 30-second cooldown for ten minutes.',
  why: 'Bots can’t scoop up the supply in the opening seconds.'},
 {id: 'fair-slow', style: 'fair', snipe: 600, group: 'pools', name: 'Slow fair start',
  what: 'The anti-snipe charge fades over ten minutes, with the same wallet cap and cooldown.',
  why: 'A longer window for people to buy in before bots can.'},
 {id: 'hours', style: 'hours', snipe: 15, group: 'pools', name: 'Market hours',
  what: 'Small charges that follow US stock market sessions, plus a storm fee when the price swings.',
  why: 'Sharp swings and sandwich bots pay more than steady trading.'},
 {id: 'burn', style: 'burn', snipe: 15, group: 'tokens', name: 'Burn engine',
  what: 'Every buy burns 2%. A 2% tax goes fully to buybacks that burn.',
  why: 'Supply only goes down as people trade.'},
 {id: 'community', style: 'community', snipe: 15, group: 'income', name: 'Holder first',
  what: 'Selling right after buying costs up to 10%, fading over three days. A 2% tax funds buybacks.',
  why: 'Quick flips pay more; people who hold pay less.'},
 {id: 'arena', style: 'degen', snipe: 15, group: 'income', name: 'Pot arena',
  what: 'A 15% launch tax falling to 3%, a 1% burn per buy, a biggest-buy pot and a last-buyer clock.',
  why: 'Trading charges fill two pots that buyers compete for.'},
 {id: 'stakers', style: 'flywheel', snipe: 15, group: 'income', name: 'Stakers’ share',
  what: 'A 2% tax: part funds buybacks that anyone can run every 15 minutes, part goes to stakers and referrers.',
  why: 'Holders who stake receive a share of every trade charge.'},
];

const addressOf = v => { const a = typeof v === 'string' ? v.toLowerCase() : ''; return /^0x[0-9a-f]{40}$/.test(a) && BigInt(a) !== 0n ? a : null; };
/// The start-cap generation of QSimpleLaunch on a chain (chains.mjs simpleLaunchNext), or null while it isn't deployed.
/// This is the feature flag: with it, new launches use that factory and can pick a starting market cap.
export function startCapFactory(chainId) { return CLEAN_LIVE.has(String(chainId)) ? cleanFactory(chainId) : addressOf(chainById(chainId)?.simpleLaunchNext?.address) || (multiLive(chainId) ? multiFactory(chainId) : null); }
/// The clean-token launch contract on a chain (chains.mjs simpleLaunchClean: full ERC-20 per launch, no clone), or null.
export function cleanFactory(chainId) { return addressOf(chainById(chainId)?.simpleLaunchClean?.address); }
// Chains where the clean-token launch contract has code (positives only, so a later deploy is picked up on the next check).
const CLEAN_LIVE = new Set(), CLEAN_CHECKED = new Map(), CLEAN_INFLIGHT = new Map(); // chain → time of the last negative check (rechecked after 30 s)
/// Checks once per page whether this chain's clean-token launch contract is deployed; from then on new launches go to it.
/// getCode(address) → hex runtime. Resolves true when it is in use, and reports whether it just switched (`changed`).
export async function primeCleanFactory(chainId, getCode, {background = false} = {}) {
 const id = String(chainId), a = cleanFactory(id);
 if (!a) return {live: false, changed: false};
 if (CLEAN_LIVE.has(id)) return {live: true, changed: false};
 const checked = CLEAN_CHECKED.get(id);
 if (checked && Date.now() - checked < 30000) return {live: false, changed: false};
 // One read at a time per chain; callers share it.
 let job = CLEAN_INFLIGHT.get(id);
 if (!job) {
  job = Promise.resolve().then(() => getCode(a)).catch(() => '0x').then(code => {
   CLEAN_INFLIGHT.delete(id);
   if (typeof code === 'string' && /^0x[0-9a-fA-F]{2,}$/.test(code)) { CLEAN_LIVE.add(id); return {live: true, changed: true}; }
   CLEAN_CHECKED.set(id, Date.now());
   return {live: false, changed: false};
  });
  CLEAN_INFLIGHT.set(id, job);
 }
 // A recheck after a known "not yet" runs in the background: the cost read never waits on it.
 if (background && checked) return {live: false, changed: false};
 return job;
}
// ---- Pairs (QSimpleLaunch v3, chains.mjs simpleLaunchPairs; Robinhood Chain) ----
/// The pairs launch contract on a chain, or null.
export function pairsFactory(chainId) { return addressOf(chainById(chainId)?.simpleLaunchPairs?.address); }
/// [{index, symbol, address, decimals, risk, usdPool}] a launch on this chain can pair with (beside the standard quote).
export function pairQuotes(chainId) {
 return (chainById(chainId)?.simpleLaunchPairs?.quotes || []).map(([index, symbol, address, decimals, risk, usdPool]) => ({index, symbol, address, decimals, risk, usdPool: usdPool || null}));
}
const PAIRS_LIVE = new Set(), PAIRS_CHECKED = new Map(), PAIRS_INFLIGHT = new Map();
/// Same as primeCleanFactory, for the pairs launch contract: pairs are offered only once it has code on the chain.
export async function primePairsFactory(chainId, getCode, {background = false} = {}) {
 const id = String(chainId), a = pairsFactory(id);
 if (!a) return {live: false, changed: false};
 if (PAIRS_LIVE.has(id)) return {live: true, changed: false};
 const checked = PAIRS_CHECKED.get(id);
 if (checked && Date.now() - checked < 30000) return {live: false, changed: false};
 let job = PAIRS_INFLIGHT.get(id);
 if (!job) {
  job = Promise.resolve().then(() => getCode(a)).catch(() => '0x').then(code => {
   PAIRS_INFLIGHT.delete(id);
   if (typeof code === 'string' && /^0x[0-9a-fA-F]{2,}$/.test(code)) { PAIRS_LIVE.add(id); return {live: true, changed: true}; }
   PAIRS_CHECKED.set(id, Date.now());
   return {live: false, changed: false};
  });
  PAIRS_INFLIGHT.set(id, job);
 }
 if (background && checked) return {live: false, changed: false};
 return job;
}
export function multiFactory(chainId) { return addressOf(chainById(chainId)?.simpleLaunchMulti?.address); }
export const multiQuotes = chainId => (chainById(chainId)?.simpleLaunchMulti?.quotes || []).map(([index, symbol, address, decimals, risk, usdPool]) => ({index, symbol, address, decimals, risk, usdPool: usdPool || null}));
const MULTI_LIVE = new Set(), MULTI_CHECKED = new Map(), MULTI_INFLIGHT = new Map();
/// Same as primeCleanFactory, for the pairs launch contract: pairs are offered only once it has code on the chain.
export async function primeMultiFactory(chainId, getCode, {background = false} = {}) {
 const id = String(chainId), a = multiFactory(id);
 if (!a) return {live: false, changed: false};
 if (MULTI_LIVE.has(id)) return {live: true, changed: false};
 const checked = MULTI_CHECKED.get(id);
 if (checked && Date.now() - checked < 30000) return {live: false, changed: false};
 let job = MULTI_INFLIGHT.get(id);
 if (!job) {
  job = Promise.resolve().then(() => getCode(a)).catch(() => '0x').then(code => {
   MULTI_INFLIGHT.delete(id);
   if (typeof code === 'string' && /^0x[0-9a-fA-F]{2,}$/.test(code)) { MULTI_LIVE.add(id); return {live: true, changed: true}; }
   MULTI_CHECKED.set(id, Date.now());
   return {live: false, changed: false};
  });
  MULTI_INFLIGHT.set(id, job);
 }
 if (background && checked) return {live: false, changed: false};
 return job;
}
export const multiLive = chainId => MULTI_LIVE.has(String(chainId)) && !!multiFactory(chainId);
/// Main keeps 70%; extras split 30%, with integer-bps remainder returned to main.
export function poolWeights(extras) {
 if (!Number.isInteger(extras) || extras < 0 || extras > 6) throw new TypeError('Choose up to six extra pools.');
 if (!extras) return [10000];
 const each = Math.floor(3000 / extras);
 return [10000 - each * extras, ...Array(extras).fill(each)];
}
/// Token has 18 decimals; pool ticks are on the contract's 200-tick grid (token as currency0).
export function alignTick({usdPerToken, quoteUsd, quoteDecimals}) {
 if (!(usdPerToken > 0) || !(quoteUsd > 0) || !Number.isFinite(usdPerToken) || !Number.isFinite(quoteUsd) || !Number.isInteger(quoteDecimals) || quoteDecimals < 0 || quoteDecimals > 36) throw new TypeError('Pool price unavailable.');
 return Math.round(Math.log(usdPerToken / quoteUsd * 10 ** quoteDecimals / 1e18) / Math.log(1.0001) / 200) * 200;
}
export const pairsLive = chainId => PAIRS_LIVE.has(String(chainId)) && !!pairsFactory(chainId);
/// pairStartAt(uint8 quoteIndex, uint256 steps) -> (address quote, int24 tick0, uint256 startCap)
export const pairStartAtCall = (quoteIndex, steps) => '0xfb079b35' + word(quoteIndex) + word(checkSteps(steps));
export function readPairStartAt(result) {
 if (typeof result !== 'string' || !/^0x[0-9a-f]{192}$/i.test(result)) return null;
 return readStartAt('0x' + result.slice(66));
}
/// USD per whole stock token from its USDG pool's sqrtPriceX96 (USDG 6 decimals, the stock 18).
export function usdFromSqrt(sqrtPriceX96, stockAddress, usdgAddress) {
 const p = (Number(BigInt(sqrtPriceX96)) / 2 ** 96) ** 2; // currency1 per currency0, raw units
 if (!(p > 0)) return null;
 const usdgIs0 = BigInt(usdgAddress) < BigInt(stockAddress);
 return (usdgIs0 ? 1 / p : p) * 1e12;
}

/// The QSimpleLaunch factory new launches go to on a chain, or null where none is deployed.
export function quickFactory(chainId) { return startCapFactory(chainId) || addressOf(chainById(chainId)?.simpleLaunch); }
/// True when new launches go to a factory whose launch() takes the post-quantum key fields.
export function pqFactory(chainId) { const c = chainById(chainId); if (multiLive(chainId) && quickFactory(chainId) === multiFactory(chainId)) return true; return !!startCapFactory(chainId) && (CLEAN_LIVE.has(String(chainId)) ? c?.simpleLaunchClean?.abi : c?.simpleLaunchNext?.abi) === 'pq'; }

// ---- Starting market cap (start-cap generation; work/qhooks-startcap-20261108/DESIGN.md §1, §6) ----
// The creator picks steps 0..161 above the chain's standard start: each step is one 200-tick spacing (price x 1.0202).
// 0 is today's standard start. The steps ride in the high 16 bits of LaunchParams.snipeSeconds.
export const START_STEPS_MAX = 161, START_STEP_RATIO = 1.0202;
export const START_TIERS = Object.freeze([['standard', 'Standard', 0], ['floor', '$20K start', 20000], ['high', '$50K start', 50000], ['custom', 'Custom', null]]);
export const START_CAP_SELECTOR = '0xf691877e'; // startAt(uint256) -> (int24 tick0, uint256 startCap)
export const startAtCall = steps => START_CAP_SELECTOR + word(checkSteps(steps));
export function checkSteps(steps) {
 const n = Number(steps);
 if (!Number.isInteger(n) || n < 0 || n > START_STEPS_MAX) throw new TypeError('Choose a starting market cap between the standard start and 25x.');
 return n;
}
/// Steps for a USD target, from the chain's standard start cap in USD: round(ln(target / standard) / ln(1.0202)), 0..161.
export function stepsForUsd(targetUsd, standardUsd) {
 if (!(targetUsd > 0) || !(standardUsd > 0)) return 0;
 return Math.min(START_STEPS_MAX, Math.max(0, Math.round(Math.log(targetUsd / standardUsd) / Math.log(START_STEP_RATIO))));
}
/// Estimated cap after `steps` (display only; the factory's startAt is exact).
export const capAtSteps = (standard, steps) => standard * START_STEP_RATIO ** steps;
/// (tick0, startCap) from a startAt(steps) result.
export function readStartAt(result) {
 if (typeof result !== 'string' || !/^0x[0-9a-f]{128}$/i.test(result)) return null;
 const raw = BigInt('0x' + result.slice(2, 66)), tick = raw >= 1n << 255n ? raw - (1n << 256n) : raw;
 return {tick0: Number(tick), startCapWei: BigInt('0x' + result.slice(66, 130))};
}
/// "$4K", "$20K", "$1.2M" for chips and labels.
export function usdShort(v) {
 if (!(v > 0)) return '';
 return v >= 1e6 ? '$' + +(v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? '$' + Math.round(v / 1e3) + 'K' : '$' + Math.round(v);
}
/// Blocks a style switches on, from CREATE_STYLES and makeBlocks (the same source the guided flow uses).
export function styleBlocks(styleId, chainId = '4663') {
 const p = CREATE_STYLES.find(s => s.id === styleId);
 if (!p) return [];
 const cfg = {chainId: String(chainId), style: styleId, liquidity: '1', ...presetRules(styleId)};
 const mask = BigInt(JSON.parse(makeBlocks(cfg, '0x' + '1'.repeat(40))).mask);
 return BLOCKS.filter(b => b.id in BLOCK_BITS && (mask >> BigInt(BLOCK_BITS[b.id])) & 1n).map(b => ({id: b.id, name: b.name, line: b.line || ''}));
}
// Base prices with its own call quote (qx-base-call-fees.mjs: L1 data fee); the other chains with the shared next-chain quote.
export function quickFeeSupported(chainId) { if (String(chainId) === '8453') return true; try { nextChainFeePolicy(String(chainId)); return true; } catch { return false; } }
/// Launch-idea cards that deploy on this chain (none when the chain has no factory).
export function ideaCards(chainId, {chain: chainOverride} = {}) {
 if (!quickFactory(chainId)) return [];
 if (!quickFeeSupported(chainId)) return [];
 const cap = !!startCapFactory(chainId), chain = chainOverride || chainById(chainId), arb = chain?.arbRecapture;
 // Arb recapture card only where the executor trusts the factory new launches go to.
 const recap = !!arb?.executor && !!arb?.simpleLaunch && String(arb.simpleLaunch).toLowerCase() === quickFactory(chainId);
 // The "Arb burns" card is offered only while recapture is offered (keeper send-off; main, 2026-12-02).
 const cards = recap && RECAPTURE_OFFERED === true ? [...CARDS, ARB_CARD] : CARDS;
 return cards.filter(c => c.style in SIMPLE_STYLE_IDS && CREATE_STYLES.some(s => s.id === c.style) && SNIPE_OPTIONS.includes(c.snipe) && (cap || !c.startUsd))
  .map(c => Object.freeze({...c, styleName: CREATE_STYLES.find(s => s.id === c.style).name, blocks: styleBlocks(c.style, chainId), chip: cap && c.startUsd ? 'Starts at ' + usdShort(c.startUsd) : null}));
}
export const ideaCard = (chainId, id) => ideaCards(chainId).find(c => c.id === id) || null;
export const visibleGroups = cards => IDEA_GROUPS.filter(([id]) => cards.length && (id === 'all' || cards.some(c => c.group === id)));

const enc = new TextEncoder();
const word = v => BigInt(v).toString(16).padStart(64, '0');
const hexOf = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
function stringTail(s) {const b = enc.encode(s), h = hexOf(b);return word(b.length) + h.padEnd(Math.ceil(h.length / 64) * 64, '0');}

/// A token image is required to launch (2026-11-10).
export const NEED_IMAGE = 'Add an image for your token.';
/// Checks name, ticker and the token's meta JSON. Throws a plain sentence.
export function validateQuick({name, symbol, image = '', banner = '', description = '', x = '', telegram = '', website = '', teamBuy = null, buyQuote = 0n}) {
 if (BigInt(buyQuote ?? 0) < 0n) throw new TypeError('Enter the first buy as a number, like 0.05.');
 if (teamBuy?.__error) throw new TypeError(teamBuy.__error);
 const n = String(name ?? '').trim(), s = String(symbol ?? '').toUpperCase();
 if (!n || !n.isWellFormed() || enc.encode(n).length > 64) throw new TypeError('Enter a token name, up to 64 characters.');
 requireLaunchTicker(s);
 if (!image) throw new TypeError(NEED_IMAGE);
 if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) throw new TypeError('Choose a PNG, JPEG or WebP image.');
 requireBannerHash(banner);
 const meta = quickMeta({image,banner,description,x,telegram,website,teamBuy});
 if (enc.encode(meta).length > META_LIMIT) throw new TypeError('Choose a smaller image.');
 return {name: n, symbol: s, meta};
}
export function quickMeta({image='',banner='',description='',x='',telegram='',website='',teamBuy=null}){
 const text=String(description).trim();if(text.length>160||!text.isWellFormed()||/[\r\n]/.test(text))throw new TypeError('Keep the description to one line, up to 160 characters.');
 const links={x:socialURL(x,'x'),telegram:socialURL(telegram,'telegram'),website:socialURL(website,'website')};
 return JSON.stringify({...(image?{image}:{}),...(banner?{banner}:{}),...(text?{description:text}:{}),...Object.fromEntries(Object.entries(links).filter(([,v])=>v)),...(teamMeta(teamBuy)?{team_buy:teamMeta(teamBuy)}:{}),launchedFrom:'create-quick'});
}

/// A quote is a table index or an ERC-20 address encoded as uint160 in uint256[].
export function quoteCode(value){return __multiTableQuote(value);}
/// Calldata for QSimpleLaunch.launch from the card preset and the three typed fields.
export function encodeQuickLaunch({name, symbol, image = '', banner = '', description = '', x = '', telegram = '', website = '', style, snipe = 15, salt, steps = 0, startCap = false, pq = false, pqKey = null, lockRoles = false, quoteIndex = 0, quotes = null, ticks = null, weights = null, buyQuote = 0n, minTokensOut = 0n, launchBuyQuote = LAUNCH_BUY_QUOTE, teamBuy = null, lpFeePpm = QUICK_PRESET.fee}) {
 const multi = quotes !== null, codes = multi && Array.isArray(quotes) ? quotes.map(quoteCode) : [];
 if (multi && (!pq || !startCap || !Array.isArray(quotes) || quotes.length < 1 || quotes.length > 8 || new Set(codes.map(String)).size !== quotes.length || !Array.isArray(ticks) || ticks.length !== quotes.length || ticks.some((t,i) => !Number.isInteger(t) || t % 200 || Math.abs(t) > 887200 || codes[i]>=256n&&t===0))) throw new TypeError('Choose valid pools and starting prices.');
 if (multi && (!Array.isArray(weights) || weights.length !== quotes.length || weights.some(w => !Number.isInteger(w) || w < 500 || w > 10000) || weights.reduce((sum, w) => sum + w, 0) !== 10000)) throw new TypeError('Pool weights must add up to 10000, with at least 500 per pool.');
 if (multi && style === 'flywheel' && (quotes.length !== 1 || codes[0] !== 0n)) throw new TypeError('Stakers’ share launches use one standard pool.');
 const qi = Number(multi ? codes[0]<256n?codes[0]:0 : quoteIndex);
 if (!Number.isInteger(qi) || qi < 0 || qi > 255) throw new TypeError('Choose a pair.');
 if (qi && (!pq || !startCap)) throw new TypeError('Pairs need the pairs launch contract on this chain.');
 if (qi && style === 'flywheel') throw new TypeError('Stakers’ share launches pair with ETH only.');
 const v = validateQuick({name, symbol, image,banner,description,x,telegram,website,teamBuy});
 // Team buy (2026-11-21): optional first buy in the launch call (wrapped-native quote chains pay it with the call's value).
 const buy = BigInt(buyQuote || 0); if (buy < 0n || buy >= (1n << 128n)) throw new TypeError('Check the first buy amount.');
 if (buy > 0n && !launchBuyQuote && (multi || qi)) throw new TypeError('A first buy is available on single-pool launches.');
 if (!(style in SIMPLE_STYLE_IDS)) throw new TypeError('Choose a launch idea.');
 if (!SNIPE_OPTIONS.includes(Number(snipe))) throw new TypeError('Choose a supported anti-snipe length.');
 if (!/^0x[0-9a-f]{64}$/i.test(salt || '')) throw new TypeError('Missing launch salt.');
 const st = checkSteps(steps);
 // Only the start-cap generation reads the high bits; the live factory refuses them, so never send them there.
 if (st && !startCap) throw new TypeError('A starting market cap needs the newer launch contract on this chain.');
 const key = pqKey == null ? null : String(pqKey).toLowerCase();
 if (key !== null && (!pq || !/^0x[0-9a-f]{64}$/.test(key) || BigInt(key) === 0n)) throw new TypeError('A post-quantum key needs the newer launch contract on this chain.');
 if (lockRoles && (!pq || key !== null)) throw new TypeError('Locking fee routing can’t be combined with a post-quantum key.');
 const tails = [stringTail(v.name), stringTail(v.symbol), stringTail(v.meta)], head = (pq ? 13 : 11) * 32;
 const offsets = [head, head + tails[0].length / 2, head + (tails[0].length + tails[1].length) / 2];
 const p = QUICK_PRESET;const fee=Number(lpFeePpm);if(![10000,20000,30000,40000,50000].includes(fee))throw new TypeError("Choose a pool fee from 1% to 5%.");
 const tuple = offsets.map(word).join('') + word(SIMPLE_STYLE_IDS[style]) + word(fee) + salt.slice(2).toLowerCase() + word(buy) + word(launchBuyQuote ? checkedMinimum(minTokensOut) : p.minTokensOut) +
  word(st * 65536 + Number(snipe)) + word(0) + word(p.reserveBps) + (pq ? (key ? key.slice(2) : word(0)) + word(lockRoles ? 1 : 0) : '') + tails.join('');
 if (multi) {
  const qs = word(codes.length) + codes.map(word).join(''), ts = word(ticks.length) + ticks.map(t => word(BigInt.asUintN(256, BigInt(t)))).join(''), ws = word(weights.length) + weights.map(word).join('');
  return LAUNCH_MULTI_SELECTOR + word(128) + word(128 + tuple.length / 2) + word(128 + (tuple.length + qs.length) / 2) + word(128 + (tuple.length + qs.length + ts.length) / 2) + tuple + qs + ts + ws;
 }
 // launchPaired(params, uint8 quoteIndex): the tuple's head offset is 64, then the index, then the same tuple.
 if (qi) return LAUNCH_PAIRED_SELECTOR + word(64) + word(qi) + tuple;
 return (pq ? LAUNCH_SELECTOR_PQ : LAUNCH_SELECTOR) + word(32) + tuple;
}

/// Launch fee from the factory's chain() result (word 3), or the chains.mjs value when the read is missing.
export function launchFeeWei(chainResult, chainId) {
 if (typeof chainResult === 'string' && /^0x[0-9a-f]{448}$/i.test(chainResult)) return BigInt('0x' + chainResult.slice(2 + 3 * 64, 2 + 4 * 64));
 return BigInt(chainById(chainId)?.launchFeeWei || 0);
}
/// What the person pays before the wallet prompt: exact launch fee plus network gas (an estimate).
export function quickCost({feeWei, gas, gasPriceWei, dataFeeWei = 0}) {
 const f = BigInt(feeWei), g = BigInt(gas), p = BigInt(gasPriceWei), network = g * p + BigInt(dataFeeWei); // + Base L1 data fee
 return {feeWei: f.toString(), gas: g.toString(), gasPriceWei: p.toString(), networkWei: network.toString(), totalWei: (f + network).toString(), valueWei: f.toString()};
}
/// Short ETH figure: 0.0002, 0.00004213 …
export function ethText(wei, digits = 6) {
 const w = BigInt(wei);
 if (w === 0n) return '0';
 const s = w.toString().padStart(19, '0'), whole = s.slice(0, -18), frac = s.slice(-18);
 const lead = frac.match(/^0*/)[0].length, keep = whole !== '0' ? digits : Math.min(18, lead + 3);
 const f = frac.slice(0, Math.max(keep, 1)).replace(/0+$/, '');
 return whole + (f ? '.' + f : '');
}
/// Token address from the receipt's Launched log, or null.
export function launchedToken(receipt, factory) {
 const log = (receipt?.logs || []).find(l => String(l.address).toLowerCase() === String(factory).toLowerCase() && String(l.topics?.[0]).toLowerCase() === LAUNCHED_TOPIC);
 return log ? '0x' + log.topics[2].slice(-40).toLowerCase() : null;
}
export const marketPath = (chainId, token) => '/terminal#m=' + chainId + ':' + token;
export const randomSalt = (rng = globalThis.crypto) => '0x' + hexOf(rng.getRandomValues(new Uint8Array(32)));
export {units};

// New launch-buy copy is collected in LAUNCHBUY-COPY.md for approval before the flag is enabled.
export const LAUNCHBUY_COPY = Object.freeze({
 approve: symbol => 'Approve first buy in ' + symbol,
 approveStep: symbol => 'Approve the exact first buy amount in ' + symbol + ' in your wallet, then review the launch cost.',
 short: symbol => 'Not enough ' + symbol + ' for your first buy.',
 reset: 'Reset approval',
 resetStep: 'Reset the remaining first buy approval to 0 in your wallet.',
 resetDone: 'First buy approval reset.',
 approvalNote: 'Approve the first buy separately, then review the launch cost. Launch fees and network gas are paid in the native coin.',
 walletChanged: 'Your wallet or launch changed. Review your first buy again.',
 dividends: 'Leave the first buy at 0 to launch with dividends.',
});
const checkedMinimum = v => { const n=BigInt(v); if(n<0n||n>=(1n<<256n))throw Error('Check the first buy amount.');return n; };
export function firstBuyAvailable({chainId,picked=true,paired=null,multi=false,range=false,round=false,stocks=false,factory=quickFactory(chainId),enabled=LAUNCH_BUY_QUOTE,live=TEAM_BUY_LIVE}={}) {
 const id=String(chainId);
 if(!live||!picked||range||round)return false;
 if(!enabled)return TEAM_NATIVE_CHAINS.includes(id)&&!paired&&!multi;
 if(paired?.risk==='stock'&&!stocks)return false;
 if(paired)return id==='4663'&&pairQuotes(id).some(q=>q.index===paired.index&&q.address===paired.address);
 if(TEAM_NATIVE_CHAINS.includes(id))return true;
 return LAUNCH_BUY_QUOTE_CHAINS.includes(id)&&factory===cleanFactory(id);
}
export function parseLaunchBuy(value,decimals=18) {
 const v=String(value||'0').trim();
 if(!Number.isInteger(decimals)||decimals<0||decimals>36||!/^(?:0|[1-9]\d{0,6})(?:\.\d+)?$/.test(v))return -1n;
 const [w,f='']=v.split('.');if(f.length>decimals)return -1n;
 return BigInt(w)*10n**BigInt(decimals)+BigInt((f+'0'.repeat(decimals)).slice(0,decimals)||'0');
}
export const launchBuyValue = (fee,buy,{erc20=false,enabled=LAUNCH_BUY_QUOTE}={}) => '0x'+(BigInt(fee)+(enabled&&erc20?0n:BigInt(buy))).toString(16);
export const launchBuyApproval = (quote,factory,amount) => ({to:quote,data:'0x095ea7b3'+factory.slice(2).toLowerCase().padStart(64,'0')+word(amount),value:'0x0'});
export const launchBuyAllowanceCall = (quote,owner,factory) => ({to:quote,data:'0xdd62ed3e'+owner.slice(2).toLowerCase().padStart(64,'0')+factory.slice(2).toLowerCase().padStart(64,'0')});
export async function readLaunchBuy({request,quote,owner,factory,buy}) {
 const [balance,allowance]=await Promise.all([
  request('eth_call',[{to:quote.address,data:'0x70a08231'+owner.slice(2).toLowerCase().padStart(64,'0')},'latest']),
  request('eth_call',[launchBuyAllowanceCall(quote.address,owner,factory),'latest'])
 ]);
 if(BigInt(balance)<BigInt(buy))throw Object.assign(Error(LAUNCHBUY_COPY.short(quote.symbol)),{launchBuy:true});
 return {allowance:BigInt(allowance),approval:BigInt(allowance)<BigInt(buy)?launchBuyApproval(quote.address,factory,buy):null};
}
// The checked-in ABI returns token/id, never tokensOut. The same launch's FirstBuy log via eth_simulateV1
// supplies an optional minimum-output cross-check; unavailable simulations fall back to 0 without blocking launch.
export const LAUNCH_BUY_TOPIC = '0x9084196d11644113cabccb0f6870ae0b492643f10b08cfc2adee6a96e2b94ea2';
export async function simulateLaunchBuy({request,owner,call}) {
 try {
  const tx={...call,from:owner};
  const sim=await request('eth_simulateV1',[{blockStateCalls:[{calls:[tx]}],validation:false},'latest']);
  const c=sim?.[0]?.calls?.[0];if(c?.status!=='0x1')throw Error();
  const logs=(c.logs||[]).filter(l=>String(l.address).toLowerCase()===call.to.toLowerCase()&&l.topics?.[0]===LAUNCH_BUY_TOPIC&&l.topics?.[2]?.toLowerCase()==='0x'+owner.slice(2).toLowerCase().padStart(64,'0'));
  if(logs.length!==1||!/^0x[0-9a-f]{128}$/i.test(logs[0].data))throw Error();
  const got=BigInt('0x'+logs[0].data.slice(66));
  return got*99n/100n;
 } catch { return 0n; }
}
