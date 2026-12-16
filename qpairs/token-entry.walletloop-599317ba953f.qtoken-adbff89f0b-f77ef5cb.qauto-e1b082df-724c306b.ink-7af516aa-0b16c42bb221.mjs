import * as E from '../vendor/ethers.mjs';
import {mountQTokenFlow} from './token-flow.qtoken-adbff89f0b-a373f938.qauto-e1b082df-3e05867b.mjs';
import {createLiveActions} from './live-actions.qtoken-adbff89f0b-77bd0bce.qauto-e1b082df-abc67c52.mjs';
import {loadEffectiveProfile} from './auto-profile.qauto-e1b082df-9f42531d.mjs';
let view,live;const root=document.getElementById('qpairs-flow'),query=new URLSearchParams(location.search);
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
async function activate(context){live?.dispose();view?.destroy();live=await createLiveActions(context);view=mountQTokenFlow(root,{symbol:context.symbol,chain:context.chain,actions:live});}
if(root&&query.get('qpairsDemo')==='1')view=mountQTokenFlow(root,{symbol:'TOKEN',chain:'Ethereum',mock:true});
else if(root){
 view=mountQTokenFlow(root,{symbol:'TOKEN',chain:'Choose your chain'});
 const settings=el('details'),summary=el('summary','Use your QWallet'),form=el('div');settings.className='qpair-card';settings.append(summary,form);root.before(settings);
 form.append(el('p','Create or choose a new QPair-capable QWallet (schema 4) and a public session key. Your secret keys stay in your signer.'));
 const field=(title,value)=>{const label=el('label',title),input=el('input');input.value=value||'';label.append(input);form.append(label);return input;};
 const path=location.pathname.match(/^\/token\/(\d+)\/(0x[0-9a-f]{40})$/i),routeChain=path?.[1]||query.get('chain'),routeToken=path?.[2]||query.get('token');
 const network=el('select'),label=el('label','Network');for(const [id,name]of [['4663','robinhood'],['8453','base'],['1','ethereum'],['42161','arbitrum'],['56','bnb'],['99901','elysium'],['143','monad']]){const option=el('option',name==='robinhood'?'Robinhood Chain':name[0].toUpperCase()+name.slice(1));option.value=name;option.dataset.chain=id;network.append(option);if(id===routeChain)network.value=name;}label.append(network);form.append(label);
 const underlying=field('Underlying token',routeToken),account=field('QWallet address'),id=field('Session ID',E.hexlify(crypto.getRandomValues(new Uint8Array(32)))),key=field('Session public key · use the key you backed up');
 const schemeLabel=el('label','Session key type'),scheme=el('select');for(const [v,name]of [['1','SLH-DSA-SHA2-128s'],['2','leanSPHINCS']]){const o=el('option',name);o.value=v;scheme.append(o);}schemeLabel.append(scheme);form.append(schemeLabel);
 const button=el('button','Check QWallet and pool'),status=el('p');status.setAttribute('role','status');form.append(button,status);
 button.onclick=async()=>{button.disabled=true;try{
  const {getWalletHub}=await import('/wallet-hub-fresh.walletloop-b4b912220552.ink-7af516aa-01c02587af4a.mjs'),hub=getWalletHub(window),c=hub.snapshot().current;if(!c)throw Error('Connect your wallet with the site’s Connect button first.');
  const chainId=Number(network.selectedOptions[0].dataset.chain);if(BigInt(c.chainId)!==BigInt(chainId))throw Error('Switch your wallet to the selected chain first.');
  const profile=await loadEffectiveProfile(network.value).catch(()=>({underlyings:[],pools:[]}));
  const plan=await(await fetch(`/qpairs/${network.value}.json`)).json();if(plan.status==='recipient-required')throw Error('Monad needs its fee recipient and contracts first.');
  const p=new E.BrowserProvider(c.entry.provider),factory=new E.Contract(plan.addresses.factory,['function tokenForUnderlying(address) view returns(address)'],p),qToken=await factory.tokenForUnderlying(underlying.value.trim());if(qToken===E.ZeroAddress)throw Error('Create this q-token from the release kit first.');
  const pool=profile.pools.find(x=>[x.key.currency0,x.key.currency1].some(a=>a.toLowerCase()===underlying.value.trim().toLowerCase()))?.key;const quote=pool?(pool.currency0.toLowerCase()===underlying.value.trim().toLowerCase()?pool.currency1:pool.currency0):E.ZeroAddress,under=new E.Contract(underlying.value.trim(),['function decimals() view returns(uint8)'],p),quoteToken=new E.Contract(quote,['function decimals() view returns(uint8)'],p);
  const quoteDecimals=quote===E.ZeroAddress?18:Number(await quoteToken.decimals()),decimals=Number(await under.decimals());
  const hop=buy=>({key:pool,zeroForOne:buy?pool.currency0.toLowerCase()===quote.toLowerCase():pool.currency0.toLowerCase()===underlying.value.trim().toLowerCase(),hookData:'0x'}),route=buy=>pool?({router:plan.router,manager:plan.manager,hops:[hop(buy)],wrapNative:E.ZeroAddress,feeOnInput:buy,feeBps:100}):null;
  await activate({chain:network.value,provider:c.entry.provider,account:account.value.trim(),qToken,sessionId:id.value.trim(),sessionPublicKey:key.value.trim(),scheme:Number(scheme.value),pool,buyRoute:route(true),sellRoute:route(false),decimals,quoteDecimals,symbol:'TOKEN'});status.textContent='QWallet selected. Review an action below.';
 }catch(e){status.textContent=e.shortMessage||e.message;}finally{button.disabled=false;}};

}
