import{mountLaunchAuthority}from'./qx-launch-authority-view.multi-891c81cd11.mjs';
const ADDRESS=/^0x[0-9a-f]{40}$/i;let current='',node=null,last=0;
function mount(){
 const match=/^#(?:m|t)=(1|8453|42161|56|4663|99901|143):(0x[0-9a-f]{40})(?:$|[&?])/i.exec(location.hash),pool=!location.hash?globalThis.__qhooksPool:null,official=!location.hash&&/^\/qhooks-token(?:\.html)?\/?$/.test(location.pathname);
 const chain=match?.[1]??String(pool?.chainId||(official?'4663':'')),token=match?.[2]??pool?.token??(official?'0x20429af7ca3b0ce4d99edbaa0693f26c5df05195':null),anchor=document.getElementById('ta-about')||document.getElementById('qxt-head'),host=anchor?.parentElement||document.querySelector('main');
 if(!host||!ADDRESS.test(token||'')||!/^(1|8453|42161|56|4663|99901|143)$/.test(chain)){node?.remove();node=null;current='';return;}
 const id=chain+':'+token.toLowerCase(),at=Date.now();if(current===id&&node?.isConnected&&(node.dataset.authorityState==='ready'||at-last<60000))return;
 node?.remove();current=id;last=at;node=mountLaunchAuthority({type:'token',chain,address:token});if(node){node.id='qxt-launch-authority';node.style.cssText='margin:16px 0;overflow-wrap:anywhere';if(anchor)anchor.after(node);else host.prepend(node);}
}
const afterRender=()=>queueMicrotask(mount);addEventListener('hashchange',afterRender);document.addEventListener('qhooks:pool',afterRender);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',afterRender,{once:true});else afterRender();
