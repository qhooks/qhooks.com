import {tokenTopic,parseTokenTopic,validEvent,createEventWindow,ingestHealthy} from './qx-token-live-core.mjs';
// A shared tab registry: native chart, TV and tape may subscribe without multiplying source sockets.
export function createTokenLiveClient({win=globalThis,doc=globalThis.document,now=Date.now,WebSocketImpl=globalThis.WebSocket,setTimer=setTimeout,clearTimer=clearTimeout}={}){
 const topics=new Map();let enabled=false,checked=false,checking=null, walletHooked=false;
 function status(topic,on){if(topic.healthy===on)return;topic.healthy=on;for(const s of topic.subs)s.onStatus?.(on);}
 function stop(t){t.generation++;clearTimer(t.retry);clearTimer(t.watchdog);clearTimer(t.freshness);t.retry=t.watchdog=t.freshness=null;status(t,false);const ws=t.ws;t.ws=null;try{ws?.close();}catch{}}
 function active(t){return !doc?.hidden && [...t.subs].some(s=>!s.visible||s.visible());}
 function connect(t){
  if(t.ws||!enabled||!active(t))return;const gen=++t.generation;let ws;
  try{const url=new URL('/api/live/ws',win.location.origin);url.protocol=url.protocol==='https:'?'wss:':'ws:';url.searchParams.set('topic',t.name);ws=new WebSocketImpl(url.href);t.ws=ws;}catch{retry(t);return;}
  const current=()=>t.ws===ws&&t.generation===gen;
  function watchdog(){clearTimer(t.watchdog);t.watchdog=setTimer(()=>{if(current()){stop(t);retry(t);}},35000);}
  ws.onopen=()=>{if(!current())return;watchdog();wallet(t);};
  ws.onmessage=({data})=>{if(!current()||typeof data!=='string'||data.length>16384)return;
   let e;try{e=JSON.parse(data);}catch{stop(t);retry(t);return;}
   if(!validEvent(e,t.parsed)){stop(t);retry(t);return;}watchdog();
   if(e.type==='ready'||e.type==='heartbeat'){
    if(e.type==='ready'){t.failures=0;t.seen.clear();}
    const received=now();clearTimer(t.freshness);
    const freshness=()=>{if(!current())return;const good=ingestHealthy(e,Math.max(0,now()-received));status(t,good);if(good)t.freshness=setTimer(freshness,500);};freshness();return;
   }
   if(e.type==='reset'){stop(t);for(const s of t.subs)s.onReset?.();retry(t);return;}
   if(e.type==='trade'&&!t.seen.add(e.id))return;
   for(const s of t.subs){if(s.visible&&!s.visible())continue;if(e.type==='balance'&&String(s.wallet?.()||'').toLowerCase()!==e.wallet)continue;s.onEvent?.(e);}
  };
  const failed=()=>{if(!current())return;stop(t);retry(t);};ws.onerror=failed;ws.onclose=failed;
 }
 function retry(t){if(!t.subs.size||!active(t)||t.retry)return;status(t,false);t.retry=setTimer(()=>{t.retry=null;connect(t);},Math.min(30000,1000*2**Math.min(t.failures++,5)));}
 function wallet(t){const wallets=[...new Set([...t.subs].map(s=>String(s.wallet?.()||'').toLowerCase()).filter(Boolean))];
  // One current EVM identity per tab. Never persist wallet to a topic or server snapshot.
  try{if(t.ws?.readyState===1)t.ws.send(JSON.stringify({type:'wallet',wallet:wallets[0]||null}));}catch{}
 }
 async function check(){if(checked)return enabled;if(checking)return checking;return checking=Promise.resolve(win.fetch('/api/live/token-status',{cache:'no-store'})).then(r=>r.ok?r.json():null).then(b=>{enabled=b?.enabled===true;checked=true;return enabled;}).catch(()=>{checked=true;return false;});}
 function watch({chainId,token,...subscriber}){
  if(!walletHooked&&win.QHWallet?.on){walletHooked=true;win.QHWallet.on(()=>{for(const t of topics.values())wallet(t);});}
  const name=tokenTopic(chainId,token);if(!name)return {healthy:()=>false,close(){},refresh(){}};
  let t=topics.get(name);if(!t)topics.set(name,t={name,parsed:parseTokenTopic(name),subs:new Set(),ws:null,generation:0,failures:0,seen:createEventWindow(),healthy:false});
  t.subs.add(subscriber);subscriber.onStatus?.(t.healthy);void check().then(()=>{if(t.subs.size)connect(t);});
  return {healthy:()=>t.healthy,refresh(){wallet(t);if(active(t))connect(t);else stop(t);},close(){subscriber.onStatus?.(false);t.subs.delete(subscriber);if(!t.subs.size){stop(t);topics.delete(name);}else wallet(t);}};
 }
 function visibility(){for(const t of topics.values()){if(active(t))connect(t);else stop(t);}}
 doc?.addEventListener?.('visibilitychange',visibility);
 return {watch,dispose(){doc?.removeEventListener?.('visibilitychange',visibility);for(const t of topics.values())stop(t);topics.clear();},get size(){return topics.size;}};
}
let shared;
export function watchToken(options){return (shared ||= createTokenLiveClient()).watch(options);}
