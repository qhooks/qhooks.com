import {marketPath} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.locks2-edf678972a.mjs';
import {launchPostLink} from './qx-launch-prefill.locks-ac349ce588.multi-ac2b1e50ca.poolfee-6d53cab10af6.collectany-B3873539.round2-0010b87f626e.admit-4cca3b8e-8b94728c.ink-7af516aa-00950bb67f0d.locks2-ebba72b360.mjs';
// Receipt presentation only. Called after a confirmed successful factory receipt.
export function paintQuickLaunchResult({doc=globalThis.document,chain,name,symbol,image,token,hash}){
 const $=id=>doc.getElementById('qq-'+id);
 $('done').hidden=false;$('launch').hidden=true;
 $('done-name').textContent=name.trim()+' ('+symbol.trim().toUpperCase()+') · '+chain.name;
 $('token').textContent=token;$('open-market').href=marketPath(chain.id,token);$('tx').href=chain.explorer+'/tx/'+hash;
 const x=launchPostLink({name,ticker:symbol,chainName:chain.name,chainId:chain.id,token}),post=$('post-x');if(post){post.hidden=!x;if(x)post.href=x;}
 const art=$('share-image');if(art){art.src=image;art.hidden=!image;}
}
