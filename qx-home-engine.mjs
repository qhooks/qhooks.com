import {homeToken, homeSlippage, homeReturnNeeded, homeBuyPath, homeFailure, sameWallet} from './qx-home-core.mjs';
import {homeFetch, assertHomeOn, rememberHomeTransfer, withHomeRails} from './qx-home-currency.mjs';
import {requestFunding, runCrossChainBuy, readAssetBalance} from './qx-xchain.mjs';
import {execute, summarize} from './qx-relay.mjs';
import {assertSelfQuote, formatAmount} from './qx-move-funds.mjs';
import {rememberHomeBuy, pendingHomeBuy, finishHomeBuy} from './qx-home-buy-step.mjs';
export function homeCostLine(quote, {lpBps = null} = {}) {
  const s = summarize(quote), fee = s.feeTotalUsd;
  const input = quote.details?.currencyIn, amount = input?.amountFormatted || (input?.amount && Number.isInteger(input?.currency?.decimals) ? formatAmount(input.amount, input.currency.decimals) : 'Refreshing');
  return 'All-in: ' + amount + ' ' + (input?.currency?.symbol || '') + ' · Relay ' + (fee === null ? 'Refreshing' : '$' + fee) + ' + 1% QHooks + LP ' + (Number.isFinite(lpBps) ? lpBps / 100 + '%' : 'included in swap quote') + ' · ETA ' + (s.timeSeconds === null ? 'Refreshing' : s.timeSeconds + ' s');
}
export async function quoteHomeBuy({owner, pref, chainId, asset, amountNeeded, estimatedGasCost, slippageBps, instant = false, data}, {fetchImpl = globalThis.fetch, readBalance = readAssetBalance, request = requestFunding} = {}) {
  await assertHomeOn(fetchImpl);
  // 47f: the EVM Home engine never pays from a Solana Home (Relay origin must be the EVM owner's chain here).
  if (String(pref?.chainId) === 'solana') throw homeFailure('home_wallet');
  const from = homeToken(pref), slippageTolerance = String(homeSlippage(slippageBps));
  if (Number(chainId) === pref.chainId) return {path: 'native'};
  const path = homeBuyPath(instant && !!data);
  const relayQuote = async params => (await homeFetch(owner, '/api/relay/' + (path === 'instant' ? 'xbuy' : 'quote'), {method: 'POST', body: JSON.stringify({...params, homeCurrency: true, user: owner, recipient: owner, refundTo: owner, slippageTolerance})}, fetchImpl)).json();
  let q;
  if (path === 'instant') q = await relayQuote({originChainId: pref.chainId, destinationChainId: Number(chainId), originCurrency: from.address, amount: String(amountNeeded), data});
  else {
    from.balance = await readBalance(owner, {chainId: from.chainId, asset: from});
    // Keep gas for the buy and the enabled sell/return flow in the user's market wallet.
    const gasReserve = estimatedGasCost == null ? undefined : BigInt(estimatedGasCost) * (pref.sellsGoHome ? 2n : 1n);
    q = await request({owner, from, to: {chainId: Number(chainId), asset}, amountNeeded, estimatedGasCost: gasReserve}, {quote: relayQuote, readBalance});
  }
  assertSelfQuote(q, owner);
  if (path === 'instant' && (Number(q.details?.currencyIn?.currency?.chainId) !== pref.chainId || !sameWallet(q.details?.currencyIn?.currency?.address, from.address) || Number(q.details?.currencyOut?.currency?.chainId) !== Number(chainId) || !sameWallet(q.details?.currencyOut?.currency?.address, '0x' + '0'.repeat(40)) || BigInt(q.details?.currencyOut?.amount || 0) !== BigInt(amountNeeded))) throw homeFailure('home_quote_mismatch');
  return {...q, home: {path, owner, pref, slippageBps: Number(slippageTolerance), quotedAt: Date.now()}};
}
export async function executeHomeBuy({quote, wallet, swap, market, onStep, currentOwner = () => wallet.address}, {fetchImpl = globalThis.fetch, runX1 = runCrossChainBuy, executeRelay = execute, readBalance, estimateCosts, store} = {}) {
  const context = quote.home; if (!context || !sameWallet(context.owner, wallet.address)) throw homeFailure('home_sign_in');
  if (Date.now() - context.quotedAt > 30000) throw homeFailure('home_quote_expired');
  const assertNoPendingBuy = () => { if (pendingHomeBuy(context.owner, store)) throw homeFailure('home_buy_pending'); };
  assertNoPendingBuy();
  return withHomeRails(context.owner, async () => {
    assertNoPendingBuy();
    let settlement;
    const relay = async (q,w,o) => {const result = await executeRelay(q,w,{...o,fetchImpl}); settlement = result; return result;};
    try {
      const result = context.path === 'instant' ? await relay(quote, wallet, {fetchImpl, onUpdate: onStep}) : await runX1({quote, wallet, swap: async (a, arrival) => {
        const pending = rememberHomeBuy(context.owner, {chainId: arrival.chainId, asset: arrival.asset,
          amount: String(arrival.arrived), amountNeeded: String(quote.funding.amountNeeded), market,
          origin: quote.funding.from, spender: market?.spender, setup: market?.setup || 0,
          reserveMultiplier: context.pref.sellsGoHome ? 2 : 1, retryable: true}, store);
        return finishHomeBuy({pending, wallet, swap, onStep, currentOwner}, {fetchImpl, readBalance, estimateCosts, store});
      }, readBalance, execute: relay, onStep});
      if (result.completed && result.result?.spent) {result.spent = result.result.spent; result.result = result.result.receipt;}
      if (result.landed && !result.completed) result.pendingBuy = pendingHomeBuy(context.owner, store);
      if (result.landed && !result.completed) rememberHomeTransfer(context.owner, {...result, amountText: formatAmount(result.amount, result.asset.decimals), symbol: result.asset.symbol, address: result.asset.address});
      return result;
    } catch (e) { if (e.requestId || settlement?.requestId) rememberHomeTransfer(context.owner, {requestId: e.requestId || settlement.requestId, status: 'pending', needsSwap: context.path === 'x1', chainId: quote.funding?.to.chainId, asset: quote.funding?.to.asset}); throw e; }
  }, {fetchImpl, currentOwner});
}
export async function settleHome({owner, pref, chainId, asset, amount, slippageBps, wallet}, {fetchImpl = globalThis.fetch, quote: getQuote, executeRelay = execute, swap} = {}) {
  if (!homeReturnNeeded(chainId, pref, true, asset)) return {skipped: true};
  // 47f: sells to a Solana Home go through the app's Solana Home settle (proven recipient); here proceeds stay.
  if (String(pref?.chainId) === 'solana') return {skipped: true, reason: 'home_wallet'};
  if (Number(chainId) === Number(pref.chainId)) {
    if (!sameWallet(owner, wallet.address)) throw homeFailure('home_sign_in');
    if (!swap) throw homeFailure('home_swap_unavailable');
    const result = await swap({from: asset, to: homeToken(pref), amount: BigInt(amount)});
    if (!result?.confirmed) throw homeFailure('swap_pending');
    return {status: 'success', amountOutText: result.received == null ? null : String(result.received), coinOut: pref.asset, toChainId: pref.chainId, swap: result};
  }
  try { return await withHomeRails(owner, async () => {
    if (!sameWallet(owner, wallet.address)) throw homeFailure('home_sign_in');
    const destination = homeToken(pref);
    const params = {homeCurrency: true, user: owner, recipient: owner, refundTo: owner, originChainId: Number(chainId), destinationChainId: pref.chainId, originCurrency: asset.address, destinationCurrency: destination.address, amount: String(amount), tradeType: 'EXACT_INPUT', slippageTolerance: String(homeSlippage(slippageBps))};
    const q = getQuote ? await getQuote(params) : await (await homeFetch(owner, '/api/relay/quote', {method: 'POST', body: JSON.stringify(params)}, fetchImpl)).json();
    assertSelfQuote(q, owner, {from: {...asset, chainId: Number(chainId)}, to: destination, amount});
    const result = await executeRelay(q, wallet, {fetchImpl}); rememberHomeTransfer(owner, result);
    // What arrives Home, for the sell result line ("Moved to your Home: 0.32 ETH on Robinhood Chain").
    return {...result, amountOutText: q?.details?.currencyOut?.amountFormatted ?? null, coinOut: destination.symbol, toChainId: pref.chainId};
  }, {fetchImpl}); }
  catch (e) {
    rememberHomeTransfer(owner, {requestId: e.requestId, status: e.code === 'relay_refunded' ? 'refunded' : 'pending', landed: !e.requestId && !e.mayHaveSubmitted, completed: false, chainId, amountText: formatAmount(amount, asset.decimals), symbol: asset.symbol, address: asset.address});
    throw e;
  }
}
