import{EXIT_PRESENTATION}from'./qx-exit-presentation.mjs';
import {silentActive,oneClickPlan,withOneClick,pressGate} from './qx-instant-bridge.mjs';
import { placeTriggerExit } from "/qx-trigger-execution.safe9-b0683c4827.session-729225fbbaa1.walletpoll-32511431.walletloop-729d76ea2a4f.ink-7af516aa-1c515009b6f1.mjs";
import {orderErrorText as tradeError} from './qx-order-errors.ink-7af516aa-ed38e6c9086d.mjs';
import {prepareOrderWallet} from "/qx-order-approval.orders-633e2e42d4.safe9-50c63fea80.session-024fa296a2e1.walletpoll-8EB33399.walletloop-039d13f78393.ink-7af516aa-6c867900eae7.mjs";
import {getWalletHub} from "/wallet-hub.safe9-80a4cfcd97.session-7cfaf673e279.walletloop-4be472de037d.ink-7af516aa-b5514b5644e3.mjs";
import {createExitPreferences} from '/qx-exit-preferences.mjs';
import {bindNativeExit} from '/qx-native-exit-guard.mjs';
import { loadMarket, placeBracket,orderValue } from "/qx-pro-orders.orders-2e17b22a1f.safe9-ce9437975a.session-751cddbf1151.walletpoll-FCB620A3.walletloop-649d8c7a9979.ink-7af516aa-ff4c098c604f.mjs";
import { EXIT_CHAINS, consentRead, exitPlan } from '/qx-profile-exit.mjs';
// Terminal: take-profit and stop-loss on a launch, through the ownerless QTriggerOrders contract (one
// address on every chain). An order escrows the tokens to sell with a target above the price and a stop
// below it; whichever is reached first sells everything, at no less than its minimum. Anyone can execute a
// reached order and earn its tip; this panel offers to do it whenever the page is open.
import { abi, calldata, ethCall, rpc, words, toAddress, uintArray, livePoolKey, keyTuple, KEY_T, parseUnits, formatUnits, erc20, send, ensureAllowance,
  connectedAddress, onWalletChange, MANAGER, CHAIN_NAME, h } from "/qx-chain.safe9-3a577e4a87.session-260f9321192a.walletpoll-01067495.walletloop-01067495664c.ink-7af516aa-26195d9db3ea.mjs";
import { extraAddress, isLive, setUp } from "/qx-extras.safe9-81b58e82e6.session-ffefa8366047.walletpoll-BDA82916.walletloop-39cf50745e13.ink-7af516aa-812a3511b022.mjs";
import { quoteSingle } from "/qx-swap.safe9-553e0be0e0.session-72f7ae894e0f.walletpoll-E8FF8D0F.walletloop-933983aef5a4.ink-7af516aa-f34abd059816.mjs";
import { keccak_256 } from '/full-launch/prototypes/qpools/client/vendor/hashes/sha3.js';

const SEL = { place: '0x953a6fc6', arm: '0x20c69c89', execute: '0xfe0d94c1', cancel: '0x40e58ee5', check: '0x5f72f450', get: '0x9507d39a', ordersBy: '0xface881d', ordersOf: '0xdf457659', extsload: '0x1e2eaeaf' };
const STATE = ['Closed', 'Waiting', 'Take-profit reached', 'Stop reached', 'Stop armed', 'Stop reached', 'Expired'];
const Q96 = 2 ** 96;
const card = document.getElementById('qts');
let exitStorage;try{exitStorage=localStorage;}catch{}const exitPreferences=createExitPreferences(exitStorage);
const pref=(key,value)=>{if(!st)return undefined;try{if(value===undefined)return exitPreferences.read(st.chainId,key);exitPreferences.write(st.chainId,key,value);document.dispatchEvent(new CustomEvent('qhooks:trading-profile-edit'));}catch{if(value!==undefined){try{exitPreferences.write(st.chainId,'auto',false);document.dispatchEvent(new CustomEvent('qhooks:trading-profile-edit'));const note=card?.querySelector('.qtx-status');if(note)note.textContent='Invalid exit defaults. Reopen settings to review them.';}catch{}}}return undefined;};
let st = null, seq = 0, renderSeq = 0, timer = null, notify = () => {}, lastDue = '', activeAction = null;
const invalidateCard=()=>{renderSeq++;if(card){card.hidden=true;card.replaceChildren();}};
function viewContext(state,owner,revision){
 const selection=seq,chain=String(state.chainId),token=state.token;
 const current=()=>st===state&&seq===selection&&renderSeq===revision&&String(state.chainId)===chain&&state.token===token&&connectedAddress()===owner;
 const assert=()=>{if(!current())throw Error('Exit context changed. Reopen TP/SL for the owning wallet and token.');};
 return {state,owner,current,assert};
}
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
const poolId = k => '0x' + hex(keccak_256(Uint8Array.from(abi([KEY_T], [keyTuple(k)]).slice(2).match(/../g).map(x => parseInt(x, 16)))));

