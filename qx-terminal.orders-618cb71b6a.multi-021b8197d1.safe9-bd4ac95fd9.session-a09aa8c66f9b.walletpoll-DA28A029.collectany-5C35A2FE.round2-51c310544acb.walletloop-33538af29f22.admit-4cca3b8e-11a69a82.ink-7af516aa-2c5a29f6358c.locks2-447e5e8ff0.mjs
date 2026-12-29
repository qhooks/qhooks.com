import {watchToken} from './qx-token-live.mjs';
import {foldTrade,order} from './qx-token-live-core.mjs';
import{createResolvedTokenLoader,validTokenTarget,hasTokenLinkIntent,resolutionError}from'./qx-token-resolution.ink-7af516aa-4228b60ecbf8.mjs';
import {paintTeamBuy} from './qx-team-buy-badge.locks2-a7ca76d2f7.mjs';
import {paintRound} from './qx-round-badge.round2-7955893f75fb.admit-4cca3b8e-a8385be9.mjs';
import {reportHotOpen, rememberHotSearch} from './qx-hot-client.ink-7af516aa-469b61f868c4.mjs';
import{createTerminalResolutionView}from'./qx-terminal-resolution-view.ink-7af516aa-d00ff9aab723.mjs';
import {readMarket} from '/qx-market-transport.mjs';
import{publicReadFetch}from'./qx-public-read.mjs';
import{fundFor}from'./qx-fund-catalog.mjs';
import{quickBuyPlan}from'./qx-quick-buy-plan.ink-7af516aa-ffec61316db3.locks2-5fa6418a23.mjs';
import{openQuickBuyWallet}from'./qx-quick-buy-context.ink-7af516aa-ba6e5c7e4b20.locks2-34ce0a4630.mjs';
import {createPriceRefreshBurst,mainPricePatch} from './qx-price-presentation.mjs';
import {discoveryEvidence,evidenceTime} from './qx-discovery-evidence.mjs';
import {discoveryBadges} from './qx-discovery-badges.mjs';
import {tokenCreatorTruth,creatorRiskView,executionRiskView} from './qx-token-creator.mjs';
import{quickAmounts}from'/qx-trade-settings-store.mjs';
import{walletTradingStorage}from"/qx-trade-settings-context.safe9-0862010b48.session-9755c44dd76b.walletpoll-CE0533B0.walletloop-4314e2e7d9b7.ink-7af516aa-ee0882f17c9b.locks2-943ff1335d.mjs";
import{openQuickAmountSettings}from"/qx-quick-amount-settings.safe9-5f73982f5f.session-a90aca577917.walletpoll-0B381EA8.walletloop-4a893bc6413a.ink-7af516aa-563fc79aa5aa.locks2-6f2c5fe786.mjs";
import {renderTokenNews,hideTokenNews} from "/qx-token-news.safe9-ec73ea639c.session-d744a856fa71.walletpoll-B8C96774.walletloop-3ef610c0e3bc.ink-7af516aa-a3c33b974b68.locks2-2a157a8d62.mjs";
import {assetPriceFields,priceState,priceFields,isQhooksPriceAsset} from './qx-price-state.mjs';
import {priceDigits} from './qx-price.mjs'; // one price format sitewide (2026-11-12)
import {communityFollowing,followSubject} from "/qx-community-follow.safe9-0830e2e0d9.session-f9d4a22231ae.walletpoll-80E0B9B2.walletloop-3fcd55a1f50b.ink-7af516aa-8835de0d2be5.locks2-598e8b0f01.mjs";
import {swapCandles,mergeSwapCandles} from '/qx-swap-candles.mjs';
import {patchSummary,foldLiveTick,createLiveStatus,LIVE_TICK_MS} from '/qx-live-candle.mjs';
import {shapeCandles} from './qx-chart-shape.mjs';
import {tokenAvatarSources,bindTokenAvatar} from '/qx-token-avatar.mjs';
import {marketAvatarSources} from './qx-market-avatar.mjs';
import {positionChart} from '/qx-position-core.mjs';
import {mountMarketPosition} from "/qx-market-position.safe9-55d8f30c28.session-ae23d4e43dd8.walletpoll-08736572.walletloop-19a6998fa567.ink-7af516aa-94d10ea5d8b0.locks2-bcbcc9b24d.mjs";
import {outsideCosts} from '/qx-wallet-pnl.locks2-fd8f5d239a.mjs'; // walletpos: the connected wallet's own on-chain position, any venue
import {mountChartLayers} from '/qx-chart-layers.mjs';
import {tradeRecordHeaders} from "/qx-trade-record.safe9-9304ce159c.session-7f32f168f2cc.walletpoll-79FF198F.walletloop-6f66351c15b5.ink-7af516aa-fc2d8204b8d9.locks2-b4a1bc50d0.mjs";
import {mountRecapturePanel} from '/qx-recapture-panel.collectany-765066F9.ink-7af516aa-82dc4097dd8f.mjs';
import {memberIdentity} from './qx-member-identity.ink-7af516aa-843e6f6d3ded.locks2-5e69a3c221.mjs';
import {mountArbGapPanel} from "/qx-arb-gap-panel.safe9-479d506ec7.session-66b335cce1d7.walletloop-e11cdd5ff9a2.ink-7af516aa-a27393a2e208.locks2-5c77614ef2.mjs";
import {mountRelaunchBadge} from '/qx-relaunch-badge.ink-7af516aa-ab5f78240f90.mjs';
import {mountTerminalCollect} from "/qx-terminal-collect.safe9-52adfddf04.session-b4e68d13f887.walletpoll-B4855194.collectany-6E4AB5E8.walletloop-34efcc39fd91.ink-7af516aa-0f48a8655bef.locks2-a20366a6f2.mjs";
import {createProviderChartRenderer,directProviderChart} from '/qx-provider-chart.mjs';
import {mountPriceAlerts} from '/qx-price-alerts.mjs';
import {mountTokenAlerts} from "/qx-token-alerts.safe9-1484638a87.session-19cacfe003f0.walletpoll-5CF8F56D.walletloop-b619f5825b78.ink-7af516aa-8747015c523a.locks2-e3bd496818.mjs";
import {mountChartTools} from '/qx-chart-tools.mjs';
import {readChartUnit,writeChartUnit,capSupply,effectiveUnit,capBars,capLabel,capMinMove,paintUnitControl} from '/qx-chart-unit.mjs'; // ux-pricemc
import {createTradeTape,mountTapeControls,recentTraders} from '/qx-trade-tape.locks2-f9bd6e1b28.mjs';
import {createExternalHolderPanel} from "/qx-market-holders.safe9-8ce73c9835.session-3a4b8099ce9f.walletpoll-F044C406.collectany-29A2DF0A.walletloop-6d425b88c08f.ink-7af516aa-0108f392981b.locks2-646d3a065b.mjs";
// Trading terminal: every listed QHooks launch across every live chain in one feed, a live chart, tape,
// holders and positions from the worker's index (/api/terminal), and a trade ticket that quotes through
// each pool and its blocks. The launch tools (rules, auction, limit orders, second pool, team locks) are
// the Trade page's own panels, mounted here unchanged and fed the same pool event.
import { CHAIN_NAME, h, connectedAddress, rpc } from "/qx-chain.locks2-da3676d6b7.mjs";
import { menuChains, chainMap, chainById } from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';
import { hasDirectRoute } from "/qx-elysium-direct.safe9-907a7b3f2d.session-b38e11d721f3.walletpoll-0712B5FF.walletloop-ad44f25a123c.ink-7af516aa-4065bd0d235a.locks2-81efaf9571.mjs";
import { fetchDexPairs, pickPair, headerPatch } from '/qx-dex-live.mjs';
import {ownIndexBehind,ownProviderSelection,applyProviderPrice,cachedPair,refreshPair} from '/qx-index-live.mjs';
import { createChart, CrosshairMode, TrackingModeExitMode } from '/vendor/lightweight-charts/lightweight-charts.standalone.production.mjs';
import { mountTicket } from "/qx-terminal-trade.orders-89909d2c84.safe9-620e3c2d78.session-40754cad5453.walletpoll-E413F6BB.walletloop-1a32a0956ac3.ink-7af516aa-cf4b4adce510.locks2-d7b23509c0.mjs";
import {createWorkspaceMemory,createWorkspaceSearch,workspaceSearchRows,workspaceAsset,createMarketWorkspace,renderWorkspaceContext,nativeMarketView} from "/qx-terminal-workspace.safe9-0acb54ea67.session-03f082bc436b.walletpoll-25BA4413.walletloop-482069d3e06a.ink-7af516aa-0ac133198754.locks2-27f17641d7.mjs";
import {syncBuilder} from '/qx-hey-builder.mjs';
import {createPositionsPanel} from "/qx-terminal-positions.orders-4fcce5e9d8.safe9-28327fb74a.session-e837adab0455.walletpoll-623A1342.walletloop-1a34b48693f2.ink-7af516aa-c377a2313d53.locks2-16a746348c.mjs";
import {solAddress,onSolChange} from "/qx-solana.locks2-9ed2d922b9.mjs";
import {mountTokenConversation} from "/qx-community-activity.safe9-f44715c731.session-424d43d04218.walletpoll-050B0483.walletloop-f5c6b0a0fe11.ink-7af516aa-480df8a789e2.locks2-3af489d0aa.mjs";
import {mountSelectedRepoProof,readRepoProofSnapshot} from '/qx-repoproof.ink-7af516aa-4c5bd1627177.locks2-f04f6d3827.mjs';
import {readQProofPresentation,normalizeQProofChecks,qproofGuardLevel,qproofReadParams,qproofHookView} from '/qproof-view.locks2-c8ded6ac06.mjs';
import {entryPnlText} from '/qx-tv-layers.mjs'; // chart-intel: avg entry + live PnL on the chart
import { createTerminalSelection, prepareNativeTicket, withTerminalTradeReady, createTerminalShortcutHandler, closeTerminalOverlayOnEscape, tradeAddressLabel } from '/qx-terminal-selection.mjs';
import { afterBuy, onReached } from "/qx-terminal-tpsl.orders-8449aae9ed.safe9-99a6c4894d.session-396216fcf15a.walletpoll-165727BA.walletloop-23a8b7a8fffd.ink-7af516aa-9786b7560f68.locks2-2d3996b95b.mjs";
import { getWalletHub } from "/wallet-hub.mjs";
import { trustList, trustOf, verdictOf, badge, copyLabel, forget } from "/qx-trust.safe9-05ac24e6ac.session-7d7c7362eb45.walletpoll-4FE6E607.walletloop-fc9c74f87066.ink-7af516aa-33d379b38a7c.locks2-fda543b460.mjs";
import { officialFor, officialLogo, impostorOf, officialBadge, notOfficialBadge, impostorBanner, rowMark, pinOfficial } from '/qx-official.mjs';
import { externalQuick } from "/qx-terminal-feed-core.safe9-0b2b7696bf.session-450457ee56eb.walletpoll-8F27AC25.walletloop-d182e1e6f5b4.ink-7af516aa-9b61de1ddd26.locks2-dbc2ef7d41.mjs";
import {freshnessState,historyState,loadExternalHeader,loadExternalHistory,startLegacyPoll} from "/qx-terminal-data.safe9-9e22d094fd.session-62aed207e5f7.walletpoll-034AF3EB.walletloop-560e2ae61788.ink-7af516aa-bc6c02e7d71a.locks2-644d2d805c.mjs";
import {ownCandleOptions,ownChartRange,ownChartView,ownHolderLabel,ownTapeValue,ownTapeRows,ownTapePrice} from '/qx-terminal-own.mjs';
import {fillNativeUsd,ethUsd as browserEthUsd,quoteUsd} from '/qx-native-usd.mjs';
import {coldPoolSpec,readColdPrice,coldMayPaint,spotFromSlot0,GET_SLOT0,COLD_CHART_MESSAGE} from '/qx-cold-price.mjs';
import {holderSource} from '/qx-terminal-holders.mjs';
import {renderMarketHolders} from "/qx-holder-xray.safe9-bc92e7f5f7.session-d890f4275619.walletpoll-7153522A.collectany-A40CD0E3.walletloop-61ff08123e0f.ink-7af516aa-33f1551bcc1f.locks2-106384b40f.mjs";
import {renderChartHistory,renderTapeHistory,tapeHistoryState,refreshHistoryPresentation,retainHistoryFreshness,tradeHistoryState,chartHistoryState} from "/qx-terminal-history.safe9-3851448f69.session-6a799a818513.walletpoll-8DD9AF4F.walletloop-3de1f80961a4.ink-7af516aa-61d7ccb71fc9.locks2-8c4946756b.mjs";
import {createOnchainEvmFallback,renderOnchainHolderSample} from "/qx-terminal-onchain.safe9-679b0bfbbb.session-58df01dedbf2.walletpoll-9336CE24.collectany-B53807D1.walletloop-17b46182518a.ink-7af516aa-438be058cc29.locks2-497ea3d111.mjs";
import { parseTerminalHash, applyTradePrefill, readTokenBalance, openTerminalView, terminalViewFrom, applyTokenQuery } from "/qx-tg-prefill.safe9-a3f613bc66.session-912cd55e3ed7.walletpoll-91AC6F5E.walletloop-d119653a053d.ink-7af516aa-e6f27611fb67.locks2-a5e3ee7ae3.mjs";
const initialTerminalView = terminalViewFrom(location.search, location.hash); // read before the hash is rewritten to its canonical form
import {curveStatCells,curveSyncLine} from '/qx-curve-market.locks2-28d73770fe.mjs';
// ?chain=&token= deep links become #t= before anything reads the hash (shared with qx-terminal-feed.mjs).
let paneReady=false;
globalThis.__qxTokenQuery = globalThis.__qxTokenQuery || applyTokenQuery();

// Chain filter: live chains, plus hidden/testnet ones with the hidden-chain flag (chains.mjs).
// Header chain chips follow the feed's order (Randall, 2026-11-09: "sol-rh-bnb-Elysium-eth-base-arb"); other chains after.
const CHIP_ORDER = ['4663', '56', '99901', '1', '8453', '42161'];
const CHAINS = [['all', 'All'],['solana','Solana'], ...menuChains().map((c, i) => [c, CHIP_ORDER.indexOf(c.id) < 0 ? 99 + i : CHIP_ORDER.indexOf(c.id)]).sort((x, y) => x[1] - y[1]).map(([c]) => [c.id, c.short])];
const ICON = { ...chainMap(c => c.icon), solana: 'solana' };
const EXPLORER = { ...chainMap(c => c.explorer), solana: 'https://solscan.io' };
const TFS = [[1, '1s'], [60, '1m'], [300, '5m'], [900, '15m'], [3600, '1h'], [14400, '4h'], [86400, '1D']];
const BITS = ['Opening bell', 'Anti-snipe', 'Wallet cap', 'Max trade', 'Cooldown', 'Holder gate', 'Exit clock', 'Sandwich guard', 'Impact fee', 'Storm fee', 'Session fee', 'Tax', 'Whale tiers', 'Auto burn', 'King', 'Last buyer wins', 'Buyback', 'Referrals', 'Points'];
const QUICK = { usd: '10', eth: '0.01', bnb: '0.05', hype: '0.1' }; // hype: Elysium (2026-11-09), same first preset as the ticket
const $ = id => document.getElementById(id);
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem('qhooks:terminal:' + k); localStorage.setItem('qhooks:terminal:' + k, v); } catch {} return null; };
const now = () => Math.floor(Date.now() / 1000);
const marketListeners = new Set();
let myPosition=null,marketPosition=null,chartLayers=null,layerReadTimer=null;

const state = { chain: store('chain') || 'all', feed: store('feed') || 'recent', tf: Number(store('tf')) || 60, unit: readChartUnit() || 'mcap', filter: 'all', pane: 'trades',
  markets: [], sel: null, pool: null, data: null, cursor: -1, watch: new Set(JSON.parse(store('watch') || '[]')), quick: { ...QUICK, ...JSON.parse(store('quick') || '{}') }, me: null,
  tracked: JSON.parse(store('tracked') || '{}'), activity: [], alerts: store('alerts') === '1', xhits: [], xq: '', xchain:'all',xstatus:'idle',xerror:null,trust: {} };
if (!TFS.some(([t]) => t === state.tf)) state.tf = 60;
let memoryStorage;try{memoryStorage=localStorage;}catch{}
let workspaceMemory=createWorkspaceMemory({storage:memoryStorage});
const quickForChain=chain=>quickAmounts(walletTradingStorage(memoryStorage,()=>String(chain)),String(chain));
const watchSubject=raw=>followSubject({kind:'board',board:{kind:raw.kind==='launch'||raw.controller?'launch':'token',chainId:raw.chainId,controller:raw.controller,address:raw.token||raw.address},label:raw.symbol||raw.name||''});
function watchingAsset(raw){if(!communityFollowing.persistent())return workspaceMemory.has(raw);try{return communityFollowing.has(watchSubject(raw));}catch{return workspaceMemory.has(raw);}}
function syncedWatchRows(){
 const snapshot=workspaceMemory.snapshot(),known=[...snapshot.watched,...snapshot.recent,...state.markets],rows=[];
 for(const subject of communityFollowing.list())if(subject.kind==='board'){const board=subject.board,controller=board.controller,token=board.address;const details=known.find(row=>String(row.chainId)===board.chainId&&(controller?row.controller===controller:(row.token||row.address)===token));const asset=workspaceAsset({...details,kind:controller?'launch':'external',chainId:board.chainId,controller,token:token||details?.token,name:details?.name||subject.label,symbol:details?.symbol||subject.label});if(asset)rows.push(asset);}
 // Unknown-chain local watches remain reachable until their board can be synced.
 for(const row of snapshot.watched)try{watchSubject(row);}catch{rows.push(row);}
 return rows;
}
function rehydrateWatches(){workspaceMemory=createWorkspaceMemory({storage:memoryStorage});try{state.watch=new Set(JSON.parse(store('watch')||'[]'));}catch{state.watch=new Set();}if(paneReady){if(state.data)renderHead();renderFeed();}}
addEventListener('qhooks:watch-migrated',rehydrateWatches);
addEventListener('qh-watch-change', rehydrateWatches);
addEventListener('storage',event=>{if(event.key==='qhooks:terminal:workspace:v1'||event.key==='qhooks:terminal:watch')rehydrateWatches();});
addEventListener('qhooks:community-following',()=>{if(paneReady){if(state.data)renderHead();renderFeed();}});
let marketWorkspace=null,positionsPanel=null,conversationView=null,conversationKey=null,renderedWorkspaceKey=null,renderedWorkspacePhone=null,selectedProof=null;
let creatorReportEnvelope=null,creatorRiskReport=null,creatorRawRisk=null,creatorRawTicketRisk=null,creatorPresentationKey='';
function resetCreatorState(){creatorReportEnvelope=null;creatorRiskReport=null;creatorRawRisk=null;creatorRawTicketRisk=null;creatorPresentationKey='';}
function currentCreatorTruth(extra=null){
 const meta=state.data?.meta,constructor=state.pool?.constructor,launchToken=constructor?(constructor.currency0===constructor.quote?constructor.currency1:constructor.currency0):null;
 return tokenCreatorTruth({chainId:state.sel?.chainId,token:state.sel?.ext||launchToken||meta?.token,market:state.data,reports:[extra,creatorReportEnvelope,creatorRiskReport]});
}
function reprojectCreatorRisk(){
 const run=selectionFlow?.current();if(!creatorRawRisk||!state.data||!run?.active())return;
 const truth=currentCreatorTruth();marketWorkspace?.receiveRisk(selectedContext(),creatorRiskView(creatorRawRisk,truth));
 if(state.sel?.ext&&creatorRawTicketRisk){const risk=creatorRiskView(creatorRawTicketRisk,truth);state.data.safety=risk;ticket.setSafety(risk,run.intent);}
}

