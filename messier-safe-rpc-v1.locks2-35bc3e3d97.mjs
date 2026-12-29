// Read-only RPC batching keeps the phone's verification reads within the public endpoint's limits.
const allowed=new Set(['eth_chainId','eth_getBlockByNumber','eth_getCode','eth_getStorageAt','eth_call','eth_getLogs','eth_getTransactionReceipt','eth_getTransactionByHash','eth_estimateGas']);
export function makeRpc(fetcher=fetch){
 let queue=[],scheduled=false,id=0;
 async function flush(){
  scheduled=false;const jobs=queue;queue=[];
  try{
   let response;
   for(let attempt=0;attempt<4;attempt++){
    response=await fetcher('https://rpc.mainnet.chain.robinhood.com',{
      qhooksReadPurpose: 'transaction', method:'POST', headers:{'content-type':'application/json'},
      body:JSON.stringify(jobs.map(j=>j.request)),signal:AbortSignal.timeout(20000)});
    if(response.ok)break;
    if(![429,502,503,504].includes(response.status)||attempt===3)throw Error('Robinhood Chain is busy. Refresh to try again; nothing new was sent.');
    await new Promise(resolve=>setTimeout(resolve,1000*2**attempt));
   }
   const raw=await response.json(),results=Array.isArray(raw)?raw:[raw];
   for(const job of jobs){const found=results.find(r=>r.id===job.request.id);
    if(!found||found.error||found.result===undefined)job.reject(Error(found?.error?.message||'The network read could not be verified.'));
    else job.resolve(found.result);}
  }catch(e){for(const job of jobs)job.reject(e);}
 }
 return (method,params)=>new Promise((resolve,reject)=>{
  if(!allowed.has(method)){reject(Error('Only read-only RPC methods are allowed.'));return;}
  queue.push({request:{jsonrpc:'2.0',id:++id,method,params},resolve,reject});
  if(!scheduled){scheduled=true;setTimeout(flush,0);}
 });
}