/// The pool's sqrtPriceX96, read straight from the manager's storage (StateLibrary layout, pools at slot 6).
async function sqrtPrice(c) {
  const slot = '0x' + hex(keccak_256(Uint8Array.from((poolId(c.key).slice(2) + (6).toString(16).padStart(64, '0')).match(/../g).map(x => parseInt(x, 16)))));
  return BigInt(await ethCall(c.chainId, MANAGER[c.chainId], calldata(SEL.extsload, ['bytes32'], [slot]))) & ((1n << 160n) - 1n);
}
// Token price in the quote currency at a given sqrt price.
const priceAt = (s,c) => { const p = (Number(s) / Q96) ** 2 * 10 ** (c.tokenIs0 ? c.decimals - c.quoteDecimals : c.quoteDecimals - c.decimals); return c.tokenIs0 ? p : 1 / p; };
const fmtP = p => p >= 1 ? p.toLocaleString('en-US', { maximumFractionDigits: 4 }) : p.toPrecision(4);

async function act(btn,status,ctx,fn){
 if(btn.disabled)return;
 btn.disabled=true;status.textContent='';
 const ownerGuard=()=>bindNativeExit({state:ctx.state,getState:()=>st,owner:ctx.owner,getOwner:connectedAddress})();
 try{
  ctx.assert();ownerGuard();activeAction=ctx;
  await fn(t=>{if(ctx.current())status.textContent=t;});ctx.assert();ownerGuard();
  activeAction=null;await render();
 }catch(error){if(activeAction===ctx)activeAction=null;if(ctx.current()){status.textContent=tradeError(error);btn.disabled=false;}}
}

async function readOrder(id,ctx) {
  const c=ctx.state;ctx.assert();
  const [g, checked] = await Promise.all([ethCall(c.chainId, c.address, calldata(SEL.get, ['uint256'], [id])), ethCall(c.chainId, c.address, calldata(SEL.check, ['uint256'], [id]))]);
  ctx.assert();const w = words(g);
  return { id, maker: toAddress(w[0]), expiry: Number(w[1]), tipBps: Number(w[2]), zeroForOne:w[3]===1n,manager:toAddress(w[4]),tp: w[5], stop: w[6], amountIn: w[7], tpMin: w[8], stopMin: w[9],
    key: { currency0: toAddress(w[12]), currency1:toAddress(w[13]),fee:Number(w[14]),tickSpacing:Number(BigInt.asIntN(24,w[15])),hooks: toAddress(w[16]) }, state: Number(BigInt(checked)) };
}