// ---- Formatting ----
const SUB = '₀₁₂₃₄₅₆₇₈₉';
function price(p) {
  if(p===0)return '0';
  if (!p) return '—';
  // the site's one price format (qx-price.mjs): subscript zero count only from 5 leading zeros, e.g. 0.0₅1234
  return priceDigits(p) ?? '—';
}
// Chart labels also compress the user's four-zero example; site/ticket formatting keeps its own default.
// Reuse the shared formatter's rounding, then change only the displayed zero run (never a numeric value).
function chartPrice(p) { return price(p).replace(/^0\.0{4}([1-9]\d*)$/, '0.0₄$1'); }
function compact(n) {
  if (n == null || Number.isNaN(n)) return '—';
  const a = Math.abs(n);
  return a >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : a >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : a >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : a >= 1 ? n.toFixed(2) : a ? price(n) : '0';
}
const stable = sym => /^(USDC|USDT|DAI|USD)/.test(sym || '');
// No number yet: a bare dash, not "— WETH".
const money = (n, sym) => n == null || Number.isNaN(n) ? '—' : stable(sym) ? '$' + compact(n) : compact(n) + ' ' + (sym || '');
// Header amounts (2026-11-10, quoteusd): dollars first, the quote amount after it; the quote amount alone only when USD
// is not known yet (stables are already dollars).
const usdFirst = (usd, amount, sym) => usd != null && Number.isFinite(usd) && !stable(sym) ? money(usd, 'USD') + (amount != null && Number.isFinite(amount) ? ' · ' + money(amount, sym) : '') : money(amount, sym);
const pct = (n, sign = true) => n == null ? '—' : (sign && n > 0 ? '+' : '') + (n * 100).toFixed(Math.abs(n) < 0.1 ? 2 : 1) + '%';
const age = ts => { const d = Math.floor(Math.max(0, now() - ts)); return d < 60 ? d + 's' : d < 3600 ? Math.floor(d / 60) + 'm' : d < 86400 ? Math.floor(d / 3600) + 'h' : Math.floor(d / 86400) + 'd'; };
const clock = s => { s = Math.max(0, s); const m = Math.floor(s / 60); return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + ':' + String(s % 60).padStart(2, '0'); };
const short = a => a ? a.slice(0, 6) + '…' + a.slice(-4) : '—';
// A token's avatar: its ticker's first letter on a colour drawn from its address, with the chain as a small badge.
const hue = a => { let x = 0; for (const c of String(a || '').slice(2, 14)) x = (x * 31 + parseInt(c, 16)) % 360; return x; };
// Use the feed's image fallback/decoding lifecycle for saved and listed markets.
const avLogo = (chainId, token, market = {}) => { const sources=marketAvatarSources({...market,chainId,token},state.markets);if(!sources.length)return null;const img=h('img',{alt:'',class:'qxt-av-logo',decoding:'async',hidden:true});bindTokenAvatar(img,{},sources);return img; };
const avatar = (m, size = '') => h('span', { class: 'qxt-av ' + size, style: '--h:' + hue(typeof m.token === 'string' ? m.token : m.controller), 'aria-hidden': 'true' }, h('span', {}, (m.symbol || '?').replace(/^\$/, '').slice(0, 1).toUpperCase()), avLogo(m.chainId, m.token, m), icon(m.chainId));
const icon = id => h('img', { src: '/chain-symbol-icons/' + ICON[id] + '.svg', alt: CHAIN_NAME[id] || '', width: 14, height: 14, class: 'qxt-ci' });
const keyOf = m => m.chainId + ':' + m.controller;
// A row without a quote symbol falls back to its chain's quote (WHYPE on Elysium), never to a dollar default.
const quoteSym = m => m.quoteSymbol || chainById(m.chainId)?.quote?.symbol || '';
const unitOf = m => /^W?ETH$/.test(quoteSym(m)) ? 'eth' : /^W?BNB$/.test(quoteSym(m)) ? 'bnb' : /^W?HYPE$/.test(quoteSym(m)) ? 'hype' : 'usd';
const QUNIT = { usd: 'USDC', eth: 'ETH', bnb: 'BNB', hype: 'HYPE' };
function selectedContext() {
 if(!state.sel)return null;
 const meta=state.data?.meta,constructor=state.pool?.constructor,launchToken=constructor?(constructor.currency0===constructor.quote?constructor.currency1:constructor.currency0):null,token=state.sel.ext||launchToken||meta?.token||null,summary=marketDisplay()?.summary||{};
 return Object.freeze({kind:state.sel.ext?'external':'launch',chainId:state.sel.chainId,token,controller:state.sel.controller||null,
  revision:selectionFlow?.current()?.intent?.revision??mseq,symbol:meta?.symbol||'',name:meta?.name||'',decimals:state.data?.token?.decimals??null,
  priceUsd:summary.priceUsd??(state.data?.ext||stable(meta?.quoteSymbol)?summary.price??null:null),priceQuote:summary.price??null,quoteSymbol:meta?.quoteSymbol||'',
  liquidityUsd:state.data?.ext?summary.liquidity??null:null,change24:summary.change24??null,avatarSources:marketAvatarSources({...meta,...state.data?.token,chainId:state.sel.chainId,token,controller:state.sel.controller},state.markets),
  route:(c=>c?(c.venue?.name||'Launchpad')+(c.phase==='pool'?' pool':' curve'):null)(state.data?.ext?state.data.token?.curve:null)});
}
function renderWorkspace() {
 if(!marketWorkspace)return;
 const selected=selectedContext(),asset=workspaceAsset(selected),key=asset?asset.key+':'+asset.token+':'+selected.revision+':'+(selected.route||''):null,same=key===renderedWorkspaceKey;
 const prior=$('qxt-check-coverage').querySelector('details'),keepOpen=same&&prior?.open,summaryFocused=same&&prior?.querySelector('summary')===document.activeElement;
 const view=renderWorkspaceContext({h,selection:selected,snapshot:marketWorkspace.snapshot(),chainName:id=>CHAIN_NAME[id]||id,
  onRetry:()=>marketWorkspace.retry(),onCopy:async address=>{try{await navigator.clipboard.writeText(address);$('qxt-sync').textContent='Contract copied.';}catch{$('qxt-sync').textContent='Select and copy the displayed contract address.';}}});
 const phone=matchMedia('(max-width:760px)').matches;
 if(!same||renderedWorkspacePhone!==phone||!$('qxt-market-identity').firstChild){
  let identity=view.identity;
  if(phone&&asset){
   const chain=asset.chainId==='solana'?'Solana':CHAIN_NAME[asset.chainId]||asset.chainId,address=asset.token||asset.controller;
   identity=h('details',{class:'qxt-token-details'},h('summary',{ariaLabel:'Contract and links for '+(selected.symbol||'selected token')+' on '+chain},
    h('span',{},chain),h('code',{},short(address)),h('span',{class:'qxt-token-details-label'},'Contract & links')),view.identity);
  }
  $('qxt-market-identity').replaceChildren(identity);
 }
 renderedWorkspaceKey=key;renderedWorkspacePhone=phone;
 $('qxt-data-health').replaceChildren(view.data);if(view.checks)view.checks.open=!!keepOpen;$('qxt-check-coverage').replaceChildren(...(view.checks?[view.checks]:[]));
 if(summaryFocused)view.checks?.querySelector('summary')?.focus({preventScroll:true});
 syncBuilder($('qxt-builder'),asset?{chainId:asset.chainId,token:asset.token}:{});
}
function clearConversation(){conversationView?.dispose();conversationView=null;conversationKey=null;$('qxt-conversation').hidden=true;$('qxt-launch-actions').hidden=true;$('qxt-launch-actions').open=false;}
function syncConversation(){
 const selected=selectedContext(),asset=workspaceAsset(selected);if(!asset||!state.data)return;
 const key=asset.key+':'+selected.revision;if(key===conversationKey)return;clearConversation();conversationKey=key;
 conversationView=mountTokenConversation($('qxt-conversation-body'),asset.kind==='launch'?{kind:'launch',chainId:asset.chainId,controller:asset.controller,token:asset.token||null,name:asset.name,symbol:asset.symbol}:{kind:'token',chainId:asset.chainId,address:asset.token,name:asset.name,symbol:asset.symbol});
 $('qxt-conversation').hidden=false;
}
function renderLaunchActions(){
 const meta=state.data?.meta,own=!!meta&&!state.data.ext&&!!state.me&&meta.owner?.toLowerCase()===state.me;
 $('qxt-launch-actions').hidden=!own;if(!own){$('qxt-launch-actions').open=false;return;}
 $('qxt-launch-intro').href='/board#m='+state.sel.chainId+':'+state.sel.controller+'&compose=intro';
 // A different saved launch may be active on Create; expose its receipt only
 // when it belongs to the exact market being viewed.
 let same=false;try{const id=localStorage.getItem('qhooks:create:active:v1'),record=JSON.parse(localStorage.getItem('qhooks:create:launch:v1:'+id)||'null');same=record?.status==='done'&&String(record.chainId)===state.sel.chainId&&record.addresses?.controller?.toLowerCase()===state.sel.controller;}catch{}
 $('qxt-launch-actions').querySelector('a[href="/create"]').hidden=!same;
}
// The safety scan has no Elysium (400). RepoProof's own check covers outside tokens there once its release is live, and
// queues a token on first view (2026-11-10, via the main thread). Until it accepts the chain: "No automated checks…".
// Chains where RepoProof's token check answers. Add '99901' when QProof's release supports Elysium (until then its
// check answers 400 and the page would log an error): the terminal then asks it instead of showing the unsupported copy.
// 2026-11-10: the set was empty, so this fallback never ran. RepoProof's API (/api/repoproof/check) accepts tokens on
// these chains (Elysium answers 400 invalid_proof_subject, so it stays out). The safety scan also answers 503 for
// uncached tokens, and those now fall back here too: a cached RepoProof report shows its verdict, otherwise "Not checked
// yet" with the QProof link instead of "Checks paused · retry".
const REPOPROOF_TOKEN_CHAINS=new Set(['1','8453','42161','56','4663','solana']);
const SAFETY_SKIP=new Set(['99901']); // /api/terminal/x/safety has no Elysium (400).
async function repoproofTokenChecks(selected,signal){
 if(!REPOPROOF_TOKEN_CHAINS.has(String(selected.chainId)))return {unsupported:true,chainId:selected.chainId,address:selected.token};
 const none={unsupported:true,chainId:selected.chainId,address:selected.token};
 try{const r=await fetch('/api/qproof/subject?'+new URLSearchParams({kind:'token',chainId:String(selected.chainId),address:selected.chainId==='solana'?String(selected.token):String(selected.token).toLowerCase(),...qproofReadParams()}),{cache:'no-store',signal});if(!r.ok)return none;
  const v=await r.json();if(v?.version!==1||v.subject?.kind!=='token'||String(v.subject?.chainId)!==String(selected.chainId)||(selected.chainId==='solana'?String(v.subject?.address):String(v.subject?.address).toLowerCase())!==(selected.chainId==='solana'?String(selected.token):String(selected.token).toLowerCase()))return none;
  const presentation=readQProofPresentation(v),level=qproofGuardLevel(v),rep=v.report&&level?{...v.report,checks:presentation.checks,level,qproofPresentation:v}:null;
  if(rep&&!v.stale&&v.state==='ready'){const p=readQProofPresentation(v);discoveryEvidence().record(selected.chainId,selected.token,'qproof',{at:evidenceTime(p.freshness.checkedAt),source:'QProof subject report',presentationVersion:2,level:p.verdict.level,label:p.verdict.label,reason:p.verdict.reason});}
  return {...(rep||{}),level:rep?.level??null,verdict:rep?(rep.level==='clear'?'ok':rep.level):undefined,qproofPresentation:v,unavailable:!rep,state:v.state,retryAt:v.retryAt??null,source:'QProof via QHooks',checkedAt:v.checkedAt||rep?.completedAt||null,chainId:String(selected.chainId),address:selected.chainId==='solana'?String(selected.token):String(selected.token).toLowerCase()};
 }catch(e){if(signal?.aborted)throw e;return none;}
}
// 2026-11-10 (release lead: BRETT showed "No flags" while RepoProof rated it danger; QHOOKS showed "Not checked yet"):
// - Every available source counts. GoPlus/RugCheck (the safety scan) and RepoProof are merged; the panel shows the worst
//   level, and each flag is labelled by its source.
// - On Robinhood the selected market gets one RepoProof check on view when it has no report (once per subject per browser
//   session; the server's allowance of 20 checks an hour, 5 per visitor, still applies). Other chains read cached reports
//   only, so views don't spend the shared allowance; "Check with QProof" runs one there.
// - The trade ticket gets the same flags, but its "danger" title says "may not be sellable": a danger that only comes from
//   RepoProof (e.g. holder concentration) without a failed sell probe reaches the ticket as caution.
const RISK_RANK={danger:3,caution:2,ok:1,clear:1,unknown:0};
const sourceName=s=>({goplus:'GoPlus',rugcheck:'RugCheck','QProof via QHooks':'QProof',RepoProof:'QProof'})[s]||String(s||'Safety scan');
const lvl=v=>v==='clear'?'ok':v||'unknown';
export function mergeRisk(base,rp){
 const r=rp&&!rp.unsupported&&!rp.unavailable&&Array.isArray(rp.checks)?{...rp,checks:normalizeQProofChecks(rp.checks)}:null;
 if(!r)return base;if(!base)return r;
 const b=lvl(base.verdict),x=lvl(r.level),verdict=(RISK_RANK[x]??0)>(RISK_RANK[b]??0)?x:b;
 const rpFlags=r.checks.filter(c=>c&&(c.status==='danger'||c.status==='caution')).sort((p,q)=>(p.status==='danger'?0:1)-(q.status==='danger'?0:1)).map(c=>'QProof: '+String(c.title||c.id));
 const baseFlags=(Array.isArray(base.flags)?base.flags:[]).map(f=>sourceName(base.source)+': '+f);
 return {...base,verdict,flags:[...rpFlags,...baseFlags],checks:r.checks,creatorReport:r,source:sourceName(base.source)+' + QProof',checkedAt:r.checkedAt||base.checkedAt||null};
}
export function ticketRisk(c,scan=null){
 return executionRiskView(c&&Array.isArray(c.checks)?{...c,checks:normalizeQProofChecks(c.checks)}:c,scan);
}
const AUTO_KEY='qhooks:repoproof:auto:v1';
async function autoRepoProof(kind,chainId,address,signal){
 if(!['4663','solana'].includes(String(chainId)))return false;
 const key=kind+':'+chainId+':'+(String(chainId)==='solana'?String(address):String(address).toLowerCase());let seen=[];
 try{seen=JSON.parse(sessionStorage.getItem(AUTO_KEY)||'[]');}catch{}
 if(seen.includes(key))return false;
 try{sessionStorage.setItem(AUTO_KEY,JSON.stringify([...seen,key].slice(-40)));}catch{}
 try{const r=await fetch('/api/qproof/subject?'+new URLSearchParams({kind,chainId:String(chainId),address:(String(chainId)==='solana'?String(address):String(address).toLowerCase()),...qproofReadParams()}),{method:'GET',cache:'no-store',signal});return r.ok;}
 catch(e){if(signal?.aborted)throw e;return false;}
}
async function tokenRepoProof(selected,signal){
 let rp=await repoproofTokenChecks(selected,signal);
 if(rp?.state==='not_checked'&&!rp.retryAt&&await autoRepoProof('token',selected.chainId,selected.token,signal))rp=await repoproofTokenChecks(selected,signal);
 return rp;
}
async function refreshSelectedChecks() {
 const selected=selectedContext(),run=selectionFlow?.current();if(!selected||!run||!state.data)return;
 const signal=run.controller.signal;
 try{
  let checks,forTicket=null;
  if(selected.kind==='launch'){
   checks=await verdictOf(selected.chainId,selected.controller);
   if(checks?.state==='not_checked'&&await autoRepoProof('launch',selected.chainId,selected.controller,signal)){forget(selected.chainId,selected.controller);checks=await verdictOf(selected.chainId,selected.controller);}
  }
  else if(SAFETY_SKIP.has(String(selected.chainId)))checks=await repoproofTokenChecks(selected,signal);
  else {
   const response=await fetch(`/api/terminal/x/safety/${selected.chainId}/${selected.token}`,{cache:'no-store',signal}),rpChain=REPOPROOF_TOKEN_CHAINS.has(String(selected.chainId));
   if(response.status===400){checks=rpChain?await tokenRepoProof(selected,signal):await repoproofTokenChecks(selected,signal);}
   else if(response.status>=500&&rpChain){checks=await tokenRepoProof(selected,signal);if(checks?.unsupported)throw Error('Checks paused. Refresh data to retry.');}
   else{if(!response.ok)throw Error('Checks paused. Refresh data to retry.');const scan=await response.json();checks=rpChain?mergeRisk(scan,await tokenRepoProof(selected,signal)):scan;forTicket=ticketRisk(checks,scan);}
  }
  if(!run.active())return;if(selected.kind==='launch'&&checks&&!checks.stale&&!checks.unavailable){const p=readQProofPresentation(checks.qproofPresentation||checks);discoveryEvidence().record(selected.chainId,selected.token,'qproof',{at:evidenceTime(p.freshness.checkedAt),source:'QProof launch report',presentationVersion:2,level:p.verdict.level,label:p.verdict.label,reason:p.verdict.reason});}if(!checks)throw Error('Check provider returned no coverage.');
  creatorRiskReport=checks.creatorReport||checks;creatorRawRisk=checks;try{chartLayers?.setHookRisk(qproofHookView(checks.qproofPresentation||checks));}catch{chartLayers?.setHookRisk(null);}creatorRawTicketRisk=selected.kind==='external'?forTicket||ticketRisk(checks):null;
  reprojectCreatorRisk();renderHead();if(state.pane==='holders')renderPane();
 }catch(error){if(run.active()){marketWorkspace.failRisk(selected,error);if(state.data)renderHead();}}
}
async function refreshSelectedMarket() {
 if(!state.sel||!ticket.canSelect()){$('qxt-sync').textContent='Current trade retained. Refresh market data after the trade or funded recovery is resolved.';return false;}
 const selected=selectedContext();
 if(!state.data)return state.sel.ext?selectExternal(state.sel.chainId,state.sel.ext):select(state.sel.chainId,state.sel.controller);
 priceBurst.reset();marketWorkspace.refreshing(selected);const result=await loadMarket();await refreshSelectedChecks();return result;
}


// ---- Wallet: the site's shared wallet dialog (email or Google, MetaMask Mobile, browser wallets), the same one
// Trade and Launch use. The address goes into #qt-connection, which the shared panels read. ----
const hub = getWalletHub(window);
function setConnection(address, chainId) {
  state.me = address ? address.toLowerCase() : null;
  $('qt-connection').textContent = state.me ? (CHAIN_NAME[chainId] || 'EVM') + ' · ' + state.me : '';
  $('qxt-connect').textContent = state.me ? short(state.me) : 'Connect';
  $('qxt-connect').classList.toggle('on', !!state.me);
  renderPane(); renderLaunchActions(); loadPositions(); myPosition=null; void marketPosition?.refresh({force:true}); if (state.data) renderChart();
}
// Trading a launch on another chain switches the wallet's network, which the hub treats as a new connection.
// When the terminal asked for that switch, rejoin the same wallet instead of showing it disconnected.
let walletKey = '', walletUuid = null, rejoinUntil = 0, rejoining = false, rejoinTimer = null, rejoinTries = 0;
window.addEventListener('qhooks:chain-switch', () => { rejoinUntil = Date.now() + 20000; rejoinTries = 0; });
// Outside the hub's own notification (connecting notifies again), one attempt at a time, a few tries at most.
function rejoin() {
  if (rejoinTimer || rejoining) return;
  rejoinTimer = setTimeout(async () => {
    rejoinTimer = null;
    const s = hub.snapshot();
    if (s.current || !walletUuid || Date.now() > rejoinUntil || rejoinTries >= 5) { if (!s.current) showWallet(null); return; }
    if (s.busy) { rejoin(); return; }
    rejoining = true; rejoinTries++;
    try { await hub.connect(walletUuid); } catch {} finally { rejoining = false; }
    if (!hub.snapshot().current) rejoin();
  }, 400);
}
function showWallet(c) { const key = c ? c.owner.toLowerCase() + '@' + c.chainId : ''; if (key !== walletKey) { walletKey = key; setConnection(c?.owner, c?.chainId); } }
hub.subscribe(s => {
  const c = s.current;
  if (c) { walletUuid = c.entry.uuid; showWallet(c); return; }
  if (rejoining) return;
  if (walletUuid && Date.now() < rejoinUntil && rejoinTries < 5) { rejoin(); return; }
  showWallet(null);
});
$('qxt-connect').addEventListener('click', () => {
  const menu = $('qxt-wallets');
  if (!menu.hidden) { menu.hidden = true; return; }
  if (!state.me) { hub.open(); return; }
  menu.replaceChildren(h('button', { type: 'button', onclick: () => { menu.hidden = true; hub.open(); } }, 'Wallet details'),
    h('button', { type: 'button', onclick: () => { menu.hidden = true; hub.disconnect(); } }, 'Disconnect'));
  menu.hidden = false;
});
window.__qxtReady = true; // wallet-early.js stops handling Connect taps from here

