import {fetchRead} from './qx-community-retry.mjs';
import {newsMarketRows, newsSignal, hasNewsQuote} from './qx-news-data.mjs';
import {mountLaunchAlerts} from "/qx-news-t3.safe9-0796220251.session-c8ae38252c5b.walletpoll-8CBE63D0.walletloop-94f4c4bbe98e.ink-7af516aa-325e0b90d9b3.locks2-c60c381955.mjs";
import {mountDevUpdates} from "/qx-news-l5.safe9-0069de7452.session-072ae8d9d2e2.walletpoll-5807195F.walletloop-a289353ebdf3.ink-7af516aa-fd3a11fdbcd3.locks2-995d08ed15.mjs";
import {mountQuickProof} from './qx-news-t4.mjs';
import {mountPastedPostLaunch} from './qx-x-launch.mjs';
import {laneShell} from "/qx-a/pages/markets-shell.safe9-a804e77ce7.safe9r2-1ef6dc265c.session-232dfae2bdfd.walletpoll-68DFAC10.walletloop-86bf72622910.ink-7af516aa-55304216f9b4.locks2-e59a850590.mjs";
import {node,ago,usd,empty,visibleTask} from './qx-news-ui.mjs';
import {mountTrends} from './qx-news-trends.mjs';
import {mountXEmbed} from './qx-x-embed.mjs';
import {mountAggregator} from './qx-news-aggregator.mjs';
const shell=laneShell({active:'news',mode:'app',title:'News',back:'/terminal',art:false});if(shell.footer)shell.footer.hidden=true;
// Use the shared wallet flow; only shorten its disconnected header label here.
const connectLabel=()=>{for(const button of shell.slots.wallet.querySelectorAll('button'))if(button.textContent.trim()==='Connect wallet'){button.textContent='Connect';if(button.getAttribute('aria-label')==='Connect wallet')button.setAttribute('aria-label','Connect');}};
const walletLabels=new MutationObserver(connectLabel);walletLabels.observe(shell.slots.wallet,{childList:true,characterData:true,subtree:true});connectLabel();
const $=id=>document.getElementById(id);let board=null,xSource=null,xControl=null;
const external=(href,attrs={},...kids)=>node('a',{href,target:'_blank',rel:'noopener noreferrer',...attrs},kids);
function filterHeadlines(){if(!board)return;const items=board.headlines.items;$('headline-rows').replaceChildren(...(items.length?items.map(e=>external(e.url,{class:'qn-headline'},node('span',{class:'qn-headline-meta'},node('span',{},e.source),node('time',{datetime:new Date(e.at).toISOString()},ago(e.at))),node('strong',{},e.title+' ↗'),node('span',{class:'qn-price-source'},e.licence))):[empty('Federal Reserve releases are refreshing. Explore the source links below.')]));}
const trends=mountTrends($('news-trends'));
const pastedPost=mountPastedPostLaunch($('news-x-post-launch'));
const aggregator=mountAggregator($('news-aggregator'));
function render(j){board=j;filterHeadlines();
 aggregator.setEnabled(j.aggregator?.enabled===true);$('news-headline-stack').hidden=j.aggregator?.enabled!==true;
 $('board-status').textContent='';
 const marketRows=newsMarketRows(j.markets);$('markets-strip').replaceChildren(...marketRows.map(m=>node('div',{class:'qn-market',...(m.stockToken?{'data-stock-at':m.observedAt}:{})},node('div',{class:'qn-market-name'},m.label||m.symbol,node('span',{},m.label?'RH / US '+({'US market open':'OPEN','US market closed':'CLOSED','Pre-market':'PRE','After hours':'AFTER'}[j.calendar.state]||'HOURS ?'):'USD / SPOT')),node('strong',{class:'qn-price','data-quote-at':m.observedAt||0},usd(m.price)),node('span',{class:'qn-price-source',title:m.source||''},m.refreshing?'Refreshing':m.source||''))));
 $('headlines-status').textContent=j.headlines.status==='available'?'FEDERAL RESERVE':'REFRESHING';
 $('headline-sources').replaceChildren(...j.headlines.sources.map(s=>node('p',{},external(s.home||s.terms,{},s.name+' ↗'),' · '+(s.enabled?'Headline display enabled.':s.reason+'.'))));
 $('mover-rows').replaceChildren(...(j.markets.movers?.length?j.markets.movers.map((m,i)=>node('a',{href:m.url,class:'qn-mover','data-mover-at':m.observedAt||0},node('span',{class:'qn-mover-rank'},String(i+1).padStart(2,'0')),node('span',{class:'qn-mover-name'},m.symbol,node('small',{},({'4663':'Robinhood','8453':'Base',solana:'Solana'}[m.chain]||m.chain))),node('b',{class:m.change>=0?'qn-up':'qn-down'},(m.change>=0?'+':'')+(m.change*100).toFixed(2)+'%'))):[empty('No recent mover quotes. Open markets to explore.')]));
 $('market-session').textContent=j.calendar.state;$('calendar-note').textContent=j.calendar.note;$('calendar-rows').replaceChildren(...j.calendar.events.slice(0,4).map(e=>external(e.url,{class:'qn-cal-row'},node('time',{datetime:new Date(e.at).toISOString()},new Date(e.at).toLocaleDateString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric'}),node('br'),new Date(e.at).toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})),node('div',{},node('strong',{},e.title),node('small',{},e.source)))));
 const nextSource=newsSignal(j.x?.list);$('news-signal-panel').hidden=!nextSource;if(nextSource!==xSource){xControl?.dispose();xControl=null;$('news-x').replaceChildren();xSource=nextSource;if(nextSource)xControl=mountXEmbed($('news-x'),{url:nextSource,label:'QHooks signal'});}
 clock();
}
const poll=visibleTask(async signal=>{try{const r=await fetchRead('/api/news/board',{signal,cache:'no-store'});if(!r.ok)throw Error('refresh_failed');const j=await r.json();if(!signal.aborted)render(j);}catch(e){if(e.name==='AbortError')return;$('board-status').textContent='Connection paused · tap Refresh to retry';if(!board)$('headline-rows').replaceChildren(empty('Headlines are refreshing. Try again in a moment.'));}},120000);
$('news-refresh').addEventListener('click',()=>void poll.refresh());
function clock(){if(document.hidden)return;$('news-clock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'UTC'})+' UTC';for(const el of document.querySelectorAll('[data-stock-at]'))el.hidden=!hasNewsQuote({price:1,observedAt:Number(el.dataset.stockAt)});for(const el of document.querySelectorAll('[data-quote-at]')){const at=Number(el.dataset.quoteAt);if(!at||at>Date.now()+30000||Date.now()-at>300000)el.textContent='Refreshing';}for(const el of document.querySelectorAll('[data-mover-at]')){const at=Number(el.dataset.moverAt);el.hidden=!at||at>Date.now()+30000||Date.now()-at>300000;}}document.addEventListener('visibilitychange',clock);clock();const ticker=setInterval(clock,1000);addEventListener('pagehide',()=>{clearInterval(ticker);trends.dispose();aggregator.dispose();xControl?.dispose();pastedPost.dispose();},{once:true});

mountQuickProof(document.getElementById("news-quick-proof"));

mountLaunchAlerts(document.getElementById("news-launch-alerts"));
mountDevUpdates(document.getElementById("news-dev-updates"));
addEventListener('pagehide',()=>walletLabels.disconnect(),{once:true});