/// Executes a reached order: arms a stop first and waits a block when it needs that.
async function run(o,s,ctx){
 const c=ctx.state;ctx.assert();let state=o.state;
 if(state===3){ctx.assert();await send(c.chainId,{to:c.address,data:calldata(SEL.arm,['uint256'],[o.id])},s,ctx.assert);ctx.assert();state=4;}
 if(state===4){
  s('Waiting one block before the stop can execute…');
  const b0=BigInt(await rpc(c.chainId,'eth_blockNumber',[]));ctx.assert();
  for(let i=0;i<60;i++){
   const block=BigInt(await rpc(c.chainId,'eth_blockNumber',[]));ctx.assert();if(block>b0)break;
   await new Promise(resolve=>setTimeout(resolve,1000));ctx.assert();
  }
 }
 ctx.assert();await send(c.chainId,{to:c.address,data:calldata(SEL.execute,['uint256'],[o.id])},s,ctx.assert);ctx.assert();
}

/// Places a TP/SL on `amount` tokens with the given percentages (null turns one off).
async function place(amount, tpPct, slPct, floorBps, tipBps, s, trade=null,ctx=null) {
  const c=ctx?.state||st,guard=bindNativeExit({state:c,getState:()=>st,owner:ctx?.owner??connectedAddress(),getOwner:connectedAddress,trade});
  const assert=()=>{ctx?.assert();guard();};assert();
  return placeTriggerExit(c,{amount,tpPct,slPct,floorBps,tipBps,onStatus:s,assert});
}