// ---- Feed ----
function feedRows() {
  const q = $('qxt-search').value.trim().toLowerCase(), t = now();
  let rows = state.markets.filter(m => m.live && (state.chain==='all'||String(m.chainId)===state.chain) && (!q || [m.name, m.symbol, m.token, m.controller].some(v => (v || '').toLowerCase().includes(q))));
  if (state.feed === 'opening') rows = rows.filter(m => (m.auctionEndsAt || 0) > t || (m.opensAt || 0) > t || t - m.launchedAt < 3600).sort((a, b) => (a.auctionEndsAt || a.opensAt || a.launchedAt) - (b.auctionEndsAt || b.opensAt || b.launchedAt));
  else if (state.feed === 'trending') rows = rows.filter(m => m.summary?.trades24).sort((a, b) => b.summary.volume24 - a.summary.volume24);
  else if (state.feed === 'watch') rows = rows.filter(m => state.watch.has(keyOf(m))).sort((a, b) => b.launchedAt - a.launchedAt);
  else rows.sort((a, b) => b.launchedAt - a.launchedAt);
  // Launches that copy an earlier verified launch's ticker or name stay listed, labelled, below the rest.
  if (state.feed !== 'watch') rows = [...rows.filter(m => !state.trust[keyOf(m)]?.copyOf), ...rows.filter(m => state.trust[keyOf(m)]?.copyOf)];
  return pinOfficial(rows, q);
}
// Founding Launchers (2026-11-10): a pinned row to /founding while spots are open, and a "Founding #N" badge.
const founding = {status: null, left: 0, rows: new Map(), launches: []};
async function loadFounding() {
  try { const r = await publicReadFetch('/api/founding', {cache: 'no-store'}), d = r.ok ? await r.json() : null; if (!d) return;
    founding.status = d.status; founding.left = d.spotsLeft; founding.launches=(d.launches||[]).filter(l=>l.chainId==='solana'); founding.rows = new Map((d.launches || []).map(l => [l.chainId + ':' + l.token, l.slot])); renderFeed(); } catch {}
}
function foundingPin() {
  if (founding.status !== 'open' && founding.status !== 'full') return [];
  return [...founding.launches.filter(l=>state.chain==='all'||state.chain==='solana').map(l=>h('li',{class:'qxt-founding'},h('a',{class:'qxt-row',href:'#t=solana:'+l.token},h('span',{class:'qxt-r1'},h('b',{},l.symbol||short(l.token)),h('span',{class:'qxt-badge warm'},'Founding #'+l.slot)),h('span',{class:'qxt-r3 qxt-rail-contract'},'Solana · ',h('code',{},short(l.token)))))),h('li', {class: 'qxt-founding'}, h('a', {class: 'qxt-row', href: '/founding'}, h('span', {class: 'qxt-r1'}, h('b', {}, 'Founding Launchers'), h('span', {class: 'qxt-badge warm'}, founding.status === 'full' ? 'All 50 taken' : founding.left + ' of 50 spots left')),
    h('span', {class: 'qxt-r2 qxt-quiet'}, founding.status === 'full' ? 'See the founding launches' : 'Launch now: earn on your volume for 90 days')))];
}
function badges(m) {
  const t = now(), out = [], tr = state.trust[keyOf(m)], om = rowMark(m.chainId, m.token, m.name, m.symbol);
  if (om) out.push(om);
  const fslot = founding.rows.get(String(m.chainId) + ':' + (m.chainId==='solana'?String(m.token||m.controller||''):String(m.token || m.controller || '').toLowerCase()));
  if (fslot) out.push(h('span', { class: 'qxt-badge warm', title: 'Founding Launcher' }, 'Founding #' + fslot));
  if (tr?.copyOf) out.push(copyLabel(tr.copyOf, { compact: true }));
  else if (tr?.verified) out.push(badge(tr.verified, { compact: true }));
  if ((m.auctionEndsAt || 0) > t) out.push(h('span', { class: 'qxt-badge warm' }, 'Auction ' + clock(m.auctionEndsAt - t)));
  else if ((m.opensAt || 0) > t) out.push(h('span', { class: 'qxt-badge warm' }, 'Opens ' + clock(m.opensAt - t)));
  const bits = BITS.filter((_, i) => (m.mask >> i) & 1 && i !== 0 && i !== 5);
  if (bits.length) out.push(h('span', { class: 'qxt-badge', title: bits.join(', ') }, bits.length <= 2 ? bits.join(' · ') : bits.slice(0, 2).join(' · ') + ' +' + (bits.length - 2)));
  if(m.qhooksLaunch&&m.chainId==='solana')out.push(h('span',{class:'qxt-badge'},m.graduated?'Graduated · LP locked':'QHooks launch · '+(m.progressBps/100).toFixed(1)+'% to graduation'));
  if (m.pools.includes('eth')) out.push(h('span', { class: 'qxt-badge' }, 'ETH pool'));
  return out;
}
function xRows() {
  const q = $('qxt-search').value.trim();
  if(q.length<2||state.xq!==q||state.xchain!==state.chain)return [];
  const identity=(chain,address)=>chain+':'+(chain==='solana'?address:String(address||'').toLowerCase());
  const mine=new Set(state.markets.map(m=>identity(m.chainId,m.token)));
  return state.xhits.filter(x=>(state.chain==='all'||x.chainId===state.chain)&&!mine.has(identity(x.chainId,x.address)));
}
function xItem(x,i) {
  const sel = state.sel?.ext && state.sel.chainId === x.chainId && state.sel.ext === x.address;
  const row = h('button', { type: 'button', class: 'qxt-row', onclick: () => selectExternal(x.chainId, x.address) },
    avatar({ ...x, token: x.address }),
    h('span', { class: 'qxt-r1' }, h('b', {}, x.symbol || '?'), h('span', { class: 'qxt-muted qxt-trunc' }, x.name || ''), rowMark(x.chainId, x.address, x.name, x.symbol)),
    h('span',{class:'qxt-r3 qxt-rail-contract'},h('b',{},CHAIN_NAME[x.chainId]||x.chainId),h('code',{title:x.address},short(x.address))),
    h('span', { class: 'qxt-r2' }, h('span', {}, h('i', {}, 'Liq '), x.liquidityUsd != null ? '$' + compact(x.liquidityUsd) : '—'), h('span', {}, h('i', {}, 'V '), x.volume24Usd != null ? '$' + compact(x.volume24Usd) : '—'),
      h('span', { class: x.change24 > 0 ? 'up' : x.change24 < 0 ? 'down' : '' }, x.change24 != null ? pct(x.change24) : '')));
  return h('li',{class:'qxt-x'+(sel?' sel':'')+(i===state.cursor?' cur':'')},row);
}
function renderWorkspaceRail() {
 const selected=selectedContext(),asset=workspaceAsset(selected),current=$('qxt-rail-selected');current.hidden=!asset;
 if(asset)current.replaceChildren(h('span',{class:'qxt-rail-kicker'},'In view'),h('div',{class:'qxt-current-market'},avatar(asset),h('b',{},asset.symbol||'Reading token…'),h('span',{},CHAIN_NAME[asset.chainId]||asset.chainId)),h('code',{title:asset.token||asset.controller},asset.token||asset.controller));
 $('qxt-rail-note').textContent=communityFollowing.persistent()?'Watchlist syncs with your wallet. Recent markets stay in this browser.':workspaceMemory.snapshot().persistent?'Sign in to sync your watchlist. Recent markets stay in this browser.':'Kept in this tab. Browser storage is unavailable.';
 const launchMode=['new','opening','trending'].includes(state.feed);$('qxt-launch-view').hidden=!launchMode;if(launchMode)$('qxt-launch-sort').value=state.feed;
}
function memoryRow(row,i) {
 const selected=workspaceAsset(selectedContext()),active=selected?.key===row.key;
 const open=()=>row.kind==='launch'?select(row.chainId,row.controller):selectExternal(row.chainId,row.token);
 const label=CHAIN_NAME[row.chainId]||row.chainId,address=row.token||row.controller;
 const value=row.priceUsd!==null?'$'+price(row.priceUsd):row.priceQuote!==null?price(row.priceQuote)+' '+row.quoteSymbol:'Refreshing price…';
 return h('li',{class:'qxt-memory-row'+(active?' sel':'')+(i===state.cursor?' cur':''),'data-key':row.key},h('button',{type:'button',class:'qxt-row',ariaLabel:'Open '+(row.symbol||row.name||address)+' on '+label+' '+address,onclick:open},
  avatar({...row,token:address}),h('span',{class:'qxt-r1'},h('b',{},row.symbol||short(address)),h('span',{class:'qxt-rail-chain'},label),rowMark(row.chainId,row.token,row.name,row.symbol),active?h('span',{class:'qxt-current-tag'},'Current'):null),
  h('span',{class:'qxt-r2'},h('span',{},value),row.change24!==null?h('span',{class:row.change24>0?'up':row.change24<0?'down':''},pct(row.change24)):null),
  h('span',{class:'qxt-r3 qxt-rail-contract'},h('code',{title:address},short(address)),h('span',{},row.kind==='launch'?'QHooks launch':'Outside token')),h('span',{class:'qxt-memory-time'},(row.origin==='listed'?'Listed launch':row.openedAt?'Viewed '+age(row.openedAt/1000)+' ago':'Watched market')+(freshnessState(row).label?' · '+freshnessState(row).label:''))));
}
function workspaceRows(){return workspaceSearchRows({query:$('qxt-search').value.trim(),chain:state.chain,launches:state.markets,external:xRows(),saved:state.feed==='watch'&&communityFollowing.persistent()?syncedWatchRows():workspaceMemory.rows({mode:state.feed})});}
function keyboardRows(){
 if(state.feed==='wallets')return [];
 const xs=xRows().map(x=>({...x,kind:'external',token:x.address}));
 if(state.feed==='recent'||state.feed==='watch')return workspaceRows().rows;
 return [...feedRows(),...xs];
}
function searchNotice(){
 const active=state.xq===$('qxt-search').value.trim()&&state.xchain===state.chain;
 if(!active||state.xstatus==='loading')return h('li',{class:'qxt-empty',role:'status'},'Searching tokens…');
 if(state.xstatus==='error')return h('li',{class:'qxt-workspace-empty',role:'status'},h('b',{},'Token search unavailable'),h('p',{},state.xerror||'Search could not finish.'),h('button',{type:'button',class:'qxt-context-action',onclick:()=>workspaceSearch.retry()},'Retry search'));
 return h('li',{class:'qxt-empty'},'No matching tokens on the selected chain. Try the contract address.');
}
function renderFeed() {
 document.dispatchEvent(new Event('qxt:library'));
 renderWorkspaceRail();
 if(state.feed==='wallets')return renderWallets();
 const list=$('qxt-list'),xs=xRows(),q=$('qxt-search').value.trim();
 if(state.feed==='recent'||state.feed==='watch'){
  const model=workspaceRows(),rows=model.saved,items=[];
  if(q.length>=2){
   if(model.matches.length)items.push(h('li',{class:'qxt-sect'},'Search results'),...model.matches.map((row,i)=>row.origin==='search'?xItem(row,i):memoryRow(row,i)));
   if(state.xstatus==='loading'||state.xstatus==='error'||!model.matches.length&&!rows.length)items.push(searchNotice());
  }
  if(rows.length)items.push(h('li',{class:'qxt-sect'},state.feed==='watch'?'Your watchlist':'Recently viewed'),...rows.map((row,i)=>memoryRow(row,model.matches.length+i)));
  if(!items.length)items.push(h('li',{class:'qxt-workspace-empty'},h('b',{},state.feed==='watch'?'Keep a market close':'Your workspace starts with a token'),h('p',{},state.feed==='watch'?'Use Watch beside any token to keep its chain and contract here.':'Open a token from the Tokens feed or search by name, symbol or contract.'),h('button',{type:'button',class:'qxt-context-action',onclick:()=>document.dispatchEvent(new CustomEvent('qxt:discover'))},'Browse tokens')));
  list.replaceChildren(...items);return;
 }
 const rows=feedRows(),railUnit=readChartUnit(),xPart=xs.length?[h('li',{class:'qxt-sect'},'Outside tokens'),...xs.map((x,i)=>xItem(x,rows.length+i))]:q.length>=2?[searchNotice()]:[];
 if(!rows.length){list.replaceChildren(...foundingPin(),h('li',{class:'qxt-workspace-empty'},h('b',{},'No matching QHooks launches'),h('p',{},'Outside tokens remain available in Tokens, Recent and Watchlist.'),h('button',{type:'button',class:'qxt-context-action',onclick:()=>document.dispatchEvent(new CustomEvent('qxt:discover'))},'Browse tokens')),...xPart);return;}
 list.replaceChildren(...foundingPin(),...rows.map((m,i)=>{
  const s=m.summary,plan=quickBuyPlan({chainId:m.chainId,token:m.token,kind:'launch'},quickForChain(m.chainId)),sel=state.sel&&keyOf(state.sel)===keyOf(m);
  // Card amounts: dollars, quote amount on hover; an unknown value is a dash.
  const amt=(usd,q)=>Number.isFinite(usd)&&usd>0?h('span',{title:Number(q)>0?money(q,m.quoteSymbol):undefined},'$'+compact(usd)):Number(q)>0?money(q,m.quoteSymbol):Number.isFinite(usd)&&usd===0&&s?.lastTradeAt?'$0':'—';
  return h('li',{class:'qxt-has-qb '+(sel?'sel ':'')+(i===state.cursor?'cur':''),'data-key':keyOf(m)},h('button',{type:'button',class:'qxt-row',onclick:()=>select(m.chainId,m.controller)},avatar(m),
   h('span',{class:'qxt-r1'},h('b',{},m.symbol),h('span',{class:'qxt-rail-chain'},CHAIN_NAME[m.chainId]||m.chainId),h('span',{class:'qxt-age'},age(m.launchedAt))),
   s?h('span',{class:'qxt-r2'},railUnit==='price'?h('span',{},h('i',{},'P '),Number(s.priceUsd)>0?'$'+price(s.priceUsd):Number(s.price)>0?price(s.price)+' '+(m.quoteSymbol||''):'—'):h('span',{},h('i',{},'MC '),amt(s.mcapUsd,s.mcap)),h('span',{},h('i',{},'V '),amt(s.volume24Usd,s.volume24)),h('span',{class:s.change24>0?'up':s.change24<0?'down':''},pct(s.change24))):h('span',{class:'qxt-r2 qxt-quiet'},'MC — · V —'),
   h('span',{class:'qxt-r3 qxt-rail-contract'},h('code',{title:m.token||m.controller},short(m.token||m.controller)),...badges(m))),h('button',{type:'button',class:'qxt-qb',title:'Buy '+m.symbol+' with '+plan.value+' '+plan.unit,onclick:()=>quickBuy(m)},plan.value+' '+plan.unit));
 }),...xPart);
}
let feedRevision=0;
loadFounding(); setInterval(loadFounding, 300000);
async function loadFeed() {
  const chain=state.chain,revision=++feedRevision;
  try {
    const r = await publicReadFetch('/api/terminal/feed?chain=' + chain, { cache: 'no-store' });
    const [j, trust] = await Promise.all([r.ok ? r.json() : null, trustList()]);
    if(revision!==feedRevision||chain!==state.chain)return;state.trust=trust;
    if (j) {
      state.markets = j.markets || [];
      for (const market of state.markets) {
        const asset = {kind: 'launch', chainId: market.chainId, token: market.token, controller: market.controller,
          symbol: market.symbol, name: market.name};
        if (!communityFollowing.persistent() && state.watch.has(keyOf(market)) && !workspaceMemory.has(asset)) {
          workspaceMemory.watch(asset, true, memoryStorage?.getItem('qh-wl-owner') || null);
        }
      }
      renderFeed();
      for (const fn of marketListeners) {
        try { fn(state.markets); } catch {}
      }
    }
  } catch {}
}

