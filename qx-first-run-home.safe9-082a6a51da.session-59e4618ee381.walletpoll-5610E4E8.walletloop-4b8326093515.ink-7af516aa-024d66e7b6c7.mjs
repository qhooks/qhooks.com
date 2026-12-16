// Uses the app's preference validation and local store. No alternate preference key.
import {HOME_CHAINS,homeAssets,DEFAULT_HOME,homeKey,homePref,loadLocalHome,saveLocalHome,inferHome} from './qx-home-core.ink-7af516aa-f3c32718b173.mjs';
import {saveFirstRunSolana} from './qx-first-run-solana.mjs';
// Owner-selected tour families, admitted only through the app's shared Home registry and validator.
const choices=['USDC','ETH','SOL','HYPE','BNB'].flatMap(asset=>{
 const chainId=[DEFAULT_HOME.chainId,...HOME_CHAINS].find(id=>homeAssets(id).some(token=>token.symbol===asset));
 if(chainId===undefined)return [];
 try{return [homePref({chainId,asset})];}catch{return [];}
});
export const FIRST_RUN_COINS=Object.freeze(choices.map(pref=>pref.asset));
export const FIRST_RUN_HOME_CHAINS=Object.freeze(Object.fromEntries(choices.map(pref=>[pref.asset,pref.chainId])));
const destinations=FIRST_RUN_HOME_CHAINS;
const supportedHome=value=>{
 if(!FIRST_RUN_COINS.includes(value?.asset))return {...DEFAULT_HOME};
 try{return {...homePref(value),...(value.inferred?{inferred:true}:{})};}catch{return {...homePref({chainId:destinations[value.asset],asset:value.asset}),inferred:true};}
};
export function firstRunHome(owner,store,{rows=[],balance=null}={}) {
 try {if(store?.getItem(homeKey(owner)))return supportedHome(loadLocalHome(owner,store));}catch{}
 const inferred=inferHome(rows);
 // /new already computes the Home family from linked holdings; reuse that reading.
 if(FIRST_RUN_COINS.includes(balance?.home))return supportedHome({...inferred,asset:balance.home,chainId:destinations[balance.home]});
 return supportedHome(inferred);
}
export function firstRunHomeValue(coin,current=DEFAULT_HOME) {
 if(!FIRST_RUN_COINS.includes(coin))throw Error('Choose a Home coin.');
 // Preserve the current chain and sell preference for the selected family.
 const candidate={chainId:current.asset===coin?current.chainId:destinations[coin],asset:coin,sellsGoHome:current.sellsGoHome!==false};
 try{return homePref(candidate);}catch{throw Error(coin+' Home could not be saved. Your previous Home is unchanged.');}
}
export async function saveFirstRunHome(owner,coin,{store,current,signal,assertCurrent=()=>{},target=globalThis.window,onLocalSave=()=>{},loadCurrency=()=>import("/qx-home-currency.safe9-495448f1e4.session-427a8ab9d013.walletpoll-8F4499A9.walletloop-cc189edc751f.ink-7af516aa-c6da9054488e.mjs")}={}) {
 assertCurrent();if(coin==='SOL'&&FIRST_RUN_COINS.includes('SOL')){
  const saved=loadLocalHome(owner,store);
  if(owner&&saved.chainId==='solana'&&saved.asset==='SOL'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(saved.solanaWallet||'')){onLocalSave(saved);return {pref:saved,sync:'saved'};}
  return saveFirstRunSolana({owner,target,signal,assertCurrent,onLocalSave});
 }
 const pref=firstRunHomeValue(coin,current);
 saveLocalHome(owner,pref,store);
 // saveLocalHome tolerates unavailable storage. Verify before saying Saved.
 if(!store?.getItem(homeKey(owner))||loadLocalHome(owner,store).asset!==coin)throw Error('Home could not be saved on this device. Try again.');
 target?.dispatchEvent(new CustomEvent('qhooks:home',{detail:{owner,pref}}));
 onLocalSave(pref);
 // Local is usable immediately. Do not enter saveHomePref's sign-in branch.
 if(owner){
  let currency;try{currency=await loadCurrency();}catch{assertCurrent();return {pref,sync:'local'};}assertCurrent();const headers=currency.homeHeaders(owner,store);
  if(headers.authorization||headers['x-qhooks-privy-token']||headers['x-qhooks-tg-init']){
   try {await currency.saveHomePref(owner,pref,{store,fetchImpl:(url,init)=>globalThis.fetch(url,{...init,signal:AbortSignal.timeout(2000)})});assertCurrent();}catch{assertCurrent();return {pref,sync:'local'};}
  }
 }
 return {pref,sync:'local'};
}