async function render() {
  if(!st||activeAction?.current())return;
  const c=st,ctx=viewContext(c,connectedAddress(),++renderSeq);ctx.assert();
  const me = connectedAddress(), status = h('p', { class: 'qtx-status', role: 'status', ariaLive: 'polite' });
  const parts = [h('h2', { id: 'qts-heading' }, EXIT_PRESENTATION.escrow.title),
    h('p', { class: 'qtb-note' }, EXIT_PRESENTATION.escrow.type),
    h('p', { class: 'qtb-note' }, EXIT_PRESENTATION.escrow.note)];
  const live=await isLive(c.chainId,'triggerOrders');ctx.assert();
  if (!live) {
    // ordersready (2026-11-13): the retired QTriggerOrders contract is not on this chain; TP/SL is the signed-order bracket.
    const ok = EXIT_CHAINS.includes(String(c.chainId)) && c.controller;
    const b = h('button', { type: 'button', class: 'workspace-button', disabled: !ok }, 'Set TP / SL');
    b.addEventListener('click', () => window.dispatchEvent(new CustomEvent('qhooks:order-open', { detail: { chainId: String(c.chainId), controller: c.controller, side: 'tpsl' } })));
    card.replaceChildren(h('h2', { id: 'qts-heading' }, EXIT_PRESENTATION.signed.title),
      h('p', { class: 'qtb-note' }, ok ? EXIT_PRESENTATION.signed.type : 'Orders unavailable on this chain'),
      h('p', { class: 'qtb-note' }, ok ? EXIT_PRESENTATION.signed.note : 'TP/SL is not available on ' + CHAIN_NAME[c.chainId] + ' yet.'),
      b, status);
    card.hidden = false; return;
  }
  const p0=await sqrtPrice(c);ctx.assert();const price=priceAt(p0,c),bal=me?(await erc20(c.chainId,c.token,me)).balance:0n;ctx.assert();
  const amount = h('input', { type: 'text', inputMode: 'decimal', placeholder: '0.0', autocomplete: 'off', ariaLabel: 'Tokens to sell' });
  const tp = h('input', { type: 'text', inputMode: 'decimal', value: pref('tp') ?? '100', ariaLabel: 'Take profit percent' });
  const sl = h('input', { type: 'text', inputMode: 'decimal', value: pref('sl') ?? '30', ariaLabel: 'Stop loss percent' });
  const floor = h('select', { ariaLabel: 'Floor below each trigger' }, ...[['300', '3%'], ['500', '5%'], ['1000', '10%']].map(([v, t]) => h('option', { value: v, selected: v === (String(pref('floor') ?? 500)) }, t)));
  const tip = h('select', { ariaLabel: 'Tip for whoever executes' }, ...[['10', '0.1%'], ['30', '0.3%'], ['100', '1%']].map(([v, t]) => h('option', { value: v, selected: v === (String(pref('tip') ?? 30)) }, t)));
  for(const [select,key]of [[floor,'floor'],[tip,'tip']]){const value=String(pref(key));if(!Array.from(select.options).some(o=>o.value===value))select.append(h('option',{value,selected:true},Number(value)/100+'%'));select.value=value;}
  const auto = h('input', { type: 'checkbox', checked: !!pref('auto') });
  const summary = h('p', { class: 'qtb-note qts-sum' });
  const pctOf = el => { const v = Number(el.value); return el.value.trim() && v > 0 ? v : null; };
  const describe = (persist=false) => {
    ctx.assert();const t = pctOf(tp), s2 = pctOf(sl);
    summary.textContent = 'Now ' + fmtP(price) + ' ' + c.quoteSymbol + '. ' + (t ? 'Take profit at ' + fmtP(price * (1 + t / 100)) + '. ' : 'No take-profit. ') + (s2 && s2 < 100 ? 'Stop at ' + fmtP(price * (1 - s2 / 100)) + '.' : 'No stop.');
    if(persist)for (const [k, el] of [['tp', tp], ['sl', sl], ['floor', floor], ['tip', tip]]) pref(k, el.value);
  };
  [tp, sl, floor, tip].forEach(el => el.addEventListener('input', ()=>describe(true))); describe();
  auto.addEventListener('change', () => {ctx.assert();pref('auto',auto.checked);});
  const presets = h('div', { class: 'qxt-presets' }, ...[25, 50, 100].map(pc => h('button', { type: 'button', onclick: () => {ctx.assert();amount.value = formatUnits(bal * BigInt(pc) / 100n, c.decimals, c.decimals).replace(/,/g, ''); } }, pc + '%')));
  const go = h('button', { type: 'button', class: 'workspace-button', disabled: !me }, 'Place TP/SL');
  let armedAt=null;for(const field of[amount,tp,sl,floor,tip])field.addEventListener('input',()=>{armedAt=null;go.textContent='Place TP/SL';});
  go.addEventListener('click',async()=>{
   if(go.disabled)return;const fields=[amount,tp,sl,floor,tip];go.disabled=true;for(const field of fields)field.disabled=true;
   try{ctx.assert();const a=parseUnits(amount.value,c.decimals),t=pctOf(tp),s2=pctOf(sl);if(a===0n||a>bal)throw Error('Enter an amount you hold');if(!t&&!s2)throw Error('Set a take-profit, a stop, or both');if(s2&&s2>=100)throw Error('A stop must be under 100%');
    const m={chainId:c.chainId,tdec:c.decimals,qdec:c.quoteDecimals,price,quoteSymbol:c.quoteSymbol},usd=await orderValue(m,'sell',a),current=getWalletHub(window).snapshot().current,plan=oneClickPlan(me,current?.entry,usd);ctx.assert();
    if(pressGate({plan,armedAt,now:Date.now()})==='arm'){armedAt=Date.now();go.textContent=usd?'Confirm $'+usd.toFixed(2):'Confirm TP/SL';return;}armedAt=null;await prepareOrderWallet(me,c.chainId,t=>{if(ctx.current())status.textContent=t;});ctx.assert();go.disabled=false;
    const pressContext={...ctx,assert:()=>{ctx.assert();if(plan.silent&&!silentActive())throw Error('This one-click press expired. Review TP/SL again.');}};
    await withOneClick(plan,()=>act(go,status,pressContext,s=>place(a,t,s2,Number(floor.value),Number(tip.value),s,null,pressContext)));
   }catch(error){if(ctx.current())status.textContent=tradeError(error);}finally{for(const field of fields)field.disabled=false;go.disabled=false;}
  });
  parts.push(h('div', { class: 'qtx-row' }, h('label', {}, h('span', {}, 'Sell (' + c.symbol + ', you hold ' + formatUnits(bal, c.decimals, 2) + ')'), amount)), presets,
    h('div', { class: 'qtx-row' }, h('label', {}, h('span', {}, 'Take profit, % up'), tp), h('label', {}, h('span', {}, 'Stop, % down'), sl)),
    h('div', { class: 'qtx-row' }, h('label', {}, h('span', {}, 'Floor below trigger'), floor), h('label', {}, h('span', {}, 'Tip to executor'), tip)),
    summary, go);
  // Your orders on this launch, and anyone's that are ready to execute.
  const mine = me ? uintArray(await ethCall(c.chainId, c.address, calldata(SEL.ordersBy, ['address'], [me]))).slice(-20) : [];
  ctx.assert();const ofPool = uintArray(await ethCall(c.chainId, c.address, calldata(SEL.ordersOf, ['bytes32'], [poolId(c.key)]))).slice(-30);
  ctx.assert();const orders=await Promise.all([...new Set([...mine,...ofPool])].map(id=>readOrder(id,ctx)));ctx.assert();
  const here=o=>o.manager===MANAGER[c.chainId]?.toLowerCase()&&o.zeroForOne===c.tokenIs0&&['currency0','currency1','hooks'].every(key=>o.key[key]===c.key[key]?.toLowerCase())&&o.key.fee===Number(c.key.fee)&&o.key.tickSpacing===Number(c.key.tickSpacing);
  const own = orders.filter(o => o.maker === me && here(o) && o.state !== 0).sort((a, b) => Number(b.id - a.id));
  const ready=orders.filter(o=>o.maker!==me&&here(o)&&[2,3,4,5].includes(o.state));
  const row = o => {
    const trig = (s, sign) => s ? sign + fmtP(priceAt(s,c)) : '—';
    const out = [h('span', {}, h('b', {}, formatUnits(o.amountIn, c.decimals, 2) + ' ' + c.symbol), ' · TP ' + trig(o.tp, '') + ' · Stop ' + trig(o.stop, '')), h('span', { class: 'qtx-state' }, STATE[o.state])];
    const btns = [];
    if ([2, 3, 4, 5].includes(o.state)) { const b = h('button', { type: 'button', class: 'qtx-mini' }, o.maker === me ? 'Execute now' : 'Execute (earn ' + (o.tipBps / 100) + '%)'); b.addEventListener('click', () => act(b,status,ctx,s=>run(o,s,ctx))); btns.push(b); }
    if (o.maker === me || o.state === 6) { const b = h('button', { type: 'button', class: 'qtx-mini' }, o.maker === me ? 'Cancel' : 'Return to owner'); b.addEventListener('click', () => act(b,status,ctx,async s=>{ctx.assert();await send(c.chainId,{to:c.address,data:calldata(SEL.cancel,['uint256'],[o.id])},s,ctx.assert);ctx.assert();})); btns.push(b); }
    return h('li', {}, ...out, h('span', { class: 'qtx-actions' }, ...btns));
  };
  if (own.length) parts.push(h('h3', { class: 'qtx-sub' }, 'Your TP/SL orders'), h('ul', { class: 'qtx-locks' }, ...own.map(row)));
  if (ready.length) parts.push(h('h3', { class: 'qtx-sub' }, 'Ready to execute'), h('ul', { class: 'qtx-locks' }, ...ready.map(row)));
  if (!me) parts.push(h('p', { class: 'qtb-note' }, 'Connect a wallet to set a TP/SL.'));
  ctx.assert();card.replaceChildren(...parts,status);
  card.hidden = false;
  const due = own.filter(o => [2, 3, 5].includes(o.state));
  // Tell the page once per change in which orders are due, not on every refresh.
  const dueKey = due.map(o => o.id + ':' + o.state).join(',');
  if (dueKey !== lastDue) { lastDue = dueKey; if (due.length) notify(due.length === 1 ? 'Your ' + c.symbol + ' ' + (due[0].state === 2 ? 'take-profit' : 'stop') + ' is reached. Execute it in TP/SL.' : due.length + ' of your ' + c.symbol + ' TP/SL orders are reached.'); }
}