// ---- Chart ----
// ux-tradingview (2026-11-18): TradingView Advanced Charts, loaded on demand, covers the native chart below once it has
// drawn. It gets the same bars, MC multiplier and formatter as the native chart, so header and chart agree. Our own index
// only (QHooks launches); outside tokens keep the native chart. Any failure falls back to the native chart for this visit.
let tvLayer=null,tvLoad=null,tvView=null,tvFallback=(()=>{try{return new URLSearchParams(location.search).get('chart')==='native'?'opt_out':null;}catch{return null;}})();
function tvChart(view){
  tvView=view;if(tvFallback)return;
  if(tvLayer){tvLayer.update(view);return;}
  tvLoad??=import('/qx-tv-chart.mjs').then(m=>(tvLayer=m.createTvLayer({host:$('qxt-chart'),
    onFallback:why=>{tvFallback=why;tvLayer=null;$('qxt-chart').dataset.tv='fallback';$('qxt-chart').dataset.tvReason=why;},
    onReady:()=>{$('qxt-chart').dataset.tv='ready';},onMarkClick:t=>chartLayers?.openAt(t)}))).catch(()=>{tvFallback='module';$('qxt-chart').dataset.tv='fallback';return null;});
  tvLoad.then(layer=>{if(layer&&tvView&&!tvFallback)layer.update(tvView);});
}
function tvHide(){tvView=null;tvLayer?.hide();}
let chart, candles, volume,chartTools,entryLine,entryLabel,chartEntryPrice=null;
let chartOhlc,chartReadoutBars=new Map(),chartLatest=null,chartHoverTime=null,chartReadoutPrice=chartPrice,chartReadoutVolume=compact;
const providerChart=createProviderChartRenderer({nativeElement:$('qxt-chart')}),chartUnits=document.querySelector('[aria-label="Chart units"]');
function css(name) { return getComputedStyle(document.body).getPropertyValue(name).trim(); }
// Invalid scale coordinates are empty ticks, never a dollar-prefixed placeholder.
function chartAxisPrice(value,unit='USD') { return Number.isFinite(value)&&value>0?(unit==='USD'?'$':'')+chartPrice(value):''; }
function placeEntryLabel() {
  if(!entryLabel)return;
  const y=chartEntryPrice!=null?candles.priceToCoordinate(chartEntryPrice):null;
  const height=$('qxt-chart').clientHeight-chart.timeScale().height();
  entryLabel.hidden=!Number.isFinite(y)||y<10||y>height-10;
  if(!entryLabel.hidden)entryLabel.style.top=y+'px';
}
function renderChartReadout() {
  if(!chartOhlc)return;
  const bar=chartReadoutBars.get(chartHoverTime)||chartLatest;
  chartOhlc.hidden=!bar;if(!bar)return;
  const change=bar.open!==0?(bar.close/bar.open-1)*100:null;
  chartOhlc.replaceChildren(...['open','high','low','close'].map(key=>h('span',{class:'qxt-chart-ohlc-field'},h('span',{class:'qxt-chart-ohlc-label'},key[0].toUpperCase()+' '),chartReadoutPrice(bar[key]))),
    h('span',{class:'qxt-chart-ohlc-change '+(bar.close>=bar.open?'up':'down')},Number.isFinite(change)?(change>0?'+':'')+change.toFixed(2)+'%':'—'),
    h('span',{class:'qxt-chart-ohlc-volume'},'Vol '+chartReadoutVolume(bar.volume)));
  chartOhlc.style.right=(chart.priceScale('right').width()+8)+'px';
}
function resetChartReadout(){chartHoverTime=null;renderChartReadout();}
function ensureChart() {
  if (chart) return;
  const el = $('qxt-chart'), line = css('--qxt-grid'), up = css('--qxt-up'), down = css('--qxt-down');
  chart = createChart(el, { autoSize: true, layout: { background: { color: 'transparent' }, textColor: css('--qx-muted'), fontFamily: css('--qx-sans'), fontSize: 11 },
    grid: { vertLines: { color: line }, horzLines: { color: line } }, rightPriceScale: { borderColor: line, scaleMargins: { top: 0.12, bottom: 0.24 } },
    timeScale: { borderColor: line, timeVisible: true, secondsVisible: false, rightOffset: 6 }, crosshair: { mode: CrosshairMode.Normal },
    trackingMode: { exitMode: TrackingModeExitMode.OnTouchEnd } });
  candles = chart.addCandlestickSeries({ ...ownCandleOptions(up,down), priceFormat: { type: 'custom', formatter: chartAxisPrice, minMove: 1e-12 } });
  volume = chart.addHistogramSeries({ priceScaleId: 'vol', priceFormat: { type: 'volume' }, lastValueVisible: false, priceLineVisible: false });
  chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
  chart.timeScale().subscribeVisibleTimeRangeChange(scheduleLayerRead);
  chartOhlc=h('div',{class:'qxt-chart-ohlc',ariaLabel:'Candle values',hidden:true});entryLabel=h('span',{class:'qxt-entry-label',hidden:true});el.append(chartOhlc,entryLabel);
  chart.subscribeCrosshairMove(param=>{
    const point=param.point,scale=chart.timeScale();
    chartHoverTime=point&&point.x>=0&&point.x<scale.width()&&point.y>=0&&point.y<el.clientHeight-scale.height()&&param.seriesData?.has(candles)?param.time:null;
    renderChartReadout();placeEntryLabel();
  });
  chart.timeScale().subscribeSizeChange(()=>{renderChartReadout();placeEntryLabel();});
  el.addEventListener('mouseleave',resetChartReadout);
  el.addEventListener('touchend',resetChartReadout,{passive:true});
  el.addEventListener('touchcancel',resetChartReadout,{passive:true});
  el.addEventListener('pointerup',()=>requestAnimationFrame(()=>{chartLayers?.place();placeEntryLabel();}));
  chartTools=mountChartTools({h,chart,candles,volume,element:el,storage:memoryStorage});
}
// Day/night (2026-11-10): the chart reads its colours from the theme's CSS variables; re-read them when the theme flips,
// then re-render (volume bars and the provider embed take theme colours/params per render).
function applyChartTheme() {
  if (!chart) return;
  const line = css('--qxt-grid'), up = css('--qxt-up'), down = css('--qxt-down');
  chart.applyOptions({ layout: { textColor: css('--qx-muted') }, grid: { vertLines: { color: line }, horzLines: { color: line } }, rightPriceScale: { borderColor: line }, timeScale: { borderColor: line } });
  candles.applyOptions(ownCandleOptions(up,down));
}
new MutationObserver(() => { try { applyChartTheme(); if (state.data) renderChart(); } catch {} }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
// Presence-only, bounded cache reads; never refetch the full market in this burst.
const priceBurst=createPriceRefreshBurst({
 isActive:key=>!document.hidden&&!!state.data&&isQhooksPriceAsset(state.data.meta?.chainId,state.data.meta?.token)&&key===String(mseq),
 read:async({signal})=>{const r=await fetch('/api/prices/qhooks?cached=1',{cache:'no-store',signal});if(!r.ok)throw Error('price_cache_unavailable');return r.json();},
 apply:q=>{const d=state.data,p=mainPricePatch(q,{chainId:d?.meta?.chainId,token:d?.meta?.token,previousAt:d?.summary?.priceAt});if(!p)return false;
  const supply=Number(d.summary?.supply??d.meta?.supply);d.summary={...d.summary,...p,price:d.ext?p.priceUsd:p.priceQuote,...(supply>0?{mcapUsd:supply*p.priceUsd,mcap:supply*(d.ext?p.priceUsd:p.priceQuote)}:{})};d.priceAt=p.priceAt;d.pricesRefreshing=p.pricesRefreshing;
  if(d.token)Object.assign(d.token,p);ticket.setPriceUsd(p.priceUsd,selectionFlow.current()?.intent);renderHead();document.dispatchEvent(new CustomEvent('qxt:paint'));return !p.pricesRefreshing;
 }
});
function startPriceBurst(){const d=state.data;if(d?.summary&&isQhooksPriceAsset(d.meta?.chainId,d.meta?.token)&&(!priceState(d.summary.priceAt).usable||d.summary.pricesRefreshing))priceBurst.start(String(mseq));}
document.addEventListener('visibilitychange',()=>{if(document.hidden)priceBurst.stop();else startPriceBurst();});
let lastChartKey = '';
function marketDisplay() {
 const raw=state.data;if(!raw)return null;
 raw.candles=mergeSwapCandles(swapCandles(raw.trades?.filter(t=>t.via!=='eth')||[],raw.tf),raw.candles||[]);
 const summary=raw.summary&&assetPriceFields(raw.summary,{chainId:raw.meta?.chainId,token:raw.meta?.token,at:raw.priceAt??raw.observedAt??raw.token?.observedAt,now:Date.now()});
 const tick=liveTick&&liveTick.key===String(raw.meta?.chainId)+':'+String(raw.meta?.token||'').toLowerCase()?liveTick:null;
 const live=summary&&tick?patchSummary(summary,tick,{ext:!!raw.ext,stableQuote:!raw.ext&&stable(raw.meta?.quoteSymbol)}):summary;
 const current=live?{...raw,summary:live}:raw;
 const view=nativeMarketView(current);
 return {...(view?{...current,...view}:current),creatorTruth:currentCreatorTruth()};
}
function nativeEmpty(d,part) {
 if(d.ext)return d.tradeCoverage?.scope==='received_confirmed_swaps'?'No indexed trades received for this pool.':'No trades returned for this pool.';
 if(part!=='chart'&&d.status!=='ready')return d.note;
 if(part==='chart')return 'No trades yet';
 if(part==='holders')return 'No holder balances returned for this snapshot.';
 return d.hasTraded?'No trades in this window yet.':part==='chart'?'The chart starts with the first trade. Buys and sells will appear automatically.':'Waiting for the first trade. Buys and sells will appear automatically.';
}
// CHARTLIVE (2026-11-30): the forming candle follows the header price (same summary the header paints), in the chart's unit.
function foldChartTick(bars,d,unit){
 const s=d?.summary;if(!s||s.pricesRefreshing||!bars?.length)return {bars:bars||[],at:null};
 const price=d.ext||unit==='USD'?(s.priceUsd??(d.ext?s.price:null)):s.price;
 return foldLiveTick(bars,{price,at:s.priceAt,tf:d.tf});
}
// LIVE-PUSH: shared viewed-token stream, committed own-index events only.
let tokenPush=null,tokenPushKey=null,tokenPushLast=null,tokenPushTurn=0;
function stopTokenPush(){tokenPush?.close();tokenPush=null;tokenPushKey=null;tokenPushLast=null;}
function watchTokenPush(){
 const d=state.data;if(!d?.meta?.token)return;const key=d.meta.chainId+':'+d.meta.token;
 if(tokenPushKey===key){tokenPush?.refresh();return;}stopTokenPush();tokenPushKey=key;
 tokenPush=watchToken({chainId:String(d.meta.chainId),token:d.meta.token,wallet:()=>connectedAddress(),
  visible:()=>!!state.data&&tokenPushKey===String(state.data.meta?.chainId)+':'+state.data.meta?.token,
  onEvent:e=>{
   if(tokenPushKey!==key||!state.data)return;
   if(e.type==='balance'){dispatchEvent(new CustomEvent('qhooks:index-balance',{detail:e}));return;}
   const raw=state.data,pool=String(raw.token?.pools?.[0]?.address||raw.meta?.pools?.[0]?.id||'').toLowerCase();if(pool&&pool!==e.pool)return;
   tokenPushTurn++;
   const row={id:e.id,ts:e.time/1000,block:e.block,logIndex:e.logIndex,tx:e.tx,buy:e.side==='buy',token:e.amount,quote:null,price:e.priceNative,priceUsd:e.priceUsd,valueUsd:e.usd,trader:e.trader};
   const already=(raw.trades||[]).some(t=>t.id===e.id||(t.tx===e.tx&&t.logIndex===e.logIndex));
   if(!already)raw.trades=[row,...(raw.trades||[])].slice(0,200);
   // Native launch bars retain their quote unit; outside bars and TV server bars use USD.
   const price=raw.ext?e.priceUsd:e.priceNative;
   if(price>0)raw.candles=foldTrade(raw.candles||[],{...e,priceUsd:price,usd:already?0:e.usd},raw.tf);
   if(raw.ext)raw.serverCandles=foldTrade(raw.serverCandles||[],{...e,usd:already?0:e.usd},raw.tf);
   if(!tokenPushLast||order(e,tokenPushLast)>0){tokenPushLast=e;liveTick=null;raw.summary.pricesRefreshing=!(e.priceUsd>0);if(e.priceUsd>0){raw.summary.priceUsd=e.priceUsd;raw.summary.priceAt=e.observedAt;raw.summary.mcapUsd=raw.summary.supply>0?raw.summary.supply*e.priceUsd:raw.summary.mcapUsd;}raw.summary.price=raw.ext?(e.priceUsd??raw.summary.price):(e.priceNative??raw.summary.price);if(raw.token)raw.token.observedAt=e.observedAt;}
   liveStatus.ok();renderHead();if(state.pane!=='positions')renderPane();renderChart();document.dispatchEvent(new CustomEvent('qxt:paint'));
  }});
}
// Live tick: one cached read every 5 s, only while the tab is visible and the chart is on screen (no reads otherwise).
let liveTick=null,liveTickBusy=false,chartOnScreen=true,chartSeenObserver=null,liveShown=false;const liveStatus=createLiveStatus();
// The one status near the chart: nothing while live, "Refreshing" once live reads have failed for 15 s.
function paintLiveStatus(){if(liveStatus.refreshing===liveShown)return;liveShown=liveStatus.refreshing;if(state.data)renderHead();}
async function readLiveTick(){
 const d=state.data,chain=String(d?.meta?.chainId||''),token=String(d?.meta?.token||'').toLowerCase();
 if(tokenPush?.healthy()||liveTickBusy||document.hidden||!chartOnScreen||!d||!/^\d+$/.test(chain)||!/^0x[0-9a-f]{40}$/.test(token))return;
 const mine=mseq,key=chain+':'+token;liveTickBusy=true;
 try{
  const r=await fetch(`/api/terminal/live-tick/${chain}/${token}`);if(!r.ok){liveStatus.fail();return;}const t=await r.json();
  if(mine!==mseq||String(state.data?.meta?.token||'').toLowerCase()!==token)return;
  if(!(t?.priceUsd>0)||!Number.isSafeInteger(t.priceAt)){liveStatus.fail();return;}
  liveStatus.ok();if(liveTick?.key===key&&liveTick.at>=t.priceAt)return;
  liveTick={key,priceUsd:t.priceUsd,priceNative:t.priceNative??null,at:t.priceAt};paintMarket();
 }catch{if(mine===mseq)liveStatus.fail();}finally{liveTickBusy=false;paintLiveStatus();}
}
setInterval(()=>{void readLiveTick();},LIVE_TICK_MS);
function watchChartOnScreen(){
 if(chartSeenObserver||typeof IntersectionObserver!=='function'||!$('qxt-chart'))return;
 chartSeenObserver=new IntersectionObserver(entries=>{const seen=entries.some(e=>e.isIntersecting);if(seen&&!chartOnScreen){chartOnScreen=true;void readLiveTick();}else chartOnScreen=seen;});
 chartSeenObserver.observe($('qxt-chart'));
}
function renderChart() {
  watchChartOnScreen();
  // walletpos: a trade by the connected wallet in this token's tape (any venue) re-reads the position now, and the header
  // balance with it (qx-a/balance.mjs listens for qhooks:wallet-moved). No timer: only when the tape shows a new trade.
  if(marketPosition?.noticeTrades(state.data?.trades))dispatchEvent(new CustomEvent('qhooks:wallet-moved'));
  const d = marketDisplay(); if (!d) return;
  const ownChart=ownChartView(d);
  for(const b of $('qxt-tf').querySelectorAll('button')){b.disabled=!!d.ext&&Number(b.dataset.tf)<60;if(b.disabled)b.title='Outside-token candles start at one minute';}
  const embedSelection=d.ext?{chainId:d.meta.chainId,token:d.meta.token,pool:d.token?.pools?.[0]?.address,quote:d.token?.pools?.[0]?.quoteAddress,asset:d.meta.symbol,tf:d.tf}:null;
  // Keep retained candles with their Refreshing/last-bar notice; use a provider only when no bars are available.
  // Our candles first: no provider embed while the history read is still running (2026-11-10, chart switch).
  // QHooks launches whose index is catching up: the live provider chart until it is within 300 blocks again.
  const ownLive=!d.ext&&d.providerLive?ownProviderSelection(d):null;
  if(ownLive&&providerChart.render(directProviderChart(ownLive,Date.now(),'refreshing'),ownLive)){tvHide();chartUnits.hidden=true;const status=$('qxt-candles-freshness');if(status)status.hidden=true;return;}
  if(!d.candles?.length&&d.marketCoverage?.candles!=='loading'&&providerChart.render(d.chartSurface||directProviderChart(embedSelection),embedSelection)){tvHide();chartUnits.hidden=true;const status=$('qxt-candles-freshness');if(status)status.hidden=true;return;}
  providerChart.clear();chartUnits.hidden=false;
  // CHARTLIVE: the forming candle follows the live header price, so the chart's own notice reads the folded bars too.
  const folded=foldChartTick(ownChart.bars,d,ownChart.unit),live=folded.at?{...d,candles:folded.bars,historyFreshness:{...d.historyFreshness,candles:{...d.historyFreshness?.candles,observedAt:folded.at,lastEventAt:folded.at,stale:false}}}:{...d,candles:ownChart.bars};
  renderHistoryStatus('candles',live);
  ensureChart();
  const history=renderChartHistory({element:$('qxt-chart'),message:$('qxt-chart-empty'),data:live,formatPrice:value=>(ownChart.unit&&ownChart.unit!=='USD'?'':'$')+chartPrice(value)+(ownChart.unit&&ownChart.unit!=='USD'?' '+ownChart.unit:'')});
  // ux-pricemc: MC = each bar × the supply behind the header's MC (no extra reads); MC is disabled when supply is unknown.
  const capK=capSupply(state.data?.summary),unit=effectiveUnit(state.unit,state.data?.summary),bars=shapeCandles(history.bars);
  paintUnitControl(chartUnits,{unit,supplyKnown:!!capK});$('qxt-chart').dataset.unit=unit;
  const k = unit === 'mcap' ? capK : 1, up = css('--qxt-up-a'), down = css('--qxt-down-a');
  $('qxt-chart-empty').hidden = bars.length > 0;
  if(!history.stale)$('qxt-chart-empty').textContent=d.marketCoverage?.candles==='loading'?'Refreshing':'No trades yet';
  candles.setData(capBars(bars,k).map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close })));
  const priceUnit=ownChart.unit||(d.ext||stable(d.meta.quoteSymbol)?'USD':d.meta.quoteSymbol||'');
  candles.applyOptions({priceFormat:{type:'custom',formatter:unit==='mcap'?value=>capLabel(value,priceUnit):value=>chartAxisPrice(value,priceUnit),minMove:unit==='mcap'?capMinMove((bars.at(-1)?.close||0)*k):1e-12}});
  $('qxt-chart').title=d.nativeQuote?.usd?ownChart.unit+' chart uses '+d.nativeQuote.symbol+'/USD observed '+new Date(d.nativeQuote.observedAt).toISOString()+'. Volume is in '+d.nativeQuote.symbol+'.':'';
  volume.setData(bars.map(c => ({ time: c.time, value: c.volume, color: c.close >= c.open ? up : down })));
  const key = keyOf(state.sel) + d.tf + unit;
  const readoutUnit=ownChart.unit||(d.ext||stable(d.meta.quoteSymbol)?'USD':d.meta.quoteSymbol||''),volumeUnit=d.ext?'USD':d.nativeQuote?.symbol||d.meta.quoteSymbol||'';
  chartReadoutPrice=unit==='mcap'?value=>capLabel(value,readoutUnit):value=>(readoutUnit==='USD'?'$':'')+chartPrice(value)+(readoutUnit&&readoutUnit!=='USD'?' '+readoutUnit:'');
  chartReadoutVolume=value=>compact(value)+(volumeUnit?' '+volumeUnit:'');
  chartReadoutBars=new Map(bars.map(c=>[c.time,{...c,open:c.open*k,high:c.high*k,low:c.low*k,close:c.close*k}]));
  chartLatest=chartReadoutBars.get(bars.at(-1)?.time)||null;
  if(key!==lastChartKey){chartHoverTime=null;chart.clearCrosshairPosition();}
  renderChartReadout();
  chartTools.update({key:d.meta.chainId+':'+d.meta.token+':'+unit,label:(d.meta.symbol||'Token')+' · '+(d.meta.chainId==='solana'?'Solana':CHAIN_NAME[d.meta.chainId]||d.meta.chainId)+' · '+(TFS.find(([tf])=>tf===d.tf)?.[1]||d.tf+'s')+' · '+(unit==='mcap'?'MC':'Price')+(ownChart.unit?' '+ownChart.unit:''),data:bars.map(c=>({...c,open:c.open*k,high:c.high*k,low:c.low*k,close:c.close*k,volumeKind:'quote',quoteVolume:c.volume}))});
  const personal=positionChart(myPosition,bars,d.tf,k);
  const overlay=chartLayers.render({selection:selectedContext(),data:d,position:myPosition,chart,series:candles,bars,tf:d.tf,k,tracked:state.tracked});
  // Receipt-backed personal trades stay on the candles; other activity keeps its existing axis controls.
  candles.setMarkers(overlay.youEnabled ? personal.markers.map(marker=>({...marker,text:$('qxt-chart').clientWidth<600?'You':marker.text==='Buy'?'You buy':'You sell'})).sort((a,b)=>a.time-b.time) : []);
  if(entryLine){candles.removePriceLine(entryLine);entryLine=null;}
  chartEntryPrice=null;entryLabel.hidden=true;
  if(overlay.youEnabled&&personal.entry!=null&&(d.ext||ownChart.unit==='USD'||stable(d.meta.quoteSymbol))){
    entryLine=candles.createPriceLine({price:personal.entry,color:'#38b87c',lineWidth:1,lineStyle:2,axisLabelVisible:false,title:''});
    chartEntryPrice=personal.entry;entryLabel.textContent=entryPnlText(myPosition,selectedContext()?.priceUsd,v=>'$'+chartPrice(v))||'Avg entry $'+chartPrice(myPosition.averageEntryUsd);
    placeEntryLabel();requestAnimationFrame(placeEntryLabel);
  }
  // Launches: our index. Outside tokens: only bars our own server routes served (d.serverCandles); otherwise native.
  const tvBars=!d.ext?bars:Array.isArray(d.serverCandles)&&d.serverCandles.length?foldChartTick(shapeCandles(d.serverCandles),d,'USD').bars:null;
  if(tvBars)tvChart({sel:d.ext?{chainId:d.meta.chainId,token:d.meta.token,outside:true}:{chainId:d.meta.chainId,controller:d.meta.controller||state.sel?.controller},live:false,unit,tf:d.tf,bars:tvBars,k:capK||null,label:d.meta.symbol||'Token',priceUnit,
    format:(value,u)=>u==='mcap'?capLabel(value,priceUnit):chartAxisPrice(value,priceUnit),
    overlay:{entry:chartEntryPrice,entryText:chartEntryPrice!=null?entryLabel.textContent:'',layers:overlay.tv}});
  else tvHide();
  // Semantic render receipt used by the offline browser acceptance runner.
  $('qxt-chart').dataset.candleCount=String(bars.length);
  $('qxt-chart').dataset.buyMarkers=String(personal.markers.filter(m=>m.text==='Buy').length);
  $('qxt-chart').dataset.averageEntry=entryLine?'dashed':'';
  chart.applyOptions({ timeScale: { secondsVisible: d.tf < 60 } });
  // Young markets get legible bodies and doji strokes; busy charts retain the latest 90 bars.
  if(key!==lastChartKey){lastChartKey=key;chart.timeScale().setVisibleLogicalRange(ownChartRange(bars.length));}
  scheduleLayerRead();
}

function scheduleLayerRead(){
  clearTimeout(layerReadTimer);layerReadTimer=setTimeout(()=>{
    chartLayers?.place();placeEntryLabel();const selection=selectedContext(),d=marketDisplay();if(!selection?.token||!d?.candles?.length)return;
    // TradingView draws every loaded bar and the viewer pans freely, so read layers for the whole loaded span (as the main app does);
    // the native chart's visible range (latest 90 bars) would drop older calls and rule windows on wide timeframes.
    const tvBars=tvView&&!tvFallback?tvView.bars:null,range=tvBars?.length?{from:tvBars[0].time,to:tvBars.at(-1).time}:chart?.timeScale().getVisibleRange(),first=range?.from??d.candles[0].time,last=range?.to??d.candles.at(-1).time;
    if(typeof first!=='number'||typeof last!=='number')return;
    const to=Math.ceil((last+d.tf)*1000),from=Math.max(0,Math.floor(first*1000),to-366*86400000);
    void chartLayers.refresh({selection,from,to,tracked:state.tracked});
  },150);
}

