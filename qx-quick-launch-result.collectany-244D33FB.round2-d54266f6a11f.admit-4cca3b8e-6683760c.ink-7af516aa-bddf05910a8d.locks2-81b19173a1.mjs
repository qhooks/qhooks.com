import {marketPath} from './qx-quick-launch-core.collectany-A9AEC276.round2-7aaeb949a6fa.admit-4cca3b8e-88f620db.ink-7af516aa-f1c66eef594e.locks2-51e85924f5.mjs';
import {launchPostLink} from './qx-launch-prefill.collectany-AC349CE5.round2-b9eca88653c3.admit-4cca3b8e-f08c9f26.ink-7af516aa-d752f4b1b789.locks2-7a01be385e.mjs';
// Receipt presentation only. Called after a confirmed successful factory receipt.
export function paintQuickLaunchResult({doc=globalThis.document,chain,name,symbol,image,token,hash}){
 const $=id=>doc.getElementById('qq-'+id);
 $('done').hidden=false;$('launch').hidden=true;
 $('done-name').textContent=name.trim()+' ('+symbol.trim().toUpperCase()+') · '+chain.name;
 $('token').textContent=token;$('open-market').href=marketPath(chain.id,token);$('tx').href=chain.explorer+'/tx/'+hash;
 const x=launchPostLink({name,ticker:symbol,chainName:chain.name,chainId:chain.id,token}),post=$('post-x');if(post){post.hidden=!x;if(x)post.href=x;}
 const art=$('share-image');if(art){art.src=image;art.hidden=!image;}
}