async function show(pool) {
  const mine = ++seq;clearInterval(timer);st=null;activeAction=null;invalidateCard();
  if (!card || !pool?.constructor) { if (card) card.hidden = true; return; }
  try {
    const c = pool.constructor, quote = c.quote, token = c.currency0 === quote ? c.currency1 : c.currency0;
    // Simple launches (controller = token) have no key() to read: use the pool key the page already holds.
    const [key, t, q, address] = await Promise.all([livePoolKey(pool.chainId, pool.controller).catch(e => { if (pool.key?.currency0 && pool.key?.currency1 && pool.key?.hooks) return pool.key; throw e; }), erc20(pool.chainId, token), erc20(pool.chainId, quote), extraAddress('triggerOrders', pool.chainId)]);
    if (mine !== seq) return;
    st = { chainId: pool.chainId, controller: String(pool.controller || '').toLowerCase(), key, token, quote, tokenIs0: key.currency0 === token, symbol: t.symbol, decimals: t.decimals, quoteSymbol: q.symbol, quoteDecimals: q.decimals, address };
    await render();if(mine!==seq)return;
    timer = setInterval(() => { if (!document.hidden && !card.contains(document.activeElement)) render().catch(() => {}); }, 20000);
  } catch { if (mine === seq) card.hidden = true; }
}