// ---- Header ----
/// Verified creator or copy warning next to the launch's name (qx-trust.mjs).
function headTrust() {
  let el = $('qxt-trust');
  if (!el) { el = h('span', { id: 'qxt-trust', class: 'qxt-trust' }); $('qxt-name').after(el); }
  const sel = state.sel; if (!sel || sel.ext) { el.replaceChildren(); return; }
  const k = keyOf(sel); el.dataset.key = k;
  trustOf(sel.chainId, sel.controller).then(t => { if (el.dataset.key === k) el.replaceChildren(...[t?.copyOf ? copyLabel(t.copyOf) : null, t?.verified ? badge(t.verified) : null].filter(Boolean)); });
}
/// Official badge or impostor mark next to the name, and the impostor banner under the header and above the trade ticket (qx-official.mjs).
function syncOfficial(m) {
  mountRecapturePanel($('qxt-stats'),m&&!state.sel?.ext?m:null);
  mountArbGapPanel($('qxt-stats'),m);
  mountRelaunchBadge($('qxt-stats'),m);
  mountTerminalCollect($('qxt-stats'),m); // LAUNCHLIST: quick-launch Pool fees for the creator or payout wallet
  let mark = $('qxt-official'); if (!mark) { mark = h('span', { id: 'qxt-official', class: 'qxt-trust' }); $('qxt-name').after(mark); }
  const o = m && officialFor(m.chainId, m.token), f = m && !o ? impostorOf(m.chainId, m.token, m.name, m.symbol) : null;
  mark.replaceChildren(...[o ? officialBadge(o) : f ? notOfficialBadge(f) : null].filter(Boolean));
  const k = f ? m.chainId + ':' + String(m.token).toLowerCase() : '';
  for (const [id, anchor] of [['qxt-impostor-head', 'qxt-market-identity'], ['qxt-impostor', 'qxt-ticket']]) {
    let ban = $(id); if (ban && ban.dataset.key === k) continue; ban?.remove(); if (!f || !$(anchor)) continue;
    ban = impostorBanner(f); ban.id = id; ban.dataset.key = k; $(anchor).before(ban);
  }  // Official QHOOKS: live buybacks & burns under the stats, with a Run buyback button when one is allowed.
  const bk = o ? m.chainId + ':' + String(m.token).toLowerCase() : '';
  let bb = $('qxt-buybacks');
  if (bb && bb.dataset.key !== bk) { bb._unmount?.(); bb.remove(); bb = null; }
  if (o && !bb && $('qxt-stats')) { bb = h('section', { id: 'qxt-buybacks', 'aria-label': 'Buybacks and burns' }); bb.dataset.key = bk; $('qxt-stats').after(bb);
    import("/qx-buybacks.safe9-081ac556a2.session-cb12776bf21b.walletpoll-3A06F061.walletloop-b2a2dcadd5c9.ink-7af516aa-e4dc7a68e75a.locks2-ed83712443.mjs").then(x => { if (bb.isConnected) bb._unmount = x.mountBuybacks(bb, { compact: true, runButton: true }); }).catch(() => {}); }
    // Every QHooks launch: warn about third-party look-alike pools (shown only when some exist).
    const pk = m && /^\d+$/.test(String(m.chainId)) && /^0x[0-9a-fA-F]{40}$/.test(String(m.token || '')) ? m.chainId + ':' + String(m.token).toLowerCase() : '';
    let pw = $('qxt-pool-warning'); if (pw && pw.dataset.key !== pk) { pw.remove(); pw = null; }
    if (pk && !pw && $('qxt-market-identity')) { pw = h('div', { id: 'qxt-pool-warning', hidden: true }); pw.dataset.key = pk; $('qxt-market-identity').after(pw); import('/qx-official-pools.mjs').then(x => { if (pw.isConnected) x.mountPoolWarning(pw, { chainId: String(m.chainId), token: String(m.token).toLowerCase(), tradeHref: null }); }).catch(() => {}); }
    // Simple launches: "Started at $X · Bonded at $Y" under the identity line.
    const ck = m && m.kind === 'simple' ? m.chainId + ':' + String(m.token).toLowerCase() : '';
    let lc = $('qxt-launch-caps'); if (lc && lc.dataset.key !== ck) { lc.remove(); lc = null; }
    if (ck && !lc && $('qxt-market-identity')) { lc = h('p', { id: 'qxt-launch-caps', class: 'qxt-launch-caps', hidden: true }); lc.dataset.key = ck; $('qxt-market-identity').after(lc); import('/qx-launch-caps.multi-aed593b148.collectany-3185E240.round2-c5c98344f21c.admit-4cca3b8e-1c71d2b7.ink-7af516aa-3df46598fe9d.locks2-46c3d7250f.mjs').then(x => { if (lc.isConnected) x.mountLaunchCaps(lc, { chainId: String(m.chainId), token: String(m.token).toLowerCase() }); }).catch(() => {}); }
    // Burn ticker in the official token's header: "N QHOOKS burned · next buyback in m:ss".
    let bt = $('qxt-burn-ticker'); if (bt && bt.dataset.key !== bk) { bt._unmount?.(); bt.remove(); bt = null; }
    if (o && !bt && $('qxt-market-identity')) { bt = h('p', { id: 'qxt-burn-ticker' }); bt.dataset.key = bk; $('qxt-market-identity').after(bt); import('/qx-burn-ticker.mjs').then(x => { if (bt.isConnected) bt._unmount = x.mountBurnTicker(bt, { href: null }); }).catch(() => {}); }
}
// Tab title (2026-11-10, holder report "the Tab price is not showing correctly"): people read tab prices as USD. USD with
// 4 significant digits written out (no subscript); the quote-token price only when it can't become USD (a non-native
// quote); otherwise just the symbol until a USD price lands, so a stale native-quote price never flashes in the tab.
export function plainPrice(p) {
  if (!(p > 0) || !Number.isFinite(p)) return '';
  if (p >= 1) return Number(p.toPrecision(6)).toLocaleString('en-US', {maximumFractionDigits: p >= 1000 ? 2 : 4});
  return p.toFixed(Math.min(20, 3 - Math.floor(Math.log10(p)))).replace(/(\.\d*?[1-9])0+$/, '$1');
}
export function tabTitle(symbol, {priceUsd = null, priceQuote = null, quoteSymbol = ''} = {}) {
  const sym = symbol || 'Token', native = /^W?(ETH|BNB|HYPE)$/i.test(quoteSymbol || '');
  const shown = priceUsd > 0 ? '$' + plainPrice(priceUsd) : !native && priceQuote > 0 ? plainPrice(priceQuote) + (quoteSymbol ? ' ' + quoteSymbol : '') : '';
  return sym + (shown ? ' ' + shown : '') + ' | QHooks Terminal';
}
let renderedPriceAge=null;
function paintDiscoveryBadges(m){if(!m?.token)return;if(!document.querySelector('link[href="/qx-discovery-badges.css"]'))document.head.append(h('link',{rel:'stylesheet',href:'/qx-discovery-badges.css'}));let target=$('qxt-discovery-badges');if(!target){target=h('div',{id:'qxt-discovery-badges'});$('qxt-market-identity').after(target);}const next=discoveryBadges({chainId:m.chainId,token:{address:m.token},pool:m.poolId||derefPoolId(m)},{h});if(target.dataset.html!==next.outerHTML){target.dataset.html=next.outerHTML;target.replaceChildren(next);}}
function derefPoolId(m){return m.key?.id||state.data?.poolId||state.data?.token?.poolId||null;}
document.addEventListener('qxt:discovery-evidence',()=>{if(state.data)paintDiscoveryBadges(marketDisplay().meta);});
function renderHead() {
  const d = marketDisplay(), m = d.meta, s = d.summary || {};
  tokenAlerts.update(selectedContext());
  priceAlerts.update({selection: selectedContext(), price: s.price,
    at: Number.isFinite(d.token?.observedAt) ? d.token.observedAt : d.synced?.at || null});
  const creatorKey=JSON.stringify([d.creatorTruth.state,d.creatorTruth.address,d.creatorTruth.reason,d.creatorTruth.reportId,d.creatorTruth.sale?.title]);
  if(creatorKey!==creatorPresentationKey){creatorPresentationKey=creatorKey;reprojectCreatorRisk();selectedProof?.repaint();}
  paintDiscoveryBadges(m);
  renderedPriceAge=[s.priceAt,!!s.pricesRefreshing,s.priceUsd,s.price,Math.floor(Date.now()/15000)].join('|');
  $('qxt-symbol').textContent = m.symbol; $('qxt-symbol').title=m.symbol; $('qxt-name').textContent = m.name; $('qxt-name').title=m.name;
  let fundLabel=$('qxt-fund-label');if(!fundLabel){fundLabel=h('span',{id:'qxt-fund-label',class:'qxt-trust'});$('qxt-name').after(fundLabel);}const fund=fundFor(m.chainId,m.token);fundLabel.hidden=!fund;fundLabel.textContent=fund?'Index fund token':'';fundLabel.title=fund?'Goldstein Group · '+fund.name:'';
  syncOfficial(m);
  let solLaunch=$('qxt-sol-launch');if(!solLaunch){solLaunch=h('p',{id:'qxt-sol-launch',class:'qxt-launch-caps'});$('qxt-name').after(solLaunch);}const launchInfo=d.token?.qhooksLaunch;solLaunch.hidden=!launchInfo;solLaunch.textContent=launchInfo?'QHooks launch · '+(launchInfo.graduated?'Graduated · LP locked':(launchInfo.progressBps/100).toFixed(1)+'% to graduation · 85 SOL'):'';
  paintTeamBuy(solLaunch,m.chainId,m.token);
  paintRound(solLaunch,m.chainId,m.token);
  document.title = tabTitle(m.symbol, {priceUsd: s.priceUsd ?? (d.ext ? s.price : null), priceQuote: s.price, quoteSymbol: d.ext ? 'USD' : m.quoteSymbol});
  const ci = $('qxt-chain-icon'); ci.src = '/chain-symbol-icons/' + ICON[m.chainId] + '.svg'; ci.alt = CHAIN_NAME[m.chainId]; ci.hidden = false;
  const av = $('qxt-av'); if (av) { av.hidden = false; av.style.setProperty('--h', hue(m.token || state.sel?.controller)); av.firstChild.textContent = (m.symbol || '?').replace(/^\$/, '').slice(0, 1).toUpperCase(); av.querySelector('.qxt-av-logo')?.remove(); const lg = avLogo(m.chainId ?? state.sel?.chainId, m.token, {...d.token,...m}); if (lg) av.firstChild.after(lg); }
  const copy = $('qxt-copy'); copy.hidden = false; copy.textContent = short(m.token); copy.title = 'Copy ' + m.token;
  $('qxt-share').hidden = false; $('qxt-share').textContent = 'Share';
  const star=$('qxt-star');star.hidden=false;const watching=watchingAsset(selectedContext());star.textContent=watching?'Watching':'Watch';star.setAttribute('aria-pressed',String(watching));star.setAttribute('aria-label',(watching?'Remove from':'Add to')+' watchlist: '+m.symbol+' on '+(CHAIN_NAME[m.chainId]||m.chainId));
  const q = m.quoteSymbol, cell = (k, v, cls, note) => [h('div', {}, h('dt', note ? {title:note,'aria-label':k+'. '+note} : {}, k), h('dd', { class: cls || '' }, v))];
  if (d.ext) {
    headTrust();
    // curves: a launchpad token's numbers come from its curve (d.curveStats once the curve's trades are read), with the
    // bonding-progress cell after the price; "In the curve" is what the curve holds, not a pool's liquidity.
    const cv=d.token?.curve||null,cs=cv&&d.curveStats?{...s,...Object.fromEntries(Object.entries(d.curveStats).filter(([,v])=>v!=null))}:s;
    $('qxt-stats').replaceChildren(
      ...cell('Price', cs.price!=null?'$'+price(cs.price):'—'), ...cell('24h', pct(cs.change24), cs.change24 > 0 ? 'up' : cs.change24 < 0 ? 'down' : ''),
      ...curveStatCells(h,cv),
      ...cell('MCap', money(cs.mcap, 'USD')), ...cell(cv?.phase==='curve'?'In the curve':cs.liquidityKind==='in_range_depth'?'Active depth':'Liquidity', cs.poolFeeWarning ? cs.poolFeeWarning : money(cs.liquidity, 'USD'),cs.poolFeeWarning?'down':'',cv?.phase!=='curve'&&cs.liquidityKind==='in_range_depth'?'Estimated depth at the current pool price.':null), ...cell('Vol 24h', money(cs.volume24, 'USD')),
      ...cell('Buys / sells · 24h', Number.isFinite(cs.buys24)&&Number.isFinite(cs.sells24)?cs.buys24+' / '+cs.sells24:'—'));
    $('qxt-sync').textContent = liveStatus.refreshing?liveStatus.label:cv ? curveSyncLine(cv) : 'Chart pool '+short(d.token?.pools?.[0]?.address)+' · execution via '+(m.chainId==='solana'?'Jupiter':hasDirectRoute(m.chainId)?'the pool · QHooks router':'0x');
    return;
  }
  headTrust();
  $('qxt-stats').dataset.source='index';
  $('qxt-stats').replaceChildren(
    ...cell('Price', stable(q)&&s.price!=null?'$'+price(s.price):s.priceUsd!=null?'$'+price(s.priceUsd)+' · '+price(s.price)+' '+q:s.price!=null?price(s.price)+' '+q:'—'), ...cell('24h', pct(s.change24), s.change24 > 0 ? 'up' : s.change24 < 0 ? 'down' : ''),
    ...cell('MCap', usdFirst(s.mcapUsd, s.mcap, q)), ...cell('Vol 24h', usdFirst(s.volume24Usd, s.volume24, q)), ...cell('Buys / sells · 24h', Number.isFinite(s.buys24)&&Number.isFinite(s.sells24)?s.buys24+' / '+s.sells24:'—'),
    ...cell('Holder wallets', s.holders ?? '—'), ...cell('Top 10', pct(s.top10, false)), ...cell('Burned', s.supply!=null&&s.burned!=null&&s.supply+s.burned>0 ? pct(s.burned / (s.supply + s.burned), false) : '—'),
    ...cell('Team locked', s.supply!=null&&s.burned!=null&&s.locked!=null&&s.supply+s.burned>0 ? pct(s.locked / (s.supply + s.burned), false) : '—'));
  $('qxt-sync').textContent = liveStatus.label;
}

// ---- Bottom panes ----
function labelFor(addr) { return ownHolderLabel(state.data,addr)||tradeAddressLabel(addr,{meta:state.data?.meta,owner:state.me,tracked:state.tracked}); }

