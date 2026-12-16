// Shared preference and routing rules for the terminal and Telegram.
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
export const HOME_CHAINS = Object.freeze([8453, 1, 42161, 56, 4663, 99901, 143, 'solana']);
export const DEFAULT_HOME = Object.freeze({chainId: 8453, asset: 'USDC', sellsGoHome: true});
export const ZERO = '0x' + '0'.repeat(40);
export const homeFailure = code => Object.assign(new Error(code), {code});
export const homeChainKey = id => id === 'solana' || String(id) === '792703809' ? 'solana' : Number(id);
export const SOLANA_RELAY_CHAIN = 792703809;
export const sameWallet = (a, b) => typeof a === 'string' && typeof b === 'string' && (/^0x[0-9a-f]{40}$/i.test(a) && /^0x[0-9a-f]{40}$/i.test(b) ? a.toLowerCase() === b.toLowerCase() : a === b);
export function solanaHomeMessage({owner, solanaWallet, issuedAt}) {
  return `QHooks Home\nEVM wallet: ${owner.toLowerCase()}\nSolana wallet: ${solanaWallet}\nIssued: ${new Date(issuedAt).toISOString()}`;
}
export function homeAssets(chainId) {
  const id = homeChainKey(chainId); if (!HOME_CHAINS.includes(id)) return [];
  if (id === 'solana') return [{chainId: id, address: 'So11111111111111111111111111111111111111112', symbol: 'SOL', decimals: 9, native: true, stable: false}, {chainId: id, address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC', decimals: 6, native: false, stable: true}];
  const c = chainById(id), usdc = c.homeAssets && !c.homeAssets.includes('USDC') ? null : c.usdc || (id === 56 ? '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d' : null);
  return [
    {chainId: id, address: ZERO, symbol: c.native, decimals: 18, native: true, stable: false},
    ...(usdc ? [{chainId: id, address: usdc, symbol: 'USDC', decimals: id === 56 ? 18 : 6, native: false, stable: true}] : []),
  ];
}
export function homePref(value = DEFAULT_HOME) {
  const chainId = homeChainKey(value.chainId), asset = value.asset;
  if (!HOME_CHAINS.includes(chainId) || !homeAssets(chainId).some(token => token.symbol === asset) || (value.sellsGoHome !== undefined && typeof value.sellsGoHome !== 'boolean')) throw homeFailure('home_invalid_pref');
  return {chainId, asset, sellsGoHome: value.sellsGoHome !== false, ...(value.solanaWallet ? {solanaWallet: value.solanaWallet} : {})};
}
export function restoreHomePref(value) {try {return homePref(value);} catch {return {...DEFAULT_HOME};}}
// 47f: every Home chain has a display name; chainById('solana') is null, so never call chainById(id).name on a Home chain.
export const homeChainName = id => homeChainKey(id) === 'solana' ? 'Solana' : chainById(homeChainKey(id))?.name || String(id);
export const homeName = pref => homeChainName(homePref(pref).chainId) + ' ' + pref.asset;
export const homeKey = owner => 'qhooks:home:v1:' + (/^0x[0-9a-f]{40}$/i.test(owner || '') ? owner.toLowerCase() : 'signed-out');
const localStore = () => {try {return globalThis.localStorage;} catch {return null;}};
export function loadLocalHome(owner, storage = localStore()) {
  try { return restoreHomePref(JSON.parse(storage?.getItem(homeKey(owner)) || 'null')); } catch { return {...DEFAULT_HOME}; }
}
export function saveLocalHome(owner, value, storage = localStore()) {
  const pref = homePref(value); try { storage?.setItem(homeKey(owner), JSON.stringify(pref)); } catch {} return pref;
}
export function homeToken(value) {
  const pref = homePref(value);
  return homeAssets(pref.chainId).find(token => token.symbol === pref.asset);
}
export function homeSlippage(value) {
  const n = Number(value); if (!Number.isInteger(n) || n < 1 || n > 10000) throw homeFailure('home_invalid_slippage');
  return Math.min(n, 1000);
}
export function homeTicketDefault(chainId, pref = DEFAULT_HOME, enabled = true) {
  // 47f: EVM tickets can't pay from a Solana Home (that runs through quick-buy's Solana one-tap), so they default to native.
  const p = homePref(pref);
  return enabled && p.chainId !== 'solana' && HOME_CHAINS.includes(homeChainKey(chainId)) && homeChainKey(chainId) !== p.chainId ? 'home' : 'native';
}
export function homeBuyPath(instant) { return instant === true ? 'instant' : 'x1'; }
export function homeReturnNeeded(chainId, pref, enabled = true, asset = homeAssets(chainId)[0]) {
  const p = homePref(pref);
  return enabled && p.sellsGoHome && HOME_CHAINS.includes(homeChainKey(chainId)) && (homeChainKey(chainId) !== p.chainId || (!!asset && !sameWallet(asset.address, homeToken(p).address)));
}
export function validateHomeRelay(body, owner, enabled = true, pref = null) {
  if (!enabled) throw homeFailure('home_off');
  if (!/^0x[0-9a-f]{40}$/i.test(owner || '') || sameWallet(owner, ZERO)) throw homeFailure('home_sign_in');
  const solana = homeChainKey(body.destinationChainId) === 'solana';
  const recipient = solana ? pref?.solanaWallet : owner;
  if (!recipient || (solana && pref?.chainId !== 'solana') || !sameWallet(body.user, owner) || !sameWallet(body.recipient, recipient) || !sameWallet(body.refundTo, owner)) throw homeFailure('home_recipient');
  if (!HOME_CHAINS.includes(homeChainKey(body.originChainId)) || !HOME_CHAINS.includes(homeChainKey(body.destinationChainId))) throw homeFailure('home_invalid_pref');
  if (body.slippageTolerance === undefined) throw homeFailure('home_invalid_slippage');
  return {...body, user: owner, recipient, refundTo: owner, slippageTolerance: String(homeSlippage(body.slippageTolerance))};
}
export function homePanelLine(result) {
  if (result?.landed && !result.completed) return `${result.amountText} ${result.symbol} on ${chainById(result.chainId)?.name || 'the market chain'} · Move home`;
  if (result?.status === 'refunded') return 'Refunded to your source wallet';
  if (result?.status === 'success') return 'Home transfer complete';
  if (['failure', 'fallback'].includes(result?.status)) return 'Check the transfer and refund in your source wallet.';
  return 'Refreshing transfer status';
}

/// Home for an owner with NO saved Home (main 2026-12-01): inferred from holdings, recomputed every time, never stored.
/// Families: the dollar stables (USDC, USDG) count together; ETH (native or WETH, any chain); HYPE; SOL; BNB.
/// The family with the largest USD value wins; its chain is where most of it sits. Only an empty wallet is USDC.
/// rows: [{chainId, symbol, native, usd|value}]. Returns {chainId, asset, sellsGoHome, inferred: true}.
export function inferHome(rows = []) {
  const fam = r => {
    const s = String(r?.symbol || '').toUpperCase();
    if (['USDC', 'USDG'].includes(s) && !r.native) return 'USDC';
    if (s === 'ETH' || s === 'WETH') return 'ETH';
    if (['HYPE', 'SOL', 'BNB'].includes(s) || ['WHYPE', 'WSOL', 'WBNB'].includes(s)) return s.replace(/^W/, '');
    return null;
  };
  const totals = new Map();
  for (const r of rows || []) {
    const f = fam(r), v = Number(r?.usd ?? r?.value); if (!f || !(v > 0)) continue;
    const t = totals.get(f) || {usd: 0, chains: new Map()}; t.usd += v;
    const c = String(r.chainId); t.chains.set(c, (t.chains.get(c) || 0) + v); totals.set(f, t);
  }
  let best = null;
  for (const [asset, t] of totals) if (!best || t.usd > best.t.usd) best = {asset, t};
  if (!best) return {...DEFAULT_HOME, inferred: true};
  let chain = null, top = -1; for (const [c, v] of best.t.chains) if (v > top) { top = v; chain = c; }
  return {chainId: homeChainKey(chain), asset: best.asset, sellsGoHome: true, inferred: true};
}
