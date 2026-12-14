import {initializeLaunchChainEntry} from '/l140-launch-boot.mjs';
import {bindCompleteLaunchWorkspace} from "/trade-client/apps/marketplace-preview/l129-launch-page.safe9-2dc8759ab0.session-7c8e88566a28.collectany-AD856EA6.round2-39b5a47b8cee.walletloop-6de373c38e61.admit-4cca3b8e-fe100ef8.mjs";
import {bindLaunchJourney} from './l164-journey-page.collectany-FAE2B324.round2-78118d214725.admit-4cca3b8e-e270b5da.mjs';
import {bindTokenBrief} from './l170-token-brief-page.mjs';
import {bindLaunchLink} from './launch-links/prefill.mjs';
import {loadStudioClient} from './qx-launch-engine.collectany-DE970673.round2-fa032a9a2169.admit-4cca3b8e-dbeeeb53.mjs';
const entry=initializeLaunchChainEntry();let core=null;
const journey=bindLaunchJourney({blocked:entry.status==='blocked',snapshot:()=>core?.snapshot()||{}});
if(entry.status!=='blocked'){
 core=bindCompleteLaunchWorkspace({
  loadClient:async()=>journey.wrapClient(await loadStudioClient()),
  loadWrap:async()=>{const m=await import('/full-launch/packages/multichain-launch/native-wrap.mjs');return m.createNativeWrap;},
  loadArtifacts:async()=>Object.fromEntries(await Promise.all([
   ['toolkitText','toolkit.json',1000000],['metadataText','metadata.json',100000],['tokenText','token.json',20000],['policyText','dependencies.json',100000]
  ].map(async([key,name,limit])=>{const r=await fetch('/full-launch/'+name,{redirect:'error',cache:'no-store'});if(!r.ok)throw Error('Launch artifact unavailable: '+name);const text=await r.text();if(text.length>limit)throw Error('Launch artifact too large');return[key,text];})))
 });journey.render();
}
bindTokenBrief({blocked:entry.status==='blocked',snapshot:()=>core?.snapshot()||{}});
bindLaunchLink({blocked:entry.status==='blocked',snapshot:()=>core?.snapshot()||{}});
// Both launch paths share this release switch; the workspace also checks exact start pricing before signing.
import('./qx-create-release.mjs').then(({GUIDED_NEW_LAUNCHES,START_PRICING_HOLD})=>{if(GUIDED_NEW_LAUNCHES)return;const begin=document.getElementById('ql-begin');if(!begin)return;
 const note=document.createElement('p');note.id='ql-start-hold';note.className='qtd-need-image';note.setAttribute('role','status');note.textContent=START_PRICING_HOLD.replace('Quick launch above','Quick launch on /create');begin.after(note);begin.setAttribute('aria-disabled','true');
 begin.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();note.focus?.();},true);});