const link = (chainId, path, text) => h('a', { href: EXPLORER[chainId] + (chainId === 'solana' ? path.replace(/^\/address\//, '/account/') : path), target: '_blank', rel: 'noopener' }, text);
// ---- Tracked wallets ----
function saveTracked() { store('tracked', JSON.stringify(state.tracked)); loadActivity(true); renderPane(); if (state.feed === 'wallets') renderFeed(); if (state.data) renderChart(); window.dispatchEvent(new CustomEvent('qhooks:tracked-change', { detail: { tracked: { ...state.tracked } } })); }
// Wallets page / card sync (pro terminal W1): replace the tracked list (names) without echoing a change event back.
window.addEventListener('qhooks:tracked-set', e => { const t = e.detail?.tracked; if (!t || typeof t !== 'object') return; state.tracked = Object.fromEntries(Object.entries(t).filter(([a]) => /^0x[0-9a-f]{40}$/.test(a)).map(([a, l]) => [a, String(l || '').slice(0, 24) || 'Wallet ' + a.slice(2, 6)])); store('tracked', JSON.stringify(state.tracked)); loadActivity(true); renderPane(); if (state.feed === 'wallets') renderWallets(); if (state.data) renderChart(); });
const openWallet = (chainId, wallet) => window.dispatchEvent(new CustomEvent('qhooks:wallet-open', { detail: { chainId, wallet } }));
function track(addr, label) { state.tracked[addr] = (label || '').trim().slice(0, 24) || 'Wallet ' + addr.slice(2, 6); saveTracked(); toast('Tracking ' + state.tracked[addr] + '.'); }
function untrack(addr) { delete state.tracked[addr]; saveTracked(); }
/// An address cell: explorer link, its label, and a one-click Track for addresses nobody named yet.
function who(chainId, addr, extra = null, systemLabel = null) {
  if (!addr) return h('td', {}, '—');
  const label = systemLabel||labelFor(addr), tracked = !!state.tracked[addr], person = !label || tracked;
  return h('td', {}, link(chainId, '/address/' + addr, short(addr)),memberIdentity(String(chainId)==='solana'?'solana:'+addr:addr,{supplement:true,className:'qmi-inline'}), label ? (tracked ? h('button', { type: 'button', class: 'qxt-tag tracked qxt-tag-open', title: 'Open wallet card', onclick: () => openWallet(chainId, addr) }, label) : h('span', { class: 'qxt-tag' }, label)) : null, extra,
    person && !tracked && addr !== state.me ? h('button', { type: 'button', class: 'qxt-track', title: 'Track this wallet', onclick: () => track(addr) }, '+ Track') : null);
}
const tradeTape=createTradeTape();
const tapeControls=mountTapeControls({h,container:$('qxt-pane'),onChange:()=>renderPane(),onPause:()=>{if(tradeTape.status().paused)tradeTape.resume();else tradeTape.pause();renderPane();}});
paneReady=true;
const holderPanel=createExternalHolderPanel({h,who,link,short,pct});
const onchainEvm=createOnchainEvmFallback();
const tokenAlerts=mountTokenAlerts({h,after:$('qxt-ticket')});
let tokenAlertOwner=hub.snapshot().current?.owner||null;hub.subscribe(s=>{const owner=s.current?.owner||null;if(owner!==tokenAlertOwner){tokenAlertOwner=owner;tokenAlerts.invalidateAuth();}});onSolChange(()=>tokenAlerts.invalidateAuth());
const priceAlerts=mountPriceAlerts({h,after:$('qxt-ticket'),storage:memoryStorage,onError:e=>{$('qxt-sync').textContent=e.message;},onReached:(target,alert)=>toast((alert.state==='target'?'Target':'Stop')+' reached for '+(target.symbol||'this token')+'.', ['Review sell',async()=>{if(!state.sel?.ext||state.sel.chainId!==target.chainId||state.sel.ext!==target.token)await selectExternal(target.chainId,target.token);const owner=target.chainId==='solana'?solAddress():state.me;if(owner)await ticket.prefillSell({percent:100,owner,chainId:target.chainId,token:target.token});else $('qxt-sync').textContent='Connect the holding wallet to prepare a sell.';}])});

function renderHistoryStatus(kind,d){
 const id='qxt-'+kind+'-freshness';let node=$(id);
 if(!node){node=h('p',{id,class:'qxt-panel-freshness',role:'status'});if(kind==='candles')$('qxt-chart').prepend(node);else $('qxt-pane').before(node);}
 node.hidden=!d||(kind==='trades'&&(!d.ext||!['trades','traders'].includes(state.pane)));
 if(node.hidden)return;
 // Providers are credited at the bottom of the page; near the chart only say when it is behind.
 const details=d.historyFreshness?.[kind],status=kind==='trades'?tradeHistoryState(d,{rows:tradeTape.receivedRows()}):historyState(kind,details);
 // CHARTLIVE r3 (Randall: no time labels on the chart): no "Last trade Nm ago" here; the Trades tab rows carry trade times.
 if(kind==='candles'){const view=chartHistoryState(d);node.hidden=!view.stale;node.textContent=view.message;}else{const down=details?.available===false||details?.stale===true;node.hidden=!down;node.textContent=down?'Refreshing':'';}
 node.dataset.stale=String(status.stale);
}

function renderPane() {
  if(!paneReady)return; // a remembered wallet's subscribe callback can run before the pane controls below exist
  const pane = $('qxt-pane'), d = marketDisplay();pane.dataset.mode=state.pane;
  if (d) {
    tokenAlerts.update(selectedContext());
    priceAlerts.update({selection: selectedContext(), price: d.summary?.price,
      at: Number.isFinite(d.token?.observedAt) ? d.token.observedAt : d.synced?.at || null});
  }
  if(state.pane==='news'){$('qxt-trade-filters').hidden=true;tapeControls.element.hidden=true;return renderTokenNews(pane,d?.meta);}
  hideTokenNews();
  if (d) {
    const quoteSymbol = d.meta.quoteSymbol;
    const selection = d.meta.chainId+':'+d.meta.token+':'+(d.token?.pools?.[0]?.address||d.meta.controller||'');
    const rows = (d.trades||[]).map(t => ({...t,valueUsd:t.valueUsd??(d.ext||stable(quoteSymbol)&&t.pool!==2?t.quote:null)}));
    tradeTape.ingest(selection,rows,Date.now(),d.tradeCoverage);
  }
  renderHistoryStatus('trades',d);
  $('qxt-trade-filters').hidden = state.pane !== 'trades';tapeControls.element.hidden=state.pane!=='trades';
  if (state.pane === 'positions') return renderPositions();
  if (!d) { pane.replaceChildren(h('p', { class: 'qxt-empty' }, state.loading?'Loading this token’s trades…':state.loadError||'Choose a token to see its trades. Holder coverage is available for QHooks launches.')); return; }
  const m = d.meta, q = m.quoteSymbol;
  const traderTab=$('qxt-data-tabs').querySelector('[data-pane="traders"]');if(traderTab)traderTab.textContent=d.ext?'Recent traders':'Top traders';

  tapeControls.status(tradeTape.status());
  tapeControls.element.dataset.historyStale=String(tapeHistoryState(tradeTape.receivedRows()).collapsed);
  const creatorFilter=$('qxt-trade-filters').querySelector('[data-filter="creator"]');if(creatorFilter){creatorFilter.disabled=!m.owner;creatorFilter.title=m.owner?'Trades by the token creator':'Creator identity is not indexed for this token';}
  if(state.filter==='creator'&&!m.owner){state.filter='all';pressGroup($('qxt-trade-filters'),'filter','all');}
  if(d.ext&&state.pane==='holders'&&m.chainId==='solana'){holderPanel.show(pane,m.chainId,m.token,d);return;}
  if(d.ext&&state.pane==='holders'&&!d.holders.length&&d.holderSample){const token=m.token,selection={chainId:m.chainId,token,pool:d.token?.pools?.[0]?.address,quote:d.token?.pools?.[0]?.quoteAddress};
    const onMore=()=>onchainEvm.more({selection,getData:()=>state.data,isCurrent:()=>state.data?.meta?.token===token&&state.data?.token?.pools?.[0]?.address===selection.pool,onData:updated=>{state.data=updated;paintMarket();}}).then(ok=>{if(!ok)paintMarket();});
    pane.replaceChildren(...renderOnchainHolderSample({h,who,link,short,chainId:m.chainId,market:d,sample:d.holderSample,freshness:freshnessState(d.holderSample),onMore}));return;}
  if(d.ext&&state.pane==='traders'){const rows=recentTraders(tradeTape.receivedRows());pane.replaceChildren(h('p',{class:'qxt-data-scope'},'Recent traders · '+tradeTape.status().received+' received trades. Values cover this tape; balances, cost basis and all-time PnL are not inferred.'),h('table',{class:'qxt-table'},h('thead',{},h('tr',{},...['Wallet','Buys / sells','Bought, $','Sold, $','Last',''].map(x=>h('th',{},x)))),h('tbody',{},...rows.map(r=>h('tr',{},who(m.chainId,r.trader),h('td',{},r.buys+' / '+r.sells),h('td',{},r.unknownValues?'—':money(r.buyUsd,'USD')),h('td',{},r.unknownValues?'—':money(r.sellUsd,'USD')),h('td',{},age(r.last)),h('td',{},h('button',{type:'button',class:'qxt-track',onclick:()=>{state.pane='trades';for(const b of $('qxt-data-tabs').querySelectorAll('[data-pane]'))b.setAttribute('aria-selected',String(b.dataset.pane==='trades'));tapeControls.setWallet(r.trader);renderPane();}},'Filter tape')))))));return;}
  if (d.ext && state.pane === 'traders') {
    const explorer=EXPLORER[m.chainId],label=state.pane==='holders'?'Holder balances':'Top-trader rankings';
    pane.replaceChildren(h('div',{class:'qxt-workspace-empty'},h('b',{},label+' are not indexed here for this token.'),
      h('p',{},'Open its token page on the explorer to inspect on-chain activity.'),
      ...(explorer?[h('a',{class:'qxt-context-action',href:explorer+'/token/'+m.token,target:'_blank',rel:'noopener'},m.chainId==='solana'?'View token on Solscan ↗':'View token on explorer ↗')]:[])));
    return;
  }
  if (state.pane === 'holders') {
    pane.replaceChildren(...renderMarketHolders({h,who,link,short,chainId:m.chainId,market:d,sample:d.ext?{rows:d.holders||[],observedAt:d.token?.observedAt,source:d.token?.source}:null}),...(d.ext&&EXPLORER[m.chainId]?[link(m.chainId,'/token/'+m.token,'View token on explorer ↗')]:[]));
    return;
  }
  if (state.pane === 'traders') {
    const rows = (d.traders || []).map(r => { const avg = r.bought ? r.spent / r.bought : 0, costed = Math.max(0, Math.min(r.balance, r.bought - r.sold));
      return { ...r, pnl: d.summary?.price==null?null:r.received - r.sold * avg + costed * (d.summary.price - avg) }; });
    if (!rows.length) { pane.replaceChildren(h('p', { class: 'qxt-empty' }, nativeEmpty(d,'trades'))); return; }
    pane.replaceChildren(h('table', { class: 'qxt-table' }, h('thead', {}, h('tr', {}, ...['Trader', 'Bought', 'Sold', 'Holds', 'PnL', 'Trades', 'Last'].map(t => h('th', {}, t)))),
      h('tbody', {}, ...rows.map(r => h('tr', {}, who(m.chainId, r.trader), h('td', {}, money(r.spent, q)), h('td', {}, money(r.received, q)), h('td', {}, compact(r.balance)),
        h('td', { class: r.pnl > 0 ? 'up' : r.pnl < 0 ? 'down' : '' }, (r.pnl > 0 ? '+' : '') + money(r.pnl, q)), h('td', {}, String(r.n)), h('td', {}, age(r.last)))))));
    return;
  }
  if(d.ext&&d.marketCoverage?.trades==='loading'){pane.replaceChildren(h('p',{class:'qxt-empty'},'Loading trades…'));return;}
  if(d.ext&&d.marketCoverage?.trades&&d.marketCoverage.trades!=='available'){pane.replaceChildren(h('div',{class:'qxt-workspace-empty'},h('b',{},'Refreshing trades…'),h('p',{},'They\u2019ll appear here in a moment.'),h('button',{type:'button',class:'qxt-context-action',onclick:()=>marketWorkspace.retry()},'Retry data')));return;}
  const rows = ownTapeRows(tradeTape.filter(tapeControls.filters(),{chainId:m.chainId,owner:m.chainId==='solana'?solAddress():state.me,creator:m.owner,tracked:state.tracked,side:state.filter}),d);
  const showTape=content=>renderTapeHistory({h,pane,content,rows:tradeTape.receivedRows(),key:m.chainId+':'+m.token+':'+(d.token?.pools?.[0]?.address||m.controller||'')});
  if (!rows.length) { showTape(h('p', { class: 'qxt-empty' }, d.trades.length ? 'No trades match this filter.' : nativeEmpty(d,'trades'))); return; }
  showTape(h('table', { class: 'qxt-table' }, h('thead', {}, h('tr', {}, ...['Age', 'Side', 'Price', 'Amount', 'Value', 'Trader', ''].map(t => h('th', {}, t)))),
    h('tbody', {}, ...rows.map(t => { const eth = t.pool === 2;
      return h('tr', { class: t.buy ? 'b' : 's' }, h('td', { title: new Date(t.ts * 1000).toLocaleString() }, age(t.ts)), h('td', { class: t.buy ? 'up' : 'down' }, t.buy ? 'Buy' : 'Sell',t.source==='QHooks data'?h('span',{class:'qxt-tag',title:'Trade source'},'Public RPC'):null),
        (()=>{const tp=ownTapePrice(t,{ext:!!d.ext,quoteSymbol:eth?'ETH':q},price);return h('td',tp.title?{title:tp.title}:{},tp.text);})(), h('td', {}, compact(t.token)), h('td', {title:t.usdCurrent?'USD at the current '+(t.quoteSymbol||q)+' price':t.usdObservedAt?'USD quote observed '+new Date(t.usdObservedAt).toISOString():undefined}, ownTapeValue(t,money)??(eth ? compact(t.quote) + ' ETH' : money(t.quote, q))),
        t.via === 'auction' ? h('td', {}, link(m.chainId, '/address/' + t.trader, short(t.trader)), h('span', { class: 'qxt-tag' }, 'Auction batch')) : who(m.chainId, t.trader, eth ? h('span', { class: 'qxt-tag' }, 'ETH pool') : null),
        h('td', {}, link(m.chainId, '/tx/' + t.tx, '↗'))); }))));
}
// ---- Toasts and alerts ----
function toast(text, ...actions) {
  const el = h('div', { class: 'qxt-toast' }, h('span', {}, text), ...actions.map(([label, fn]) => h('button', { type: 'button', onclick: () => { el.remove(); fn(); } }, label)),
    h('button', { type: 'button', class: 'qxt-x', ariaLabel: 'Dismiss', onclick: () => el.remove() }, '×'));
  $('qxt-toasts').append(el);
  setTimeout(() => el.remove(), actions.length ? 15000 : 6000);
  if (state.alerts && document.hidden && 'Notification' in window && Notification.permission === 'granted') { try { new Notification('QHooks', { body: text, icon: '/qhooks-logo.jpg' }); } catch {} }
}

// ---- Tracked wallets: activity across every listed launch ----
const seen = new Set();
let activityTimer = null, primed = false; // primed: the first load only records what is already there
async function loadActivity(quiet = false) {
  const list = Object.keys(state.tracked);
  clearTimeout(activityTimer);
  if (!list.length) { state.activity = []; if (state.feed === 'wallets') renderWallets(); return; }
  try {
    const r = await fetch('/api/terminal/activity?w=' + list.slice(0, 50).join(','), { cache: 'no-store' });
    if (r.ok) {
      const trades = (await r.json()).trades || [], first = !primed;
      for (const t of trades.slice().reverse()) {
        const id = t.tx + t.trader + t.token;
        if (seen.has(id)) continue;
        seen.add(id);
        // New trades by tracked wallets: a toast with Open and, for buys, Copy.
        if (!first && !quiet && t.ts > now() - 600) toast((state.tracked[t.trader] || short(t.trader)) + (t.buy ? ' bought ' : ' sold ') + compact(t.token) + ' ' + t.symbol + ' for ' + money(t.quote, t.quoteSymbol),
          ['Open', () => select(t.chainId, t.controller)], ...(t.buy ? [['Copy', () => copyTrade(t)]] : []));
      }
      state.activity = trades; primed = true;
      if (state.feed === 'wallets') renderWallets();
    }
  } catch {}
  activityTimer = setTimeout(() => { if (!document.hidden) loadActivity(); else activityTimer = setTimeout(loadActivity, 10000); }, 10000);
}
/// Copy a tracked wallet's buy: open that launch and buy your own quick-buy amount.
async function copyTrade(t) {
  const m = state.markets.find(x => x.chainId === t.chainId && x.controller === t.controller) || { chainId: t.chainId, controller: t.controller, quoteSymbol: t.quoteSymbol };
  return quickBuy(m);
}
const walletStats = new Map();
async function loadWalletStats(addr) {
  const hit = walletStats.get(addr);
  if (hit && Date.now() - hit.at < 60000) return hit;
  try {
    const r = await fetch('/api/terminal/wallet/' + addr, { cache: 'no-store' }); if (!r.ok) return null;
    const ps = (await r.json()).positions || [];
    let pnl = 0, spent = 0, sym = null;
    for (const p of ps) { const avg = p.bought ? p.spent / p.bought : 0, costed = Math.max(0, Math.min(p.balance, p.bought - p.sold)); pnl += p.received - p.sold * avg + costed * (p.price - avg); spent += p.spent; sym ??= p.quoteSymbol; }
    const v = { at: Date.now(), pnl, spent, open: ps.filter(p => p.balance > 0).length, sym };
    walletStats.set(addr, v); return v;
  } catch { return null; }
}
function renderWallets() {
  const list = $('qxt-list'), addrs = Object.keys(state.tracked);
  const addr = h('input', { type: 'text', placeholder: '0x… wallet to track', autocomplete: 'off', spellcheck: false, ariaLabel: 'Wallet address' });
  const name = h('input', { type: 'text', placeholder: 'Name', maxLength: 24, ariaLabel: 'Wallet name' });
  const add = h('button', { type: 'button', class: 'qxt-mini' }, 'Track');
  add.addEventListener('click', () => { const a = addr.value.trim().toLowerCase(); if (!/^0x[0-9a-f]{40}$/.test(a)) { addr.focus(); return; } track(a, name.value); });
  const alerts = h('label', { class: 'qxt-alerts' }, h('input', { type: 'checkbox', checked: state.alerts, onchange: async e => {
    state.alerts = e.target.checked; store('alerts', state.alerts ? '1' : '0');
    if (state.alerts && 'Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch {} }
  } }), h('span', {}, 'Desktop alerts while this tab is in the background'));
  const items = [h('li', { class: 'qxt-addw' }, h('div', { class: 'qxt-addrow' }, addr, name, add), alerts)];
  for (const a of addrs) {
    const stats = h('span', { class: 'qxt-r2' }, 'Loading…');
    loadWalletStats(a).then(v => { stats.replaceChildren(...(v ? [h('span', { class: v.pnl > 0 ? 'up' : v.pnl < 0 ? 'down' : '' }, h('i', {}, 'PnL '), (v.pnl > 0 ? '+' : '') + money(v.pnl, v.sym || 'USDC')), h('span', {}, h('i', {}, 'Spent '), money(v.spent, v.sym || 'USDC')), h('span', {}, h('i', {}, 'Open '), String(v.open))] : ['—'])); });
    items.push(h('li', { class: 'qxt-wallet-row' }, h('div', { class: 'qxt-row' }, h('span', { class: 'qxt-r1' }, h('button', { type: 'button', class: 'qxt-wallet-name', title: 'Open wallet card', onclick: () => openWallet(null, a) }, state.tracked[a]), h('span', { class: 'qxt-muted qxt-trunc' }, short(a))), stats),
      h('button', { type: 'button', class: 'qxt-x', title: 'Stop tracking', ariaLabel: 'Stop tracking ' + state.tracked[a], onclick: () => untrack(a) }, '×')));
  }
  if (!addrs.length) items.push(h('li', { class: 'qxt-empty' }, 'Track wallets from any trades, holders or top-traders list (+ Track), or paste an address above. Their trades across every chain show here, with alerts.'));
  else if (!state.activity.length) items.push(h('li', { class: 'qxt-empty' }, 'No trades by tracked wallets in listed launches yet.'));
  for (const t of state.activity.slice(0, 40)) items.push(h('li', { class: 'qxt-act' }, h('button', { type: 'button', class: 'qxt-row', onclick: () => select(t.chainId, t.controller) },
    avatar(t),h('span', { class: 'qxt-r1' }, h('b', {}, state.tracked[t.trader] || short(t.trader)), h('span', { class: t.buy ? 'up' : 'down' }, t.buy ? 'bought' : 'sold'), h('b', {}, t.symbol), h('span', { class: 'qxt-age' }, age(t.ts))),
    h('span', { class: 'qxt-r2' }, h('span', {}, compact(t.token) + ' ' + t.symbol), h('span', {}, money(t.quote, t.quoteSymbol)), h('span', {}, h('i', {}, '@ '), price(t.price)))),
    t.buy ? h('button', { type: 'button', class: 'qxt-qb', title: 'Buy your quick-buy amount of ' + t.symbol, onclick: () => copyTrade(t) }, 'Copy') : null));
  list.replaceChildren(...items);
}

function loadPositions(){return positionsPanel?.refresh();}
function renderPositions(){positionsPanel?.render();}

// ---- Selecting a market ----
let ticket, selectionFlow, poll = null, mseq = 0;
const resolvedTokenHeader=createResolvedTokenLoader({loadHeader:loadExternalHeader});
const resolutionView=createTerminalResolutionView({main:$('qxt-main'),onBrowse:()=>document.dispatchEvent(new CustomEvent('qxt:discover'))});
const canonicalHash=()=>state.sel?(state.sel.ext?'#t='+state.sel.chainId+':'+state.sel.ext:'#m='+state.sel.chainId+':'+state.sel.controller):'';
function restoreSelectionURL(){history.replaceState(null,'',location.pathname+location.search+canonicalHash());}
function clearMarketView(message='Choose a token') {
  providerChart.clear();chartUnits.hidden=false;
  chartReadoutBars.clear();chartLatest=null;resetChartReadout();chartEntryPrice=null;if(entryLabel)entryLabel.hidden=true;
  for(const kind of ['candles','trades'])if($('qxt-'+kind+'-freshness'))$('qxt-'+kind+'-freshness').hidden=true;
  chartTools?.clear();priceAlerts.clear();tokenAlerts.clear();holderPanel.clear();tradeTape.ingest(null,[]);tapeControls.status(tradeTape.status());
  tapeControls.element.dataset.historyStale='false';$('qxt-chart').dataset.historyStale='false';$('qxt-chart-empty').dataset.stale='false';
  $('qxt-symbol').textContent=message;$('qxt-name').textContent=state.sel?(CHAIN_NAME[state.sel.chainId]||state.sel.chainId)+' · '+short(state.sel.ext||state.sel.controller):'';
  document.title='Terminal | QHooks';$('qxt-stats').replaceChildren();
  for(const id of ['qxt-av','qxt-chain-icon','qxt-copy','qxt-share','qxt-star','qxt-board'])if($(id))$(id).hidden=true;
  const trust=$('qxt-trust');if(trust){trust.dataset.key='';trust.replaceChildren();}
  syncOfficial(null);if($('qxt-sol-launch'))$('qxt-sol-launch').hidden=true;
  document.querySelector('.qxt-tools').hidden=true;
  // Keep the chart area visible while the first market read is in flight.
  $('qxt-chart').hidden=!(state.loading&&state.sel&&!state.sel.ext);
  marketPosition?.clear();
  chartLayers?.setHookRisk(null);chartLayers?.clear();tvHide();
  try{if(entryLine){candles?.removePriceLine(entryLine);entryLine=null;}candles?.setData([]);volume?.setData([]);candles?.setMarkers([]);}catch{}
  $('qxt-chart-empty').hidden=false;$('qxt-chart-empty').textContent=state.loading?(state.sel&&!state.sel.ext?COLD_CHART_MESSAGE:'Loading this token’s chart…'):'Choose a token to see its chart.';
  renderPane();renderWorkspace();
  document.dispatchEvent(new CustomEvent('qxt:clear'));
}
function paintMarket() {
  if(!state.data||state.data.resolution?.state==='unpriced')return;
  resolutionView.clear();
  watchTokenPush();
  void marketPosition.refresh();
  const selected=selectedContext();marketWorkspace?.receiveMarket(selected,state.data,state.data.marketCoverage||{});
  workspaceMemory.remember({...selected,receivedAt:Date.now(),observedAt:state.data.token?.observedAt??state.data.synced?.at??null,stale:!!state.data.token?.stale,openedAt:state.openedAt});renderFeed();syncConversation();positionsPanel?.render();
  renderHead();renderLaunchActions();if(state.pane!=='positions')renderPane();
  // A chart failure must not strand the correct trades or actionable token view.
  try{$('qxt-chart').hidden=false;renderChart();}catch{tvHide();providerChart.clear();chartUnits.hidden=false;$('qxt-chart').hidden=true;$('qxt-chart-empty').hidden=false;$('qxt-chart-empty').textContent='Refreshing chart…';}
  // System A page layer (qx-a/pages/token-terminal.mjs) repaints its art, price, stats and tape from the same data.
  document.dispatchEvent(new CustomEvent('qxt:paint'));
}
async function loadMarket({signal,strict=false}={}) {
  if(!strict&&tokenPush?.healthy()&&state.data?.tf===state.tf)return true;
  const pushReadTurn=tokenPushTurn;
  if(!state.sel)return false;
  if(state.sel.ext)return loadExternal({signal,strict});
  const mine=mseq,{chainId,controller}=state.sel;
  try {
    const observation=await readMarket(`/api/terminal/market/${chainId}/${controller}?tf=${state.tf}`,{cache:'no-store',signal});
    if(mine!==mseq)return false;
    const data=await fillNativeUsd(observation);if(mine!==mseq)return false;applyCachedPoolPrice(data);
    const selected=selectedContext();if(String(data?.meta?.chainId)!==chainId||data.meta?.controller?.toLowerCase()!==controller||(selected?.token&&data.meta?.token?.toLowerCase()!==selected.token.toLowerCase()))throw Error('Market data does not match the selected launch. Refresh to retry.');
    // Index catching up (> 300 blocks, or no sync for 3 min): live DexScreener price, read at most every 20 s.
    if(!isQhooksPriceAsset(data.meta?.chainId,data.meta?.token)&&ownIndexBehind(data)){data.providerLive=true;const hit=cachedPair(data);if(hit)applyProviderPrice(data,hit);
     void refreshPair(data).then(pair=>{if(!pair||mine!==mseq||state.data!==data||!applyProviderPrice(data,pair))return;ticket.setPriceUsd(data.summary.priceUsd,selectionFlow.current()?.intent);paintMarket();});}
    if(pushReadTurn!==tokenPushTurn)return true;
    state.data=data;state.loading=false;state.loadError=null;
    ticket.setPriceUsd(data.summary?.priceUsd??(data.meta?.quoteSymbol==='USD'||/^(USDC|USDT)$/i.test(data.meta?.quoteSymbol||'')?data.summary?.price:null),selectionFlow.current()?.intent);
    paintMarket();startPriceBurst();void fillPoolPrice(data,mine);
    if(!state.markets.find(m=>keyOf(m)===keyOf(state.sel))?.summary)loadFeed();return true;
  }catch(error){if(mine!==mseq)return false;if(strict)throw error;marketWorkspace?.failMarket(selectedContext(),error);$('qxt-sync').textContent=error.message||'Refreshing market data…';return false;}
}
// A launch with no trades yet still has a price: read it from the pool (StateView.getSlot0) so the header isn't "—".
const poolSpots=new Map();
async function poolSpotPrice(data){
 const pool=data?.meta?.pools?.find(p=>p.label==='launch')||data?.meta?.pools?.[0],view=chainById(data?.meta?.chainId)?.contracts?.stateView;
 if(!pool?.id||!/^0x[0-9a-f]{64}$/i.test(pool.id)||!view)return null;
 const id=pool.id.toLowerCase(),hit=poolSpots.get(id);if(hit&&Date.now()-hit.at<30000)return hit.price;
 const raw=await rpc(data.meta.chainId,'eth_call',[{to:view,data:GET_SLOT0+id.slice(2)},'latest']);
 const p=spotFromSlot0(raw,{tokenIs0:!!pool.tokenIs0,decimals:Number(data.meta.decimals??18),quoteDecimals:Number(data.meta.quoteDecimals??18)});
 if(!p)return null;poolSpots.set(id,{price:p,at:Date.now()});return p;
}
// ETH/USD for the dollar figure, read in the browser from DexScreener's deepest WETH pair on that chain (cached 60 s).
let ethUsdCache=null;
async function ethUsd(chainId,weth){
 if(ethUsdCache&&ethUsdCache.key===chainId&&Date.now()-ethUsdCache.at<60000)return ethUsdCache.usd;
 let usd=Number(pickPair(await fetchDexPairs(chainId,[weth]),chainId,weth,null)?.priceUsd);
 // Fallback: WETH on Base (deepest WETH market DexScreener lists).
 if(!(usd>0)){const base='0x4200000000000000000000000000000000000006';usd=Number(pickPair(await fetchDexPairs('8453',[base]),'8453',base,null)?.priceUsd);}
 if(!(usd>0))return null;ethUsdCache={key:chainId,usd,at:Date.now()};return usd;
}
// The index has no price until the first trade: use the pool's spot price instead (dollars first when ETH/USD is known).
const needsPoolPrice=s=>!!s&&!s.lastTradeAt&&!(Number(s.price)>0);
const launchPoolId=data=>(data?.meta?.pools?.find(p=>p.label==='launch')||data?.meta?.pools?.[0])?.id?.toLowerCase();
function applyPoolPrice(data,p,usd){
 const s=data.summary;s.price=p;s.mcap=p*Number(s.supply||data.meta.supply||0);s.priceFromPool=true;
 if(usd>0){s.priceUsd=p*usd;s.mcapUsd=s.mcap*usd;}else{s.priceUsd=null;s.mcapUsd=null;}
}
// Synchronous: a pool price this page already read (the cold read, or an earlier poll) fills the header in the same
// paint as the index, so an untraded launch never shows "—" between the pool read and the index.
function applyCachedPoolPrice(data){
 if(isQhooksPriceAsset(data?.meta?.chainId,data?.meta?.token)||!needsPoolPrice(data?.summary))return;const hit=poolSpots.get(launchPoolId(data));if(!hit)return;
 applyPoolPrice(data,hit.price,Number(data.nativeQuote?.usd)>0?Number(data.nativeQuote.usd):stable(data.meta.quoteSymbol)?1:null);
}
async function fillPoolPrice(data,mine){
 const s=data?.summary;if(isQhooksPriceAsset(data?.meta?.chainId,data?.meta?.token)||!s||s.lastTradeAt||(Number(s.price)>0&&!s.priceFromPool))return;
 try{const p=await poolSpotPrice(data);if(!p||mine!==mseq||state.data!==data)return;
  let usd=null;
  if(Number(data.nativeQuote?.usd)>0)usd=Number(data.nativeQuote.usd);
  else if(/^W?ETH$/i.test(data.meta.quoteSymbol||'')&&data.meta.quote)usd=(await browserEthUsd().catch(()=>null))?.usd||await ethUsd(String(data.meta.chainId),data.meta.quote).catch(()=>null);
  else usd=await quoteUsd(data.meta.quoteSymbol).catch(()=>null);
  if(mine!==mseq||state.data!==data)return;
  if(s.priceFromPool&&s.price===p&&(usd?s.priceUsd===p*usd:true))return;
  applyPoolPrice(data,p,usd);paintMarket();}catch{}
}
// Cold load: the header shows the pool's own spot price (dollars first when ETH/USD is known, then WETH) while the
// launch index loads. It paints only until the index has painted this selection; after that the index owns the header.
async function paintColdPrice(record,chainId,mine){
 const spec=coldPoolSpec(record,chainById(chainId));if(!spec||isQhooksPriceAsset(chainId,spec.token))return;
 let cold;try{cold=await readColdPrice(spec,{rpc,ethUsd:()=>browserEthUsd(),quoteUsd});}catch{return;}
 if(!cold)return;poolSpots.set(spec.poolId,{price:cold.price,at:cold.observedAt});
 if(!coldMayPaint({revision:mine,current:mseq,hasIndexData:!!state.data}))return;
 const q=cold.quoteSymbol||'WETH',cell=(k,v)=>[h('div',{},h('dt',{},k),h('dd',{},v))];
 if(spec.symbol){$('qxt-symbol').textContent=spec.symbol;$('qxt-symbol').title=spec.symbol;}
 if(spec.name){$('qxt-name').textContent=spec.name;$('qxt-name').title=spec.name;}
 document.title=tabTitle(spec.symbol,{priceUsd:cold.priceUsd,priceQuote:cold.price,quoteSymbol:cold.quoteSymbol||'WETH'});
 $('qxt-stats').replaceChildren(
  ...cell('Price',stable(q)?'$'+price(cold.price):cold.priceUsd!=null?'$'+price(cold.priceUsd)+' · '+price(cold.price)+' '+q:price(cold.price)+' '+q),...cell('24h','—'),
  ...cell('MCap',usdFirst(cold.mcapUsd,cold.mcap,q)),...cell('Vol 24h','—'),...cell('Buys / sells · 24h','—'),
  ...cell('Holder wallets','—'),...cell('Top 10','—'),...cell('Burned','—'),...cell('Team locked','—'));
 $('qxt-stats').dataset.source='pool';
 $('qxt-chart').hidden=false;$('qxt-chart-empty').hidden=false;$('qxt-chart-empty').textContent=COLD_CHART_MESSAGE;
 $('qxt-sync').textContent='Price from the pool · Loading…';
}
const SALE_CHAINS={has:id=>!!chainById(id)?.saleLaunch?.address}; // chains.mjs saleLaunch
// A token still in its sale-first launch: the terminal says so and links to the sale page (no trading until it settles).
async function saleState(chainId,token){
  try{
    const r=await fetch(`/api/v1/sales/token/${chainId}/${token}?optional=1`,{cache:'no-store'});if(!r.ok)return null;
    const s=(await r.json()).sale;if(!s||s.state==='settled')return null;
    const coin=v=>{const n=BigInt(v),w=n/10n**18n,f=(n%10n**18n).toString().padStart(18,'0').slice(0,4).replace(/0+$/,'');return w+(f?'.'+f:'');};
    const now=Math.floor(Date.now()/1000),left=t=>{const d=Math.max(0,t-now);return d>=3600?Math.floor(d/3600)+'h '+Math.floor(d%3600/60)+'m':Math.floor(d/60)+'m';};
    const when=s.state==='upcoming'?'starts in '+left(s.start):s.state==='live'?left(s.end)+' left':s.state==='failed'||s.next==='refund'?'missed its minimum: refunds are open':'over, ready to settle';
    const text=s.symbol+' is in its sale ('+(s.style==='falling'?'falling price':'fixed price')+'): '+coin(s.raised)+' of '+coin(s.hardCap)+' raised, '+when+'. Trading opens when it settles.';
    setTimeout(()=>{const el=$('qxt-sync');if(!el)return;const a=document.createElement('a');a.href='/sale.html?chain='+chainId+'&id='+s.saleId;a.textContent='Open the sale →';a.className='qxt-sale-link';el.replaceChildren(text+' ',a);},0);
    return Error(text);
  }catch{return null;}
}
// mktsearch (2026-11-12): a #m= link the directory answers 404 for (an outside token linked or pasted as a launch, e.g.
// #m=4663:<AEON>) opens as that outside token (#t=) instead of stopping at "This launch is not listed.". A launch made
// seconds ago can 404 until the launch scan lands, so while that outside page has no market the link is re-checked a few
// times and switches back to the launch once it is listed.
async function select(chainId,controller,{quiet=false,recheck=true}={}) {
  if(String(chainId)==='solana')return selectExternal('solana',String(controller),{quiet});
  chainId=String(chainId);controller=String(controller).toLowerCase();
  if(!validTokenTarget(chainId,controller))return rejectTokenLink({kind:'launch',chainId,controller});
  let outside=false;
  const opened=await selectionFlow.open({kind:'launch',chainId,controller,quiet},async run=>{
    // On chains with sale-first launches, a token still in its sale answers here at once (it has no market yet).
    const saleP=SALE_CHAINS.has(chainId)?saleState(chainId,controller):Promise.resolve(null);
    const r=await Promise.race([fetch(`/api/markets/${chainId}/${controller}`,{cache:'no-store',signal:run.controller.signal}),saleP.then(s=>s?Promise.reject(s):new Promise(()=>{}))]);
    if(!run.active())return false;if(!r.ok){const sale=r.status===404?await saleP:null;if(sale)throw sale;if(r.status===404&&/^0x[0-9a-f]{40}$/.test(controller)){outside=true;return true;}throw Error('This launch is not listed.');}
    const record=await r.json(),pool=record.pool;if(!run.active())return false;
    if(String(pool?.chainId)!==chainId||pool?.controller?.toLowerCase()!==controller)throw Error('Launch metadata does not match this selection. Choose the launch again.');
    state.pool=pool;window.__qhooksPool=pool;document.dispatchEvent(new CustomEvent('qhooks:pool',{detail:pool}));
    void paintColdPrice(record,chainId,mseq);
    await loadMarket({signal:run.controller.signal,strict:true});if(!run.active())return false;
    reportHotOpen(chainId,state.data?.meta?.token||pool.token,{search:$('qxt-search').value.trim().length>=2});
    // Market reads are independent of wallet/RPC trade preparation.
    void prepareNativeTicket({ticket,pool,run});
    refreshSelectedChecks();renderTools();if(!quiet)$('qxt-main').classList.add('has-market');
    poll=setInterval(()=>{if(!document.hidden)loadMarket();},5000);return true;
  });
  if(!outside)return opened;
  const shown=await selectExternal(chainId,controller,{quiet});
  if(!shown&&recheck)void recheckLaunch(chainId,controller,quiet);
  return shown;
}
async function recheckLaunch(chainId,address,quiet){
  for(const ms of [4000,8000,15000,25000]){
    await new Promise(r=>setTimeout(r,ms));
    if(state.sel?.chainId!==chainId||state.sel?.ext!==address||state.data)return;
    const r=await fetch('/api/markets/'+chainId+'/'+address,{cache:'no-store'}).catch(()=>null);
    if(state.sel?.chainId!==chainId||state.sel?.ext!==address||state.data)return;
    if(r?.ok){void select(chainId,address,{quiet,recheck:false});return;}
  }
}
// Outside-token metadata, chart and trades are owned by the admitted selection.
let externalRead=0,externalRound=Promise.resolve(true);
async function loadExternal({signal,strict=false}={}) {
  if(signal?.aborted)return false;
  if(!strict&&tokenPush?.healthy()&&state.data?.tf===state.tf)return true;
  const pushReadTurn=tokenPushTurn;
  if(!state.sel?.ext||state.data?.resolution?.state==='unpriced')return false;
  const run=selectionFlow.current();if(!run?.active()||run.controller.signal.aborted)return false;
  const mine=mseq,read=++externalRead,{chainId,ext}=state.sel;
  const currentRead = () => !signal?.aborted && mine === mseq && read === externalRead
    && selectionFlow.current() === run && run.active() && !run.controller.signal.aborted
    && state.data?.resolution?.state !== 'unpriced';
  try {
    if(state.tf<60){state.tf=60;store('tf',60);for(const b of $('qxt-tf').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.tf==='60'));}
    let tf=state.tf;const data=await resolvedTokenHeader({chainId,address:ext,tf,signal});if(!currentRead())return false;
    // Quiet tokens open on 5m (Randall, 2026-11-10: "looks good to me - go ahead"): under one trade per 5 minutes in 24 h,
    // 1m candles are mostly empty. Only when the visitor hasn't picked a timeframe in this visit.
    const trades24=(Number(data?.summary?.buys24)||0)+(Number(data?.summary?.sells24)||0);
    if(!tfPicked&&tf===60&&data?.summary&&trades24<288){tf=300;state.tf=300;data.tf=300;pressGroup($('qxt-tf'),'tf',300);}
    if(data.resolution?.state==='unpriced'){
      clearInterval(poll);poll=null;externalRead++;
      liveHeader=null;state.data=data;state.loading=false;state.loadError=null;
      const run=selectionFlow.current();if(run)ticket.failSelection(run.intent,'No price or trading route is available for this token.');
      resolutionView.show({state:'unpriced',target:{chainId,address:ext},proof:data.resolution.proof,retry:()=>selectExternal(chainId,ext)});
      return true;
    }
    resolutionView.clear();
    const prior=state.data,pool=data.token.pools?.[0]?.address;
    if(prior?.ext&&prior.meta.token===ext&&prior.meta.chainId===chainId){
      data.safety=prior.safety;
      if(prior.tf===tf&&prior.token.pools?.[0]?.address===pool){
        for(const key of ['candles','serverCandles','trades','tradeCoverage','marketCoverage','historyFreshness','holders','holderSample','chartSurface'])data[key]=prior[key];
        data.historyFreshness=retainHistoryFreshness(prior.historyFreshness);
        data.marketCoverage={...prior.marketCoverage,candles:'loading',trades:'loading'};
      }
    }
    if((!data.token.curve||data.token.curve.phase==='pool')&&liveHeader&&liveHeader.key===chainId+':'+ext&&Date.now()-liveHeader.patch.observedAt<LIVE_WINS_MS)applyLiveHeader(data,liveHeader.patch);
    if(pushReadTurn!==tokenPushTurn)return true;
    state.data=data;state.loading=false;state.loadError=null;
    ticket.setCurve(data.token.curve||null,selectionFlow.current()?.intent);
    ticket.setPriceUsd(data.summary.price,selectionFlow.current()?.intent);paintMarket();startPriceBurst();
    const selection={chainId,token:ext,pool,quote:data.token.pools?.[0]?.quoteAddress,asset:data.meta.symbol,tf,revision:mine};
    const isCurrent=()=>mine===mseq&&read===externalRead&&state.tf===tf&&!signal?.aborted&&state.data?.token?.pools?.[0]?.address===pool;
    const fillOnchain=panels=>onchainEvm.fill({selection,panels,signal,isCurrent,getData:()=>state.data,onData:updated=>{state.data=updated;paintMarket();}}).catch(()=>{});
    void fillOnchain(['holders']);
    // History is independent: a delayed chart/tape cannot hold up ticket setup.
    const applyHistory=history=>{
      if(!isCurrent()||pushReadTurn!==tokenPushTurn)return;
      if(history.marketCoverage?.trades==='unavailable'&&state.data.trades?.length)
       history={...history,trades:state.data.trades,tradeCoverage:state.data.tradeCoverage};
      state.data={...state.data,...history,marketCoverage:{...state.data.marketCoverage,...history.marketCoverage},historyFreshness:{...state.data.historyFreshness,...history.historyFreshness},...(history.candles?.length?{chartSurface:null}:{})};
      // curves: the curve's own 24h numbers (its trades) replace the header's until the next header read carries them.
      if(history.curveStats)state.data.summary={...state.data.summary,...Object.fromEntries(Object.entries(history.curveStats).filter(([,v])=>v!=null))};paintMarket();
      if('candles'in history&&'trades'in history)void fillOnchain(['candles','trades']);
    };
    externalRound=loadExternalHistory({chainId,pool,tf,signal,token:ext,quote:selection.quote,curve:data.token.curve||null,onData:applyHistory})
     .then(history=>{applyHistory(history);return !history.pollFailed;}).catch(()=>false);
    return true;
  }catch(error){if(!currentRead())return false;if(strict)throw error;marketWorkspace?.failMarket(selectedContext(),error);$('qxt-sync').textContent=error.message||'Refreshing market data…';return false;}
}
// Live header for outside tokens: the browser reads DexScreener itself every 20 s while the page is visible.
// While the browser's own read is under a minute old it is the only source for these numbers (no flip-backs from a
// server copy whose timestamp is newer than its numbers); past that the server copy takes over again.
const LIVE_WINS_MS=60000;let liveHeader=null,liveBusy=false;
function applyLiveHeader(data,patch){
 if(isQhooksPriceAsset(data?.meta?.chainId,data?.meta?.token)||data?.summary?.poolFeeWarning)return;
 if(String(data?.meta?.chainId)==='99901'&&data?.summary?.pricePoolId&&patch.pricePoolId!==data.summary.pricePoolId)return;
 Object.assign(data.token,patch);
 Object.assign(data.summary,{price:patch.priceUsd,priceUsd:patch.priceUsd,priceAt:patch.priceAt,priceSource:patch.priceSource,pricePoolId:patch.pricePoolId,pricesRefreshing:false,change24:patch.change24??data.summary.change24,mcap:patch.mcapUsd??data.summary.mcap,fdv:patch.fdvUsd??data.summary.fdv,liquidity:patch.liquidityUsd??data.summary.liquidity,volume24:patch.volume24Usd??data.summary.volume24,buys24:patch.buys24??data.summary.buys24,sells24:patch.sells24??data.summary.sells24,trades24:patch.buys24!=null&&patch.sells24!=null?patch.buys24+patch.sells24:data.summary.trades24});
}
async function refreshLiveHeader(){
 // curves: a launchpad token on its curve has no DexScreener pool of its own (only third-party ones), so its numbers stay the curve's.
 if(liveBusy||document.hidden||isQhooksPriceAsset(state.data?.meta?.chainId,state.data?.meta?.token)||!state.sel?.ext||!state.data?.ext||state.data.resolution?.state==='unpriced'||(state.data.token?.curve&&state.data.token.curve.phase!=='pool'))return;
 const run=selectionFlow.current(),mine=mseq,selection=state.sel,data=state.data;
 if(!run?.active()||run.controller.signal.aborted)return;
 const {chainId,ext}=selection,key=chainId+':'+ext,pool=data.token?.pools?.[0]?.address;liveBusy=true;
 try{
  const pairs=await fetchDexPairs(chainId,[ext]);if(!pairs||selectionFlow.current()!==run||!run.active()||run.controller.signal.aborted||mine!==mseq||state.sel!==selection||state.data!==data||data.resolution?.state==='unpriced')return;
  const patch=headerPatch(pickPair(pairs,chainId,ext,pool));if(!patch)return;
  liveHeader={key,patch};applyLiveHeader(data,patch);
  ticket.setPriceUsd(data.summary.price,run.intent);paintMarket();
 }finally{liveBusy=false;}
}
setInterval(()=>{void refreshLiveHeader();},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshLiveHeader();});
async function selectExternal(chainId,address,{quiet=false}={}) {
  chainId=String(chainId);address=chainId==='solana'?String(address):String(address).toLowerCase();
  if(!validTokenTarget(chainId,address))return rejectTokenLink({kind:'external',chainId,address});
  return selectionFlow.open({kind:'external',chainId,address,quiet},async run=>{
    await loadExternal({signal:run.controller.signal,strict:true});if(!run.active()||!state.data)return false;
    reportHotOpen(chainId,address,{search:$('qxt-search').value.trim().length>=2});
    if(state.data.resolution?.state==='unpriced')return true;
    const t=state.data.token;
    if(!await ticket.setExternal({chainId,address,symbol:t.symbol,decimals:t.decimals,pools:t.pools||[],curve:t.curve||null},run.intent)||!run.active())return false;
    ticket.setPriceUsd(state.data.summary.price,run.intent);
    refreshSelectedChecks();
    startLegacyPoll({signal:run.controller.signal,
     visible:()=>!document.hidden&&run.active()&&state.data?.resolution?.state!=='unpriced',
     read: async signal => await loadExternal({signal})});
    liveHeader=null;void refreshLiveHeader();
    if(!quiet)$('qxt-main').classList.add('has-market');return true;
  });
}
const tradeOwner=target=>String(target.chainId)==='solana'?solAddress():connectedAddress();
function explicitTrade(run,target,owner,action){
 const pending='Preparing this token’s trade ticket…';
 return withTerminalTradeReady({run,ticket,target,owner,getOwner:()=>tradeOwner(target),getSelection:selectedContext,
  onPending:()=>{$('qxt-sync').textContent=pending;},
  onUnavailable:reason=>{$('qxt-sync').textContent=reason==='context_changed'?'The wallet or token changed. Choose the trade again.':'Trade setup is not ready. Retry it in the trade ticket.';},
  action:()=>{if($('qxt-sync').textContent===pending)$('qxt-sync').textContent='';return action();}});
}
async function quickBuy(m) {
  const plan=quickBuyPlan({chainId:m.chainId,token:m.token,kind:'launch'},quickForChain(m.chainId));
  if(!plan.supported){$('qxt-sync').textContent=plan.reason;return;}
  const target={kind:'launch',chainId:String(m.chainId),controller:m.controller,token:m.token||null},owner=tradeOwner(target);
  if(!owner){openQuickBuyWallet({...target,symbol:m.symbol},plan,{open:()=>hub.open()});return;}
  const opening=select(m.chainId,m.controller),run=selectionFlow.current();if(!await opening)return;
  return explicitTrade(run,target,owner,()=>ticket.quickBuy(plan.cls,plan.value,plan.payment));
}
async function quickBuyExternal(chainId, address, hint = {}) {
  chainId = String(chainId);
  const plan = externalQuick(chainId, address, quickForChain(chainId));
  if (plan.stock) return;
  const launch = state.markets.find(m => m.live && String(m.chainId) === chainId && (chainId === 'solana' ? m.token === address : m.token?.toLowerCase() === address.toLowerCase()));
  if (launch) return quickBuy(launch);
  if(!plan.supported){$('qxt-sync').textContent=plan.reason;return;}
  const target={kind:'external',chainId,address},owner=tradeOwner(target);
  if(!owner){openQuickBuyWallet({...target,token:address,symbol:hint.symbol||address},plan,{open:()=>hub.open()});return;}
  const ready=selectExternal(chainId,address),run=selectionFlow.current(),mine=mseq;
  if(!await ready)return;
  if (mine !== mseq || !state.data || !ticket.unitClass) return;
  return explicitTrade(run,target,owner,()=>ticket.quickBuy(plan.cls,plan.value,plan.payment));
}

/// A Trade link (#pool=…) lists the market if needed, then opens it.
async function openPoolLink(text) {
  const pool = JSON.parse(text);
  const got = await fetch(`/api/markets/${pool.chainId}/${pool.controller}`, { cache: 'no-store' });
  if (got.status === 404) {
    $('qxt-sync').textContent = 'Listing this launch…';
    await fetch('/api/markets', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: text });
    loadFeed();
  }
  return select(pool.chainId, pool.controller);
}

// ---- Controls ----
function pressGroup(group, attr, value) { for (const b of group.querySelectorAll('button')) b.setAttribute(b.getAttribute('role') === 'tab' ? 'aria-selected' : 'aria-pressed', String(b.dataset[attr] === String(value))); }
$('qxt-chains').replaceChildren(...CHAINS.map(([id, name]) => h('button', { type: 'button', 'data-chain': id, ariaPressed: String(id === state.chain), title:id==='all'?'All chains':CHAIN_NAME[id]||name,ariaLabel:id==='all'?'All chains':CHAIN_NAME[id]||name },
  id === 'all' ? null : icon(id), h('span', {}, name))));
$('qxt-chains').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;state.chain=b.dataset.chain;store('chain',state.chain);state.cursor=-1;pressGroup($('qxt-chains'),'chain',state.chain);workspaceSearch.search($('qxt-search').value,state.chain);renderFeed();loadFeed();});
$('qxt-feed-tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;state.feed=b.dataset.feed;store('feed',state.feed);pressGroup($('qxt-feed-tabs'),'feed',['opening','trending'].includes(state.feed)?'new':state.feed);state.cursor=-1;renderFeed();});
pressGroup($('qxt-feed-tabs'),'feed',['opening','trending'].includes(state.feed)?'new':state.feed);
$('qxt-launch-sort').addEventListener('change',event=>{state.feed=event.target.value;state.cursor=-1;store('feed',state.feed);renderFeed();});
$('qxt-tf').replaceChildren(...TFS.map(([t, label]) => h('button', { type: 'button', 'data-tf': String(t), ariaPressed: String(t === state.tf) }, label)));
let tfPicked=false;
const setTf = t => { if(!state.sel||state.loading)return;tfPicked=true;if(state.sel.ext&&t<60){$('qxt-sync').textContent='Outside-token candles start at one minute.';return;} state.tf = t; store('tf', String(t)); pressGroup($('qxt-tf'), 'tf', t); mseq++; providerChart.clear();chartUnits.hidden=false;loadMarket(); };
$('qxt-tf').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTf(Number(b.dataset.tf)); });
document.querySelector('[aria-label="Chart units"]').addEventListener('click', e => { const b = e.target.closest('button'); if (!b||b.disabled) return; state.unit = b.dataset.unit; writeChartUnit(state.unit); pressGroup(b.parentElement, 'unit', state.unit); renderChart(); renderFeed(); document.dispatchEvent(new CustomEvent('qxt:paint')); });
$('qxt-data-tabs').addEventListener('click', e => { const b = e.target.closest('button[role="tab"]'); if (!b) return; state.pane = b.dataset.pane; pressGroup($('qxt-data-tabs'), 'pane', state.pane); if (state.pane === 'positions') loadPositions(); renderPane(); });
$('qxt-trade-filters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.filter = b.dataset.filter; pressGroup($('qxt-trade-filters'), 'filter', state.filter); renderPane(); });
const workspaceSearch=createWorkspaceSearch({onChange:result=>{state.xhits=result.results;state.xq=result.query;state.xchain=result.chain;state.xstatus=result.status;state.xerror=result.error;renderFeed();
 if(result.status==='received'&&/^0x[0-9a-fA-F]{40}$/.test(result.query)){const q=result.query.toLowerCase(),chains=[...new Set(result.results.filter(r=>String(r.address).toLowerCase()===q).map(r=>String(r.chainId)))];
  if(chains.length===1&&$('qxt-search').value.trim().toLowerCase()===q){rememberHotSearch(chains[0],q);$('qxt-search').value='';workspaceSearch.search('',state.chain);location.hash='#t='+chains[0]+':'+q;}}}});
// A complete pasted contract opens the token (2026-11-10): at once when one chain is chosen, otherwise when the search
// finds it on exactly one chain (see the workspace search onChange below).
$('qxt-search').addEventListener('input',()=>{state.cursor=-1;const v=$('qxt-search').value.trim();
 if(/^0x[0-9a-fA-F]{40}$/.test(v)&&state.chain!=='all'&&state.chain!=='solana'){rememberHotSearch(state.chain,v);$('qxt-search').value='';workspaceSearch.search('',state.chain);location.hash='#t='+state.chain+':'+v.toLowerCase();return;}
 workspaceSearch.search(v,state.chain);});
async function setWatched(raw, on) {
  const asset = workspaceAsset(raw);
  if (!asset) throw Error('Choose a token to watch.');
  let subject;
  try { subject = watchSubject(asset); } catch {}
  if (subject && communityFollowing.persistent()) {
    await communityFollowing.set(subject, on);
  } else {
    const address = asset.chainId === 'solana' ? solAddress() : connectedAddress();
    const owner = address ? asset.chainId === 'solana' ? 'solana:' + address : address.toLowerCase() : null;
    workspaceMemory.watch(asset, on, owner);
    state.watch = new Set(JSON.parse(store('watch') || '[]'));
  }
  if (state.data) renderHead();
  renderFeed();
  return on;
}
$('qxt-star').addEventListener('click',async()=>{const selected=selectedContext();if(!selected||!state.data)return;const star=$('qxt-star');star.disabled=true;try{await setWatched(selected,!watchingAsset(selected));}catch(error){$('qxt-sync').textContent=error.message;}finally{star.disabled=false;}});
const tokenLibrary=Object.freeze({
 snapshot:()=>({...workspaceMemory.snapshot(),watched:communityFollowing.persistent()?syncedWatchRows():workspaceMemory.rows({mode:'watch'}),synced:communityFollowing.persistent()}),
 has:watchingAsset,watch:setWatched,
 rememberSearch(rows){const n=workspaceMemory.rememberSearch(rows);if(n)renderFeed();return n;},
 removeRecent(row){workspaceMemory.removeRecent(row);renderFeed();},clearRecent(){workspaceMemory.clearRecent();renderFeed();}
});
// Share: a qhooks.com/l/<chain>/<controller> link that shows a preview card on X and in chats.
$('qxt-share').addEventListener('click', async () => {
  const me = connectedAddress() || '', refq = /^0x[0-9a-fA-F]{40}$/.test(me) ? '?ref=' + me.toLowerCase() : '';
  if (state.sel?.ext) { const l = 'https://qhooks.com/terminal' + refq + '#t=' + state.sel.chainId + ':' + state.sel.ext; try { await navigator.clipboard.writeText(l); $('qxt-share').textContent = 'Link copied'; setTimeout(() => { $('qxt-share').textContent = 'Share'; }, 1500); } catch {} return; }
  const p = state.pool; if (!p) return;
  // Sharing while connected makes the sharer the referrer of whoever trades through the link.
  const link = 'https://qhooks.com/l/' + p.chainId + '/' + p.controller + (/^0x[0-9a-fA-F]{40}$/.test(me) ? '?ref=' + me.toLowerCase() : '');
  try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ url: link }); else { await navigator.clipboard.writeText(link); $('qxt-share').textContent = 'Link copied'; setTimeout(() => { $('qxt-share').textContent = 'Share'; }, 1500); } } catch {}
});
$('qxt-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(state.data.meta.token); $('qxt-copy').textContent = 'Copied'; setTimeout(() => renderHead(), 1200); } catch {} });
// Quick-buy amounts, one per unit (USDC, ETH, BNB).
const quickRow = document.querySelector('.qxt-quick');
quickRow.replaceChildren(h('button',{type:'button',class:'qaq-open',onclick:e=>openQuickAmountSettings({chainId:state.sel?.chainId||(state.chain==='all'?'4663':state.chain),opener:e.currentTarget})},'Trade settings'));
document.addEventListener('qhooks:quick-settings',()=>renderFeed());

// Launch tools: one tab per shared panel that has something to show for this launch.
const TOOLS = [['qta', 'Auction'], ['qts', 'TP/SL'], ['qtb', 'Rules'], ['qtt', 'Terms'], ['qto', 'Limit'], ['qtp', 'ETH pool'], ['qtz', 'Staking'], ['qtm', 'Modules'], ['qtv', 'Vesting'], ['qtl', 'Team'], ['qtk', 'Keys']];
let tool = null, chosen = false;
// A link can open a tab: #t=<chain>:<token>&tab=staking (any TOOLS label, lowercased, spaces as dashes). Read before the
// terminal rewrites the hash to its canonical #m= form; applied once the panel has something to show.
const toolFromLink = h => { const want = new URLSearchParams(String(h || "").replace(/^#/, "")).get("tab"); return TOOLS.find(([, label]) => label.toLowerCase().replace(/\s+/g, "-") === String(want || "").toLowerCase())?.[0] || null; };
let linkTool = toolFromLink(location.hash);
// The tab link lands on the tools card (under the sticky section tabs) and keeps it in view while the chart, tape, holders
// and proof above it load: on a phone they push it ~7,000 px down after the first scroll (newcomer walk, 2026-11-12).
// It lets go at the person's first scroll gesture, tap or key, or after 12 s.
function stakingToolTarget(){const locks=$('qtzl');return locks&&!locks.hidden&&locks.querySelector('[data-lock-id]')?locks:$('qtz');}
function pinTools() {
  const box = tool === 'qtz' ? stakingToolTarget() : document.querySelector('.qxt-tools'); if (!box) return;
  const evs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  let done = false, iv = 0;
  const stop = () => { if (done) return; done = true; clearInterval(iv); evs.forEach(t => removeEventListener(t, stop, true)); };
  const go = () => {
    if (done) return;
    const nav = document.querySelector('.ta-secnav'), cover = nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 120;
    const y = Math.max(0, Math.round(box.getBoundingClientRect().top + scrollY - cover - 8));
    if (Math.abs(y - scrollY) > 2) { const was = scrollY; scrollTo({ top: y, behavior: 'auto' }); if (Math.abs(scrollY - was) > 2) requestAnimationFrame(go); }   // again once the tabs stick
  };
  evs.forEach(t => addEventListener(t, stop, { capture: true, passive: true }));
  iv = setInterval(go, 250); setTimeout(stop, 12000); go();   // a cheap position check; content above can grow without resizing <body>
}
function renderTools() {
  const shown = state.sel&&!state.sel.ext&&!state.loading?TOOLS.filter(([id]) => !$(id).hidden):[];
  if (linkTool && shown.some(([id]) => id === linkTool)) { tool = linkTool; chosen = true; linkTool = null; requestAnimationFrame(pinTools); }
  // Until someone picks a tab, the first panel in TOOLS order wins (auction, then rules), whichever loads first.
  if (!chosen || !shown.some(([id]) => id === tool)) tool = shown[0]?.[0] || null;
  $('qxt-tool-tabs').replaceChildren(...shown.map(([id, label]) => h('button', { role: 'tab', type: 'button', 'data-tool': id, ariaSelected: String(id === tool), onclick: () => { tool = id; chosen = true; renderTools(); if(id==='qtz')stakingToolTarget().scrollIntoView({block:'start'}); } }, label)));
  for (const [id] of TOOLS) $(id).toggleAttribute('data-off', id !== 'qtz' && id !== tool);
  document.querySelector('.qxt-tools').hidden = !shown.length;
}
const toolWatch = new MutationObserver(renderTools);
for (const [id] of TOOLS) toolWatch.observe($(id), { attributes: true, attributeFilter: ['hidden'] });

// Global trading shortcuts yield to native controls, editing and dialogs.
document.addEventListener('keydown',createTerminalShortcutHandler({document,isDisabled:()=>document.body.classList.contains('qxt-discover-mode')||!!document.fullscreenElement,onShortcut:e=>{
  const k=e.key.toLowerCase(),rows=keyboardRows();
  if (k === '/') { e.preventDefault(); const request=new CustomEvent('qxt:search',{cancelable:true,detail:{handled:false}}); if(document.dispatchEvent(request)&&request.detail.handled)$('qxt-search').focus(); }
  else if (k === '?') $('qxt-keys').showModal();
  else if (k === 'w') $('qxt-feed-tabs').querySelector('[data-feed="wallets"]').click();
  else if (k === 'b' || k === 's') { ticket.setSide(k === 'b' ? 'buy' : 'sell'); $('qxt-amount').focus(); e.preventDefault(); }
  else if (/^[1-4]$/.test(k)) ticket.preset(Number(k) - 1);
  else if (k === 'enter') { e.preventDefault(); if (!e.repeat) ticket.submit(); }
  else if (k === 'j' || k === 'k') { if (!rows.length) return; state.cursor = Math.max(0, Math.min(rows.length - 1, state.cursor + (k === 'j' ? 1 : -1))); renderFeed(); document.querySelector('.qxt-list li.cur')?.scrollIntoView({ block: 'nearest' }); }
  else if(k==='o'&&rows[state.cursor]){const row=rows[state.cursor];row.kind==='external'?selectExternal(row.chainId,row.token):select(row.chainId,row.controller);}
  else if (k === '[' || k === ']') { const i = TFS.findIndex(([t]) => t === state.tf), n = TFS[Math.max(0, Math.min(TFS.length - 1, i + (k === ']' ? 1 : -1)))][0]; if (n !== state.tf) setTf(n); }
}}));

// ---- Start ----
ticket = mountTicket($('qxt-ticket'), {readProof:()=>readRepoProofSnapshot($('qxt-repoproof')),onTraded: async ({ side, moved, status,ext,chainId,token,owner,copyExit }) => {
  setTimeout(loadMarket, 1500); setTimeout(loadPositions, 3000);
  // walletpos: the receipt is in: the held amount, entry and markers re-read from the chain now and once more as the
  // public RPC catches up (two reads, no loop)
  void marketPosition?.refresh({force:true,rescan:true}); setTimeout(()=>void marketPosition?.refresh({force:true,rescan:true}),4000);
  // Auto TP/SL: a buy can set the saved take-profit and stop on exactly what it bought.
  if (!ext&&side === 'buy') try { if (await afterBuy(moved, status,{chainId,token,owner,copyExit})) { status('TP/SL set on the ' + compact(Number(moved) / 1e18) + ' bought.'); toast('TP/SL placed on your buy.'); } } catch (e) { toast('TP/SL was not placed: ' + (e.message || 'error')); }
} });
marketPosition=mountMarketPosition({h,after:$('qxt-ticket'),getSelection:selectedContext,getOwner:()=>selectedContext()?.chainId==='solana'?solAddress():state.me,ticket,chainPosition:args=>outsideCosts().position(args),onChange:p=>{myPosition=p;if(state.data)renderChart();}});
chartLayers=mountChartLayers({h,chartElement:$('qxt-chart'),getOwner:chain=>chain==='solana'?solAddress():state.me,headersFor:tradeRecordHeaders,onChange:()=>{if(state.data)renderChart();}});
marketWorkspace=createMarketWorkspace({getSelection:selectedContext,isBusy:()=>!ticket.canSelect(),onChange:renderWorkspace,onRetry:refreshSelectedMarket,onBlocked:()=>{$('qxt-sync').textContent='Current trade retained. Finish it or resolve the funded recovery before refreshing.';}});
positionsPanel=createPositionsPanel({h,pane:$('qxt-pane'),getOwner:()=>state.me,getSolOwner:solAddress,getSelection:selectedContext,isVisible:()=>state.pane==='positions',
 onConnect:family=>{if(family!=='solana'){hub.open();return;}$('qxt-trade').scrollIntoView({block:'start'});$('qxt-ticket').querySelector('.qxt-solw')?.focus({preventScroll:true});$('qxt-sync').textContent='Connect a Solana wallet in the trade ticket to read this holding.';},
 onOpen:target=>target.kind==='launch'?select(target.chainId,target.controller):selectExternal(target.chainId,target.token||target.address),
 onSell:async({target,owner,percent})=>{const run=selectionFlow.current();return explicitTrade(run,target,owner,async()=>{const prepared=await ticket.prefillSell({percent,owner,chainId:target.chainId,token:target.token,controller:target.controller});if(prepared){$('qxt-trade').scrollIntoView({block:'start'});$('qxt-amount')?.focus({preventScroll:true});}return prepared;});}});
onSolChange(()=>{positionsPanel.refresh();void marketPosition.refresh({force:true});});positionsPanel.refresh();
onReached(text => toast(text, ['Open TP/SL', () => document.querySelector('#qxt-tool-tabs [data-tool="qts"]')?.click()]));
selectedProof=mountSelectedRepoProof($('qxt-repoproof'),{getSelection:selectedContext,getCreator:currentCreatorTruth,onReport:envelope=>{
 creatorReportEnvelope=envelope;creatorPresentationKey='';ticket.repaintProof?.();if(state.data){renderHead();if(state.pane==='holders')renderPane();}
}});
selectionFlow=createTerminalSelection({ticket,
 onBegin(target){
  priceBurst.reset();liveHeader=null;liveStatus.ok();liveShown=false;resolutionView.show({state:'loading',target});
  stopTokenPush();resetCreatorState();mseq++;onchainEvm.clear();clearInterval(poll);poll=null;clearConversation();state.openedAt=Date.now();state.data=null;state.pool=null;window.__qhooksPool=null;document.dispatchEvent(new CustomEvent('qhooks:pool',{detail:null}));state.loading=true;state.loadError=null;lastChartKey='';chosen=false;renderLaunchActions();
  state.sel=target.kind==='launch'?{chainId:target.chainId,controller:target.controller}:{chainId:target.chainId,controller:null,ext:target.address};selectedProof.sync();
  if(target.kind==='external'&&!['watch','wallets'].includes(state.feed)){state.feed='recent';store('feed',state.feed);pressGroup($('qxt-feed-tabs'),'feed','recent');}
  marketWorkspace.start(selectedContext());restoreSelectionURL();clearMarketView(target.kind==='launch'?'Loading launch…':'Loading token…');$('qxt-sync').textContent='Loading the selected token…';renderFeed();
  document.dispatchEvent(new CustomEvent('qxt:token'));
  if(!target.quiet&&matchMedia('(max-width:760px)').matches)$('qxt-head').scrollIntoView({block:'start'});
 },
 onClear(){stopTokenPush();priceBurst.reset();resolutionView.clear();resetCreatorState();if(matchMedia('(max-width:760px)').matches)requestAnimationFrame(()=>scrollTo({top:0,behavior:'auto'}));mseq++;onchainEvm.clear();clearInterval(poll);poll=null;selectedProof.clear();clearConversation();marketWorkspace.clear();state.sel=null;state.data=null;state.pool=null;window.__qhooksPool=null;document.dispatchEvent(new CustomEvent('qhooks:pool',{detail:null}));state.loading=false;state.loadError=null;clearMarketView();$('qxt-sync').textContent='';restoreSelectionURL();},
 onFailure(error,next){stopTokenPush();priceBurst.stop();mseq++;onchainEvm.clear();clearInterval(poll);poll=null;state.pool=null;window.__qhooksPool=null;document.dispatchEvent(new CustomEvent('qhooks:pool',{detail:null}));state.loading=false;state.loadError=error.message||'Could not load this token. Choose it again to retry.';state.data=null;marketWorkspace.failMarket(selectedContext(),error);marketWorkspace.failRisk(selectedContext(),Error('Market metadata is unavailable; checks were not loaded.'));clearMarketView(error.view||'Token unavailable');$('qxt-sync').textContent=state.loadError;void marketPosition?.refresh({force:true}); /* walletchains: a token with no market still shows what the wallet holds */
  if(error.resolution||!error.venue&&!/ is in its sale \(/.test(error.message||'')){state.sel=null;document.dispatchEvent(new CustomEvent('qxt:clear'));resolutionView.show({state:error.code==='not_found'?'not_found':'unavailable',target:next.target,retry:()=>next.target.kind==='launch'?select(next.target.chainId,next.target.controller):selectExternal(next.target.chainId,next.target.address)});}
  else resolutionView.clear();
  // mktsearch: a venue line (a launchpad curve, no pool yet) carries its link, painted after the failure settles.
  if(error.link?.href){const msg=state.loadError,link=error.link;setTimeout(()=>{const el=$('qxt-sync');if(!el||el.textContent!==msg)return;const a=document.createElement('a');a.href=link.href;a.target='_blank';a.rel='noopener';a.textContent=link.text||'Open';el.replaceChildren(msg+' ',a);},0);}},
 onBlocked(){restoreSelectionURL();$('qxt-sync').textContent='Finish the current trade or resolve its funded recovery before changing tokens.';},
});
function backToTokens(){return selectionFlow.clear();}
// Capture before the feed's UI handlers so busy/recovery views cannot be hidden.
for(const type of ['click','keydown'])document.addEventListener(type,event=>{
 if(type==='keydown'&&closeTerminalOverlayOnEscape(event,document))return;
 const back=type==='click'?event.target.closest?.('.qxfd-back'):event.key==='Escape'&&!document.body.classList.contains('qxt-discover-mode')&&!document.querySelector('dialog[open]');
 if(!back)return;if(!backToTokens()){event.preventDefault();event.stopImmediatePropagation();}
},true);
document.addEventListener('qxt:discover',event=>{if(!backToTokens()){event.preventDefault();event.stopImmediatePropagation();}},true);
// Search is navigation only. Keep the selected token/history until a row is
// chosen, but never conceal a busy trade or funded recovery behind discovery.
document.addEventListener('qxt:search',event=>{
 if(!ticket.canSelect()){event.preventDefault();event.stopImmediatePropagation();$('qxt-sync').textContent='Finish the current trade or resolve its funded recovery before changing tokens.';}
},true);
window.qxTerminal = { quickForChain, library:tokenLibrary, selectExternal, select, quickBuyExternal, backToTokens, get state() { return state; }, display: () => marketDisplay(), chart: () => chart ? { chart, candles, volume, element: $('qxt-chart') } : null, onMarkets(fn) { marketListeners.add(fn); fn(state.markets); return () => marketListeners.delete(fn); } };
document.dispatchEvent(new CustomEvent('qxt:ready'));
loadActivity(true);
renderTools(); renderPane();
let linkRevision = 0;
// A pasted contract link (#t=) for a token launched on QHooks opens its own market (#m=),
// which reads price and trades from the pool instead of outside data providers.
export async function qhooksMarketFor(chain,token,fetcher=fetch){
  if(chain==='solana')return null;
  // The market directory rejects Elysium (400): find Elysium launches in the launch feed instead (2026-11-10).
  if(chain==='99901'){try{const r=await fetcher('/api/terminal/feed?chain=99901',{headers:{accept:'application/json'},signal:AbortSignal.timeout(4000)});if(!r.ok)return null;
   const m=((await r.json()).markets||[]).find(x=>String(x.chainId)==='99901'&&String(x.token||'').toLowerCase()===token&&/^0x[0-9a-f]{40}$/.test(String(x.controller||'').toLowerCase()));return m?String(m.controller).toLowerCase():null;}catch{return null;}}
  try{const r=await fetcher('/api/markets?chain='+encodeURIComponent(chain)+'&q='+encodeURIComponent(token)+'&limit=5',{headers:{accept:'application/json'},signal:AbortSignal.timeout(4000)});if(!r.ok)return null;
   const j=await r.json();const row=(j.rows||[]).find(x=>String(x.chainId)===String(chain)&&String(x.token||'').toLowerCase()===token&&/^0x[0-9a-f]{40}$/.test(String(x.controller||'').toLowerCase()));
   return row?String(row.controller).toLowerCase():null;}catch{return null;}
}
function rejectTokenLink(target={}){
 const hash=location.hash;if(!selectionFlow.clear())return false;
 if(hasTokenLinkIntent(hash))history.replaceState(history.state,'',location.pathname+location.search+hash);
 resolutionView.show({state:'not_found',target});return false;
}
async function openTerminalHash(hash) {
  const route = parseTerminalHash(hash), revision = ++linkRevision;
  if(!route){if(hasTokenLinkIntent(hash)){rejectTokenLink();return true;}return false;}
  let { kind, chain, address, trade } = route;
  if (kind === 't') {
    // mktsearch: the directory search for a pasted address can be a cold read (up to its 4 s cap). Past 1.5 s the outside
    // page opens, and if the address turns out to be a QHooks launch the page switches to its market when the answer lands.
    const lookup = qhooksMarketFor(chain, address);
    let controller = await Promise.race([lookup, new Promise(r => setTimeout(() => r(undefined), 1500))]);
    if (revision !== linkRevision) return true;
    if (controller === undefined) {
      controller = null;
      void lookup.then(c => {
        if (!c || revision !== linkRevision || state.sel?.chainId !== chain || state.sel?.ext !== address) return;
        history.replaceState(history.state, '', location.pathname + location.search + '#m=' + chain + ':' + c);
        void select(chain, c);
      });
    }
    if (controller) {
      const params = new URLSearchParams(String(hash || '').replace(/^#/, ''));params.delete('t');
      const rest = params.toString();
      history.replaceState(history.state, '', location.pathname + location.search + '#m=' + chain + ':' + controller + (rest ? '&' + rest : ''));
      kind = 'm'; address = controller;
    }
  }
  const opened=await(kind==='m'?select(chain,address):selectExternal(chain,address));
  if(!opened||state.data?.resolution?.state==='unpriced')return true;
  const active = () => revision === linkRevision && state.sel?.chainId === chain && (kind === 'm' ? state.sel.controller === address : state.sel.ext === address);
  if (active() && state.data && trade) {
    if(kind==='m'){const run=selectionFlow.current();if(!await run?.ticketReady||!run.active())return true;}
    if(!active())return true;
    const token = kind === 'm' ? state.data.meta.token : address;
    await applyTradePrefill($('qxt-ticket'), trade, { active, balanceOf: () => readTokenBalance({ chain, address: token, wallet: trade.wallet }) });
  }
  return true;
}
// A link opened while the terminal is already open switches the token and fills its ticket.
addEventListener('hashchange', event => {
 if(!ticket.canSelect()){selectionFlow.clear();event.stopImmediatePropagation();return;}
 if(!parseTerminalHash(location.hash)){if(hasTokenLinkIntent(location.hash))rejectTokenLink();else backToTokens();return;}
 linkTool = toolFromLink(location.hash);
 openTerminalHash(location.hash).catch(e=>{$('qxt-sync').textContent=e.message||'Could not open that token';});
},true);

const hash = location.hash.slice(1);
try {
  if (hash.startsWith('pool=')) await openPoolLink(decodeURIComponent(hash.slice(5)));
  else if (!await openTerminalHash(hash)) document.dispatchEvent(new CustomEvent('qxt:discover'));
} catch (e) { $('qxt-sync').textContent = e.message || 'Could not open that launch'; }

await loadFeed();
function refreshPriceClock(){
 if(!state.data?.summary||document.hidden)return;const s=marketDisplay()?.summary||{},key=[s.priceAt,!!s.pricesRefreshing,s.priceUsd,s.price,Math.floor(Date.now()/15000)].join('|');if(key!==renderedPriceAge){renderHead();document.dispatchEvent(new CustomEvent('qxt:paint'));}
}
function refreshHistoryClocks(){
 if(document.hidden)return;
 refreshHistoryPresentation({data:marketDisplay(),chartElement:$('qxt-chart'),message:$('qxt-chart-empty'),tapeElement:tapeControls.element,pane:state.pane==='trades'?$('qxt-pane'):null,rows:tradeTape.receivedRows(),renderChart,renderTape:renderPane,formatPrice:value=>'$'+chartPrice(value)});
}
setInterval(() => { if (!document.hidden){loadFeed();renderWorkspace();refreshHistoryClocks();refreshPriceClock();} }, 15000);
document.addEventListener('visibilitychange',refreshHistoryClocks);
setInterval(() => { if (!document.hidden && state.markets.some(m => (m.auctionEndsAt || m.opensAt || 0) > now())) renderFeed(); }, 1000);

openTerminalView(initialTerminalView, document);

// Phones: a bottom bar to jump between the launch list, the chart and the trade ticket.
for (const b of document.querySelectorAll('.qxt-mnav button')) b.addEventListener('click', () => document.querySelector(b.dataset.to)?.scrollIntoView({ block: 'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth' }));
$('qxt-stats').tabIndex=0;$('qxt-stats').setAttribute('aria-label','Market statistics; scroll for more');
matchMedia('(max-width:760px)').addEventListener?.('change',()=>renderWorkspace());

// DLMM is presence-gated and leaves existing trade actions intact.
import {mountDlmmToken} from "/qx-sol-dlmm-panel.safe9-4c7e0c0dfb.session-ad7380e7c967.walletpoll-38DAEC33.walletloop-12adcf1d2ee5.ink-7af516aa-464e8a8e8a25.locks2-4a02db9703.mjs";
void mountDlmmToken({getToken:()=>state.sel?{chainId:String(state.sel.chainId),mint:state.sel.ext||state.data?.mint||state.sel.controller}:null});
