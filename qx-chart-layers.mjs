import {CHART_LAYERS,layerPreferences,layerChart} from './qx-position-core.mjs';
import {markerTargetAtPoint} from './qx-marker-labels.mjs';
import {tvOverlay} from './qx-tv-layers.mjs';
const short=w=>String(w||'').slice(0,6)+'…'+String(w||'').slice(-4);
export function mountChartLayers({h,chartElement,getOwner,onChange,fetcher=(...a)=>fetch(...a),headersFor=()=>({}),storage=()=>globalThis.localStorage,now=Date.now,viewportWidth=()=>globalThis.innerWidth??chartElement.clientWidth,only=null}){
  const legend=h('div',{class:'qxt-layer-legend',role:'group',ariaLabel:'Chart marker layers'}),badges=h('div',{class:'qxt-layer-badges'}),list=h('section',{class:'qxt-layer-list',hidden:true,ariaLabel:'Chart activity'});
  chartElement.before(legend,list);chartElement.append(badges);
  let viewer='',prefs,rows=null,context=null,hookRisk=null,key='',flight=0,lastRead=-Infinity,clusters=[],markers=[],tapTargets=[],chart=null,series=null,bars=[],multiplier=1,returnFocus=null,symbol='',frame=null;
  const badgeNodes=new Map(),labelNodes=new Map(),barActivity=new Map();
  function close(){list.hidden=true;list.replaceChildren();returnFocus?.focus();returnFocus=null;}
  function syncViewer(chain){const owner=getOwner(chain)||'guest',next=chain+':'+owner;if(viewer===next)return;
    viewer=next;prefs=layerPreferences(viewer,{storage});clear();
    legend.replaceChildren(...CHART_LAYERS.filter(([id])=>!only||only.includes(id)).map(([id,title])=>h('button',{type:'button',class:'qxt-layer-chip','data-layer':id,ariaPressed:String(prefs.enabled[id]),onclick:e=>{prefs.toggle(id);e.currentTarget.setAttribute('aria-pressed',String(prefs.enabled[id]));close();onChange();}},h('span',{class:'qxt-layer-dot','data-layer':id,ariaHidden:'true'}),title)));
    paintHookRisk();
  }
  // chart-intel: the QProof hook answers for this pool, as context on the Hook chip and atop hook events.
  function hookRiskLine(){const p=hookRisk?.pools?.[0];if(!p)return '';return ['QProof hook check · '+p.levelLabel,...p.answers.filter(a=>a.known).map(a=>a.label+': '+a.headline)].join(' · ');}
  function paintHookRisk(){const chip=legend.querySelector('[data-layer=hooks]');if(!chip)return;const line=hookRiskLine();chip.title=line||'Hook events: fee and owner changes, keeper actions, same-block sells';if(hookRisk?.pools?.[0])chip.dataset.risk=hookRisk.pools[0].level;else delete chip.dataset.risk;}
  function setHookRisk(view){hookRisk=view&&Array.isArray(view.pools)?view:null;paintHookRisk();}
  function clear(){rows=null;context=null;key='';flight++;lastRead=-Infinity;clusters=[];markers=[];tapTargets=[];barActivity.clear();badges.replaceChildren();badgeNodes.clear();labelNodes.clear();close();}
  const amount=row=>row.quantity!=null&&Number.isFinite(Number(row.quantity))?Number(row.quantity).toLocaleString(undefined,{maximumSignificantDigits:8})+(symbol?' '+symbol:''):'—';
  function open(group,button){returnFocus=button;list.replaceChildren(h('div',{class:'qxt-layer-list-head'},h('strong',{},'Activity · '+new Date(group.time*1000).toLocaleString()),h('button',{type:'button',ariaLabel:'Close chart activity',onclick:close},'×')),
    h('ul',{},...group.rows.map(row=>h('li',{'data-row':row.layer+':'+row.id},h('strong',{class:'qxt-layer-side'},row.title+' · '+(row.side==='hook'?'Event':row.side==='call'?'Call':row.side==='buy'?'Buy':'Sell')),row.side==='hook'?'':h('span',{class:'qxt-layer-wallet'},[row.emoji,row.label||short(row.wallet)].filter(Boolean).join(' ')),row.side==='buy'||row.side==='sell'?h('span',{class:'qxt-layer-amount'},'Amount '+amount(row)):'',row.side==='call'&&Number.isFinite(row.change24h)?h('span',{class:'qxt-layer-result '+(row.change24h>=0?'up':'down')},'24h '+(row.change24h>=0?'+':'−')+Math.abs(row.change24h).toFixed(1)+'%'):'',row.text&&(row.side==='call'||row.side==='hook')?h('p',{},row.text):'',row.href&&/^\/call\/[a-z0-9%_-]+$/i.test(row.href)?h('a',{href:row.href},'Open call'):'',h('time',{dateTime:new Date(row.at).toISOString()},new Date(row.at).toLocaleTimeString())))));
    if(group.rows.some(r=>r.side==='hook')&&hookRiskLine())list.querySelector('ul').before(h('p',{class:'qxt-layer-context'},hookRiskLine()));
    list.hidden=false;list.querySelector('button').focus();
  }
  list.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
  function openBar(time,button){const group=barActivity.get(time);if(group)open(group,button||legend.querySelector('button'));}
  function openMarker(marker,button){openBar(marker.time,button||legend.querySelectorAll('button')[CHART_LAYERS.findIndex(([id])=>id===marker.layer)]);}
  function markerClick(event){
    // Canvas clicks need not identify a hovered object. Time selects the entire
    // activity bar, including events represented by its +n badge.
    const time=typeof event.time==='number'?event.time:markers.find(m=>m.id===event.hoveredObjectId)?.time??markerTargetAtPoint(tapTargets,event.point)?.time;
    openBar(time);
  }
  function schedulePlace(){if(frame!=null||typeof requestAnimationFrame!=='function')return;frame=requestAnimationFrame(()=>{frame=null;place();});}
  // auditC: the line stays plain. A layer the viewer turns on shows as short ticks
  // along the bottom of the plot, one tappable stack per bar that opens its activity.
  function placeTicks(width,height){
    const scale=chart.timeScale(),plotWidth=scale.width?.()??width,plotBottom=height-(scale.height?.()||0),byTime=new Map(),visible=new Set();
    for(const marker of markers){const group=byTime.get(marker.time)||[];group.push(marker);byTime.set(marker.time,group);}
    for(const [time,group]of byTime){
      const x=scale.timeToCoordinate(time);if(x==null||x<0||x>plotWidth)continue;
      const id='tick:'+time;let node=labelNodes.get(id);
      if(!node){node=h('button',{type:'button',class:'qxt-layer-tick','data-time':String(time),onclick:()=>openBar(node.layerTime,node)});labelNodes.set(id,node);badges.append(node);}
      node.layerTime=time;
      node.replaceChildren(...group.map(m=>{const mark=h('span',{class:'qxt-layer-tick-mark','data-layer':m.layer,ariaHidden:'true'});mark.style.background=m.color;return mark;}));
      const count=barActivity.get(time)?.rows.length||group.length;
      node.setAttribute('aria-label','Open '+count+' chart event'+(count===1?'':'s'));
      node.title=group.map(m=>m.row.title+' · '+(m.row.side==='call'?'Call':m.row.side==='buy'?'Buy':'Sell')).join(', ');
      node.style.left=(x-12)+'px';node.style.top=(plotBottom-20)+'px';visible.add(id);
    }
    for(const [id,node]of labelNodes)if(!visible.has(id)){node.remove();labelNodes.delete(id);}
  }
  function place(){if(!chart||!series)return;const height=chartElement.clientHeight,width=chartElement.clientWidth,visible=new Set(),plotBottom=height-(chart.timeScale().height?.()||0);
    placeTicks(width,height);tapTargets=[];
    for(const group of clusters){const x=chart.timeScale().timeToCoordinate(group.time),bar=bars.find(b=>b.time===group.time);if(x==null||!bar||x<0||x>width-50)continue;
      const y=series.priceToCoordinate((group.position==='belowBar'?bar.low:bar.high)*multiplier);if(y==null)continue;
      let button=badgeNodes.get(group.id);
      if(!button){button=h('button',{type:'button',class:'qxt-layer-more',onclick:()=>openBar(button.layerGroup.time,button)});badgeNodes.set(group.id,button);badges.append(button);}
      button.layerGroup=group;button.textContent='+'+group.hidden;button.setAttribute('aria-label',group.hidden+' more chart events');visible.add(group.id);
      button.setAttribute('data-time',String(group.time));
      button.style.left=Math.max(4,Math.min(width-90,x+14))+'px';button.style.top=Math.max(4,plotBottom-34-(group.position==='aboveBar'?38:0))+'px';
    }
    for(const [id,button]of badgeNodes)if(!visible.has(id)){button.remove();badgeNodes.delete(id);}
  }
  async function refresh({selection,from,to,force=false,tracked={}}){
    if(!selection?.token)return;syncViewer(selection.chainId);
    const owner=getOwner(selection.chainId),headers=owner?headersFor(selection.chainId,owner):{};
    let account=owner&&new Headers(headers).has('authorization')?(selection.chainId==='solana'?'solana:'+owner:owner):null;
    const track=selection.chainId==='solana'?[]:Object.keys(tracked||{}).filter(w=>/^0x[0-9a-f]{40}$/i.test(w)).map(w=>w.toLowerCase()).sort().slice(0,50);
    const next=JSON.stringify([selection.chainId,selection.controller||selection.token,selection.kind,from,to,account,track]);
    if(next!==key){rows=null;key=next;lastRead=-Infinity;flight++;}
    if(!force&&now()-lastRead<8000)return;lastRead=now();const turn=++flight;
    const q=new URLSearchParams({from:String(from),to:String(to)});if(selection.kind==='external')q.set('kind','token');if(account)q.set('wallet',account);if(track.length)q.set('track',track.join(','));
    try{
      const path='/api/terminal/layers/'+selection.chainId+'/'+(selection.controller||selection.token);
      let r=await fetcher(path+'?'+q,{headers:account?headers:{},cache:'no-store',signal:AbortSignal.timeout(8000)});
      if((r.status===401||r.status===403)&&turn===flight&&next===key){q.delete('wallet');account=null;r=await fetcher(path+'?'+q,{headers:{},cache:'no-store',signal:AbortSignal.timeout(8000)});}
      if(turn!==flight||next!==key)return;
      if(!r.ok){if(r.status===401||r.status===403){rows=null;onChange();}return;}
      const body=await r.json();if(turn!==flight||next!==key||body.wallet!==account||body.chainId!==String(selection.chainId)||(body.token!==selection.token&&String(body.market||'').toLowerCase()!==String(selection.controller||'').toLowerCase()))return;
      rows=body.layers;context=body.context||null;onChange();
    }catch{} // Keep the current window during a transient read failure.
  }
  function render({selection,data,position,chart:activeChart,series:activeSeries,bars:activeBars,tf,k=1,tracked={}}){
    syncViewer(selection.chainId);
    if(chart!==activeChart){chart?.unsubscribeClick?.(markerClick);chart?.timeScale?.().unsubscribeVisibleLogicalRangeChange?.(schedulePlace);chart=activeChart||null;chart?.subscribeClick?.(markerClick);chart?.timeScale?.().subscribeVisibleLogicalRangeChange?.(schedulePlace);}
    series=activeSeries;bars=activeBars;multiplier=k;symbol=data.meta.symbol||'';
    const owner=getOwner(selection.chainId),same=(a,b)=>selection.chainId==='solana'?a===b:String(a||'').toLowerCase()===String(b||'').toLowerCase();
    const local={you:(position?.markers||[]).map(r=>({...r,layer:'you',wallet:owner,label:'You'})),following:[],smart:[],calls:[],dev:[]};
    for(const t of data.trades||[]){const layer=t.trader&&data.meta.owner&&same(t.trader,data.meta.owner)?'dev':t.trader&&tracked[t.trader]?'following':null;if(!layer||same(t.trader,owner))continue; // walletpos: a trade with no trader (outside tape) is no "Dev" trade
      local[layer].push({id:t.tx+':'+t.idx,tx:t.tx,wallet:t.trader,at:t.ts*1000,side:t.buy?'buy':'sell',quantity:t.token,label:tracked[t.trader]||short(t.trader)});
    }
    const merged={};for(const [id]of CHART_LAYERS){const seen=new Set();merged[id]=[...(rows?.[id]||[]),...(local[id]||[])].filter(row=>{const id=[row.tx||row.id,row.wallet,row.side].join(':');if(seen.has(id))return false;seen.add(id);return true;}).sort((a,b)=>b.at-a.at).slice(0,200);}
    const result=layerChart(merged,bars,tf,prefs.enabled);clusters=result.clusters;markers=result.markers;barActivity.clear();
    for(const group of result.groups){const bar=barActivity.get(group.time)||{time:group.time,rows:[]};bar.rows.push(...group.rows);barActivity.set(group.time,bar);}
    for(const bar of barActivity.values())bar.rows.sort((a,b)=>a.at-b.at||String(a.id).localeCompare(String(b.id)));
    place();schedulePlace();
    for(const [id]of CHART_LAYERS)chartElement.dataset[id+'Markers']=String(result.markers.filter(m=>m.id.includes(':'+id+':')).length);
    chartElement.dataset.markerShapes=String(result.markers.length);chartElement.dataset.markerOverflow=String(clusters.length);
    return {...result,markers:result.markers.map(marker=>({...marker,text:''})),youEnabled:prefs.enabled.you,
      tv:tvOverlay(result,bars,{k,wide:chartElement.clientWidth>=768,symbol:data.meta.symbol||''})};
  }
  // Resize and zoom reposition +n buttons using the real series coordinates.
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(place):null;resize?.observe(chartElement);
  chartElement.addEventListener('pointerup',schedulePlace);chartElement.addEventListener('wheel',schedulePlace,{passive:true});
  chartElement.addEventListener('pointermove',event=>{if(event.buttons||event.pointerType==='touch')schedulePlace();},{passive:true});
  globalThis.addEventListener?.('resize',schedulePlace);
  globalThis.document?.fonts?.ready?.then(schedulePlace);
  return {refresh,render,place,clear,setHookRisk,openAt:time=>openBar(time),get enabled(){return prefs?.enabled;},get context(){return context;},element:legend};
}
