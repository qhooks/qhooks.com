import {keccak_256} from '/full-launch/prototypes/qpools/client/vendor/hashes/sha3.js';
export const UPGRADE_CHAIN_IDS=Object.freeze(['4663','8453','1','42161','56','99901','143']);
export const PQ_UPGRADE_DEPLOYMENT=Object.freeze({
 verifier:'0xe316dbdc9e97b98d21c9523d459efef41942a8c8',
 creator:'0x9b1559adc9b9c2dce8a32957f3024f3393ae5bf3',
 verifierHash:'0x7496baffa6ffd9f441630ec234875d604b20d797c422ef13894d464699fa8ffa',
 creatorHash:'0xef6526325c5a73269ee1f7d239999980f61c3f3257c207f6d743fbbf48359dfe'
});
const A=/^0x[0-9a-f]{40}$/i,ID=/^0x[0-9a-f]{64}$/i;
export function upgradeFactories(chain){
 if(!chain||!UPGRADE_CHAIN_IDS.includes(String(chain.id)))return[];
 return [...new Set(['simpleLaunch','simpleLaunchNext','simpleLaunchClean','simpleLaunchPairs','simpleLaunchMulti'].map(key=>typeof chain[key]==='string'?chain[key]:chain[key]?.address).filter(value=>A.test(value??'')&&!/^0x0{40}$/i.test(value)).map(value=>value.toLowerCase()))];
}
export function upgradeMarketPools(chain,meta){
 const factories=new Set(upgradeFactories(chain));const seen=new Set();const out=[];
 for(const pool of meta?.pools??[]){const factory=String(pool?.key?.hooks??'').toLowerCase(),id=String(pool?.id??'').toLowerCase();
  if(!factories.has(factory)||!ID.test(id)||seen.has(factory+':'+id))continue;
  seen.add(factory+':'+id);out.push({chainId:String(chain.id),factory,id});
 }
 return out;
}
export function upgradeRuntimeMatches(code,expected){
 if(typeof code!=='string'||!/^0x(?:[0-9a-f]{2})+$/i.test(code))return false;
 const bytes=Uint8Array.from(code.slice(2).match(/../g),x=>parseInt(x,16));
 return '0x'+Array.from(keccak_256(bytes),x=>x.toString(16).padStart(2,'0')).join('')===expected;
}
export function decodeUpgradeLaunch(data){
 if(typeof data!=='string'||!/^0x[0-9a-f]+$/i.test(data)||data.length<2+9*64||((data.length-2)%64)!==0)throw Error('Launch controls could not be read.');
 const address=i=>{const word=data.slice(2+i*64,2+(i+1)*64);if(!/^0{24}[0-9a-f]{40}$/i.test(word))throw Error('Launch controls returned an invalid address.');return '0x'+word.slice(24).toLowerCase();};
 return{token:address(0),creator:address(7),payout:address(8)};
}

export function upgradeLookupCandidates(chain,id){
 const value=String(id??'').trim().toLowerCase();
 if(!ID.test(value))throw Error('Enter the 0x launch ID from your launch receipt (64 hex characters).');
 const factories=upgradeFactories(chain);if(!factories.length)throw Error('Choose a supported launch network.');
 return factories.map(factory=>({chainId:String(chain.id),factory,id:value}));
}