/// Called by the terminal after a buy: when the active profile asks for it on this chain (and the trader opted in to the
/// signed-order TP/SL), sets its take-profit and stop on exactly what was bought, at the pool price right now. The wallet
/// asks for one signature per leg; both legs share one Permit2 nonce, so one exit cancels the other on chain.
export async function afterBuy(amount, onStatus, trade=null) {
  if (!st || typeof amount!=='bigint' || amount <= 0n) return false;
  const c=st,owner=connectedAddress();
  const copied=trade?.copyExit,copyExit=copied&&Number.isInteger(copied.tpPct)&&copied.tpPct>=0&&copied.tpPct<=1000&&Number.isInteger(copied.slPct)&&copied.slPct>=0&&copied.slPct<=99?copied:null;
  if(copied&&!copyExit)return false;
  if(!owner||!c.controller||(!copyExit&&(!consentRead(exitStorage,c.chainId)||pref('auto')!==true)))return false;
  if(copyExit&&!copyExit.tpPct&&!copyExit.slPct)return false;
  const nativeAssert=bindNativeExit({state:c,getState:()=>st,owner,getOwner:connectedAddress,trade}),assert=()=>{nativeAssert();if(copyExit&&silentActive())throw Error('Finish the other one-click trade before signing copy exits.');};assert();
  const price=priceAt(await sqrtPrice(c),c);assert();
  const plan=exitPlan({exit:{autoAfterBuy:copyExit?true:pref('auto'),takeProfitPct:copyExit?copyExit.tpPct:pref('tp'),stopLossPct:copyExit?copyExit.slPct:pref('sl'),minimumBps:pref('floor')},consent:true,chainId:c.chainId,price});
  if(!plan)return false;
  const market=await loadMarket(c.chainId,c.controller);assert();
  if(market.token!==String(c.token).toLowerCase())throw Error('Exit context changed. Set TP/SL from the TP / SL tab.');
  market.price=price; // the TP above / stop below checks use the pool price read just now, not the cached summary
  await placeBracket({market,owner,amountIn:amount,tp:plan.tp,sl:plan.sl,floorPct:plan.floorPct,days:plan.days,ticketConfirmed:silentActive(),allowOneClick:!copyExit,assertContext:assert,onStatus:t=>{assert();onStatus?.(t);}});
  return true;
}
export function onReached(cb) { notify = cb; }

document.addEventListener('qhooks:pool', e => show(e.detail));
if (window.__qhooksPool) show(window.__qhooksPool);
onWalletChange(()=>{activeAction=null;invalidateCard();if(st)render().catch(()=>{});});
document.addEventListener('qhooks:traded', () => { if (st) render().catch(() => {}); });

document.addEventListener('qhooks:trading-profile',()=>{if(st)render().catch(()=>{});});
