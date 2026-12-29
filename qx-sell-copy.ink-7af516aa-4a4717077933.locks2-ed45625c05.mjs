import {homeChainKey, homeChainName, homeToken, sameWallet} from './qx-home-core.ink-7af516aa-f3c32718b173.mjs';

// Money wording awaiting Randall's review: every sell summary lives here.
export const SELL_COPY = Object.freeze({
  beforeHome: 'Proceeds go to your Balance ({coin} on {chain})',
  beforeHolding: 'Proceeds arrive as {coin} on {chain}',
  home: 'Sold. {value}added to your Balance ({coin} on {chain}).',
  holding: 'Sold. {value}is in {coin} on {chain}.',
  pending: 'Refreshing',
  move: 'Move to Balance'
});
const fill = (key, values) => SELL_COPY[key].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
export function sellProceeds(result = {}, context = {}) {
  const payout = result.payout || result;
  const asset = result.outAsset || {};
  return {chainId: payout.outputChainId ?? payout.chainId ?? asset.chainId ?? context.sourceChainId,
    address: payout.outputToken ?? asset.address ?? context.sourceToken,
    symbol: payout.outputSymbol || asset.symbol || context.sourceCoin || 'the sale coin',
    amount: result.amountOutText ?? context.sourceAmount ?? (payout.amountOut && Number.isInteger(payout.outputDecimals) ? units(payout.amountOut, payout.outputDecimals) : null)};
}
function units(raw, decimals) {
  if (!/^\d+$/.test(String(raw)) || decimals < 0 || decimals > 36) return null;
  const s = String(raw).padStart(decimals + 1, '0');
  return decimals ? (s.slice(0, -decimals) + '.' + s.slice(-decimals)).replace(/\.?0+$/, '') : s;
}
export function sellIsHome(proceeds, pref) {
  if (!pref || homeChainKey(proceeds.chainId) !== homeChainKey(pref.chainId)) return false;
  // A known address takes precedence over a ticker, which can be shared by different coins.
  if (proceeds.address) { try { return sameWallet(proceeds.address, homeToken(pref).address); } catch { return false; } }
  return proceeds.symbol === pref.asset;
}
export function sellLandingCopy({proceeds, pref, willMove = false}) {
  const home = sellIsHome(proceeds, pref) || willMove;
  return fill(home ? 'beforeHome' : 'beforeHolding', {coin: home ? pref.asset : proceeds.symbol, chain: homeChainName(home ? pref.chainId : proceeds.chainId)});
}
export function sellResultCopy(result = {}, context = {}, arrived = false) {
  const home = result.home || {};
  let p = sellProceeds(result, context);
  const pref = context.pref || (context.destinationChainId && {chainId: context.destinationChainId, asset: context.destinationCoin});
  const terminal = ['failure', 'refund', 'refunded', 'fallback'].includes(home.status);
  const pending = (home.state === 'pending' || (home.state === 'sent' || home.status === 'pending' ||
    result.homeRelay?.status === 'pending') && home.requestId) && !arrived && result.homeRelay?.status !== 'success' && !terminal;
  if (pending) return {text: SELL_COPY.pending, pending: true, move: false, proceeds: p};
  const moved = home.status === 'success' || home.state === 'sent' && !terminal &&
    (!home.requestId || arrived || result.homeRelay?.status === 'success');
  if (moved) p = {chainId: home.toChainId ?? pref?.chainId ?? p.chainId, address: home.outputToken,
    symbol: home.coin || home.coinOut || pref?.asset || p.symbol, amount: home.amountText || p.amount};
  const landed = sellIsHome(p, pref) || home.code === 'home_already_home' || moved && !pref;
  const usd = result.usd ?? result.payout?.usd ?? context.usd;
  const value = usd !== null && usd !== undefined && usd !== '' && Number.isFinite(Number(usd)) && Number(usd) >= 0 ? '$' + Number(usd).toFixed(2) + ' ' : '';
  const coin = home.code === 'home_already_home' ? pref?.asset || p.symbol : p.symbol;
  const chain = moved && home.to ? home.to : homeChainName(landed && pref ? pref.chainId : p.chainId);
  return {text: fill(landed ? 'home' : 'holding', {value, coin, chain}), move: !landed, proceeds: p};
}

// Unbundled app entry; the production builder inlines this same module.
if (typeof window !== 'undefined') window.QHSellCopy = {SELL_COPY, sellProceeds, sellIsHome, sellLandingCopy, sellResultCopy};
