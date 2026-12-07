// New setup/deposit admission only. Existing policies remain readable and withdrawable.
// Native currency is always admitted. ERC-20s are explicit per-chain assets, never symbols.
const rows = [
 ['8453','Base','ETH','0x4200000000000000000000000000000000000006'],
 ['4663','Robinhood Chain','ETH','0x0bd7d308f8e1639fab988df18a8011f41eacad73','0x5fc5360d0400a0fd4f2af552add042d716f1d168'],
 ['1','Ethereum','ETH','0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'],
 ['42161','Arbitrum One','ETH','0x82af49447d8a07e3bd95bd0d56f35241523fbab1'],
 ['56','BNB Chain','BNB','0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c'],
 ['99901','Elysium','HYPE','0xba876237b0f021a6c6d852d6c26e107997cc5e81'],
 ['143','Monad','MON','0x3bd359c1119da7da1d913d1c4d2b7c461115433a'],
 // Preserve the already available Arc browser path; it is not a new QPairs deployment target.
 ['5042','Arc','USDC']
];
export const QWALLET_CHAINS=Object.freeze(rows.map(([id,name,nativeSymbol,...tokens])=>Object.freeze({id,name,nativeSymbol,tokens:Object.freeze(tokens),defaults:Object.freeze(id==='4663'?[tokens[1]]:[])})));
export function qwalletChain(id='4663'){
 const chain=QWALLET_CHAINS.find(c=>c.id===String(id));
 if(!chain)throw new TypeError('Unsupported QWallet chain');
 return chain;
}
export function checkNewWalletAssets(chainId,tokens){
 const chain=qwalletChain(chainId);
 if(!Array.isArray(tokens)||tokens.some(t=>!chain.tokens.includes(t)))throw new TypeError('Choose supported token contracts for '+chain.name+'. Existing QWallet policies can still be imported.');
 return tokens;
}
export async function requirePlainOwner(request,owner){
 const code=await request('eth_getCode',[owner,'latest']);
 if(code!=='0x')throw new TypeError('Use a wallet address without deployed or delegated code for this QWallet setup.');
}
