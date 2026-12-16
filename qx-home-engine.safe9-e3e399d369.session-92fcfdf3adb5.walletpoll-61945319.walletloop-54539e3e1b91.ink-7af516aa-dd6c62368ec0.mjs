import {keptLine} from './qx-gas-reserve.ink-7af516aa-cbc1413f4144.mjs';
import {readNativeBudget,requireBudget} from './qx-gas-reserve-reader.ink-7af516aa-6520a50b44e4.mjs';
import {homeToken, homeSlippage, homeReturnNeeded, homeBuyPath, homeFailure, sameWallet} from './qx-home-core.ink-7af516aa-f3c32718b173.mjs';
import {homeFetch, assertHomeOn, rememberHomeTransfer, withHomeRails} from "/qx-home-currency.safe9-495448f1e4.session-427a8ab9d013.walletpoll-8F4499A9.walletloop-cc189edc751f.ink-7af516aa-c6da9054488e.mjs";
import {requestFunding, runCrossChainBuy, readAssetBalance} from "/qx-xchain.safe9-99a8c6d027.session-4947f0f5f44a.walletpoll-E974D5F7.walletloop-3d9e25530bcd.ink-7af516aa-d7f240c468c9.mjs";
import {execute, summarize} from './qx-relay.ink-7af516aa-89c8b42cbb01.mjs';
import {assertSelfQuote, formatAmount} from "/qx-move-funds.safe9-3a85a42e08.session-8652803f7b5c.walletpoll-9C499C39.walletloop-bbd8ecd357d2.ink-7af516aa-6ee673bddf54.mjs";
import {rememberHomeBuy, pendingHomeBuy, finishHomeBuy} from "/qx-home-buy-step.safe9-663a585882.session-f164a29bd4f4.walletpoll-1CE5F0FE.walletloop-238bc84ff217.ink-7af516aa-c4b3f5d324dc.mjs";
export function homeCostLine(quote, {lpBps = null} = {}) {
  const s = summarize(quote), fee = s.feeTotalUsd;
  const input = quote.details?.currencyIn, amount = input?.amountFormatted || (input?.amount && Number.isInteger(input?.currency?.decimals) ? formatAmount(input.amount, input.currency.decimals) : 'Refreshing');
  return 'All-in: ' + amount + ' ' + (input?.currency?.symbol || '') + ' · Relay ' + (fee === null ? 'Refreshing' : '$' + fee) + ' + 1% QHooks + LP ' + (Number.isFinite(lpBps) ? lpBps / 100 + '%' : 'included in swap quote') + ' · ETA ' + (s.timeSeconds === null ? 'Refreshing' : s.timeSeconds + ' s')+(quote.home?.keptLine?' · '+quote.home.keptLine:'');
}
// buyFor has no embedded input amount; rebuild its minimum for a smaller native delivery.
export function resizeInstantBuy(data,before,after){
 if(!/^0x9672fb99[0-9a-f]+$/i.test(String(data))||String(data).length<10+64*6)throw homeFailure('home_quote_mismatch');
 const start=10+64*3,min=BigInt('0x'+data.slice(start,start+64)),scaled=min*BigInt(after)/BigInt(before);
 return data.slice(0,start)+(scaled>0n?scaled:1n).toString(16).padStart(64,'0')+data.slice(start+64);
}
export async function quoteHomeBuy({owner, pref, chainId, asset, amountNeeded, estimatedGasCost, slippageBps, instant = false, data, rebuildInstant}, {fetchImpl = globalThis.fetch, readBalance = readAssetBalance, request = requestFunding} = {}) {
  await assertHomeOn(fetchImpl);
  // 47f: the EVM Home engine never pays from a Solana Home (Relay origin must be the EVM owner's chain here).
  if (String(pref?.chainId) === 'solana') throw homeFailure('home_wallet');
  const from = homeToken(pref), slippageTolerance = String(homeSlippage(slippageBps));
  if (Number(chainId) === pref.chainId) return {path: 'native'};
  const path = homeBuyPath(instant && !!data);
  const relayQuote = async params => (await homeFetch(owner, '/api/relay/' + (path === 'instant' ? 'xbuy' : 'quote'), {method: 'POST', body: JSON.stringify({...params, homeCurrency: true, user: owner, recipient: owner, refundTo: owner, slippageTolerance})}, fetchImpl)).json();
  let q;
  let gasReserve=null,wasClamped=false,nativeUsd=null;
  const originalAmount=BigInt(amountNeeded),originalData=data;
  if (path === 'instant') {
    let cap=null;
    if(from.native){cap=requireBudget(await readNativeBudget({chainId:from.chainId,owner,wantWei:1n,balanceWei:await readBalance(owner,{chainId:from.chainId,asset:from}),fetchImpl}));}
    for(let pass=0;pass<32;pass++){
      q=await relayQuote({originChainId:pref.chainId,destinationChainId:Number(chainId),originCurrency:from.address,amount:String(amountNeeded),data});
      assertSelfQuote(q,owner);
      if(!from.native)break;
      const input=BigInt(q.details.currencyIn.amount);
      gasReserve=requireBudget(await readNativeBudget({chainId:from.chainId,owner,wantWei:input,balanceWei:await readBalance(owner,{chainId:from.chainId,asset:from}),fetchImpl}));
      if(!gasReserve.clamped)break;
      wasClamped=true;
      const next=BigInt(amountNeeded)*gasReserve.amountWei/input;
      if(next<=0n||next>=BigInt(amountNeeded))throw homeFailure('home_quote_mismatch');
      amountNeeded=next;
      const rebuilt=rebuildInstant?await rebuildInstant(next):resizeInstantBuy(originalData,originalAmount,next);
      data=typeof rebuilt==='string'?rebuilt:rebuilt.data;
      if(pass===31)throw homeFailure('home_refreshing');
    }
    if(gasReserve){gasReserve={...gasReserve,clamped:wasClamped};const paid=Number(q.details.currencyIn.amount)/10**from.decimals,usd=Number(q.details.currencyIn.amountUsd);nativeUsd=paid>0&&usd>0?usd/paid:null;}
  }
  else {
    from.balance = await readBalance(owner, {chainId: from.chainId, asset: from});
    // Keep gas for the buy and the enabled sell/return flow in the user's market wallet.
    const gasReserve = estimatedGasCost == null ? undefined : BigInt(estimatedGasCost) * (pref.sellsGoHome ? 2n : 1n);
    q = await request({owner, from, to: {chainId: Number(chainId), asset}, amountNeeded, estimatedGasCost: gasReserve}, {quote: relayQuote, readBalance});
  }

  assertSelfQuote(q, owner);
  if (path === 'instant' && (Number(q.details?.currencyIn?.currency?.chainId) !== pref.chainId || !sameWallet(q.details?.currencyIn?.currency?.address, from.address) || Number(q.details?.currencyOut?.currency?.chainId) !== Number(chainId) || !sameWallet(q.details?.currencyOut?.currency?.address, '0x' + '0'.repeat(40)) || BigInt(q.details?.currencyOut?.amount || 0) !== BigInt(amountNeeded))) throw homeFailure('home_quote_mismatch');
  return {...q, home: {path, owner, pref, destinationChainId:Number(chainId),asset,amountNeeded:String(amountNeeded),data,...(path==='instant'?{minOut:String(BigInt('0x'+data.slice(10+64*3,10+64*4)))}:{}),slippageBps:Number(slippageTolerance),quotedAt:Date.now(),...(wasClamped?{gasReserve,nativeUsd,keptLine:keptLine({keptWei:gasReserve.keptWei,symbol:gasReserve.symbol,nativeUsd})}:{})}};
}
export async function executeHomeBuy({quote, wallet, swap, market, onStep, currentOwner = () => wallet.address}, {fetchImpl = globalThis.fetch, runX1 = runCrossChainBuy, executeRelay = execute, readBalance = readAssetBalance, estimateCosts, store} = {}) {
  if(quote.home?.pref){const context=quote.home,from=homeToken(context.pref);if(from.native){const g=requireBudget(await readNativeBudget({chainId:from.chainId,owner:context.owner,wantWei:quote.details.currencyIn.amount,provider:wallet.provider,balanceWei:await readBalance(context.owner,{chainId:from.chainId,asset:from}),fetchImpl}));if(g.clamped){
    if(context.path!=='instant')throw Object.assign(Error(g.message),{code:'gas_reserve'});
    quote=await quoteHomeBuy({owner:context.owner,pref:context.pref,chainId:context.destinationChainId,asset:context.asset,amountNeeded:context.amountNeeded,slippageBps:context.slippageBps,instant:true,data:context.data},{fetchImpl,readBalance});
    onStep?.({step:'reserve',message:quote.home.keptLine,amount:BigInt(quote.home.amountNeeded)});
  }}}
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
