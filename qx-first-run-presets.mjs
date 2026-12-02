import {PROFILE_CHAINS,TRADING_PROFILE_KEY,createTradingProfiles} from './qx-trading-preferences.mjs';
import {scopedTradingStorage} from './qx-trade-settings-store.mjs';
export const FIRST_RUN_PRESETS=Object.freeze(['10','25','100']);
export function firstRunPresetValues(values){
 if(!Array.isArray(values)||values.length!==3)throw Error('Enter three buy amounts.');
 const out=values.map(value=>String(value).trim());
 if(out.some(v=>!/^(?:0|[1-9]\d{0,11})(?:\.\d{1,18})?$/.test(v)||!/[1-9]/.test(v)))throw Error('Enter positive USD amounts, with up to 18 decimal places.');
 if(new Set(out.map(Number)).size!==3)throw Error('Choose three different buy amounts.');
 return out;
}
export function firstRunPresets(owner,store,chain='8453'){
 const scoped=scopedTradingStorage(store,{owner:()=>owner});
 try {const saved=JSON.parse(scoped.getItem(TRADING_PROFILE_KEY)||'null');if(saved?.chains?.[chain])return createTradingProfiles(scoped).snapshot(chain).profile.amounts.usd.slice(0,3);}catch{}
 return [...FIRST_RUN_PRESETS];
}
export function saveFirstRunPresets(owner,values,{store,target=globalThis.window}={}){
 const amounts=firstRunPresetValues(values),scoped=scopedTradingStorage(store,{owner:()=>owner});
 // Stage changes through the existing model first, so validation cannot partially update chains.
 const pending=new Map(),staged={getItem:key=>pending.has(key)?pending.get(key):scoped.getItem(key),setItem:(key,value)=>pending.set(key,value)};
 const profiles=createTradingProfiles(staged);
 for(const chain of PROFILE_CHAINS){
  const state=profiles.snapshot(chain),profile=state.profile;
  let fourth=profile.amounts.usd[3];
  if(amounts.includes(fourth))fourth=['500','1000','1','2'].find(v=>!amounts.includes(v));
  profile.amounts.usd=[...amounts,fourth];profiles.save(chain,profile,state.revision);
 }
 if(!store?.setItem)throw Error('Settings could not be saved on this device.');
 // Keep the owner-scoped profile key and the Pulse USD key; no tour-only preference store.
 const oldProfiles=scoped.getItem(TRADING_PROFILE_KEY),oldSize=store.getItem('qh-qb-usd'),oldNative=store.getItem('qh-qb-native');
 try {
  scoped.setItem(TRADING_PROFILE_KEY,pending.get(TRADING_PROFILE_KEY));
  store.setItem('qh-qb-native','0');store.setItem('qh-qb-usd',amounts[0]);
  if(store.getItem('qh-qb-usd')!==amounts[0]||createTradingProfiles(scoped).snapshot('8453').profile.amounts.usd.slice(0,3).join('|')!==amounts.join('|'))throw Error('Settings did not save.');
 }catch(error){
  try{if(oldProfiles==null)scoped.removeItem(TRADING_PROFILE_KEY);else scoped.setItem(TRADING_PROFILE_KEY,oldProfiles);for(const [key,value]of [['qh-qb-usd',oldSize],['qh-qb-native',oldNative]]){if(value==null)store.removeItem(key);else store.setItem(key,value);}}catch{}
  throw Error('Settings could not be saved on this device. Try again.');
 }
 target?.QHQuickBuy?.setSize?.(Number(amounts[0]));
 return amounts;
}
