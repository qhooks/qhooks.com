// A matching runtime does not prove constructor storage. Require the owner's exact CREATE.
// Read-only, no tracing, indexer, signing, credential, or network mutation.
const hash=v=>typeof v==='string'&&/^0x[0-9a-f]{64}$/i.test(v);
const quantity=v=>typeof v==='string'&&/^0x(?:0|[1-9a-f][0-9a-f]*)$/i.test(v);
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase();
export async function proveOwnerDeployment({request,chainId,owner,pool,initcode,deployTx,head}){
 const ensure=v=>{if(!v)throw new TypeError('Use a pool your own wallet deployed. Supply its deployment transaction hash (deployTx).');};
 ensure(hash(deployTx));
 const [tx,receipt]=await Promise.all([request('eth_getTransactionByHash',[deployTx]),request('eth_getTransactionReceipt',[deployTx])]);
 ensure(tx&&receipt&&same(tx.hash,deployTx)&&same(receipt.transactionHash,deployTx));
 ensure(same(tx.from,owner)&&same(receipt.from,owner)&&tx.to===null&&receipt.to===null);
 ensure(same(tx.input,initcode)&&quantity(tx.value)&&BigInt(tx.value)===0n);
 ensure(quantity(tx.nonce)&&quantity(tx.blockNumber)&&hash(tx.blockHash));
 ensure(receipt.status==='0x1'&&same(receipt.contractAddress,pool)&&receipt.blockNumber===tx.blockNumber&&same(receipt.blockHash,tx.blockHash));
 ensure(tx.chainId===undefined||quantity(tx.chainId)&&BigInt(tx.chainId)===BigInt(chainId));
 ensure(head===undefined||BigInt(tx.blockNumber)<=BigInt(head));
 const block=await request('eth_getBlockByNumber',[tx.blockNumber,false]);
 ensure(block&&block.number===tx.blockNumber&&same(block.hash,tx.blockHash)&&Array.isArray(block.transactions)&&block.transactions.some(h=>same(h,deployTx)));
 return Object.freeze({transactionHash:deployTx.toLowerCase(),blockNumber:tx.blockNumber,blockHash:tx.blockHash.toLowerCase(),owner:owner.toLowerCase(),kind:'owner-create-exact-initcode'});
}
