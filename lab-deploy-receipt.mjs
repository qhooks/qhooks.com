const hash=x=>typeof x==='string'&&/^0x[0-9a-f]{64}$/i.test(x);
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase();
export async function reconcileDeploymentStep({saved,transaction,chainId,from,request}){
 if(!saved||['rejected','reverted'].includes(saved.status))return{state:'retryable'};
 if(!saved.hash||!hash(saved.hash))throw Error('An earlier wallet submission is uncertain. Find its transaction hash before continuing; nothing will be resent.');
 const [tx,r]=await Promise.all([request('eth_getTransactionByHash',[saved.hash]),request('eth_getTransactionReceipt',[saved.hash])]);
 if(!tx||!r||!tx.blockHash||!r.blockHash)throw Error('The deployment transaction is pending or unavailable. Check its existing hash; nothing will be resent.');
 if(!same(tx.hash,saved.hash)||!same(r.transactionHash,saved.hash)||!same(tx.from,from)||!same(tx.to,transaction.to)||!same(tx.input??tx.data,transaction.data)||BigInt(tx.value??0)!==0n||BigInt(tx.chainId)!==BigInt(chainId)||!same(tx.blockHash,r.blockHash)||tx.blockNumber!==r.blockNumber)throw Error('Deployment transaction or receipt differs from the reviewed step');
 const block=await request('eth_getBlockByNumber',[r.blockNumber,false]);
 if(!block||!same(block.hash,r.blockHash)||block.number!==r.blockNumber||!block.transactions?.some(x=>same(x,saved.hash)))throw Error('Deployment canonical inclusion is unavailable; nothing will be resent');
 if(r.status==='0x0')return{state:'reverted',receipt:r};
 if(r.status!=='0x1')throw Error('Deployment receipt status is unknown');
 return{state:'confirmed',receipt:r};
}
