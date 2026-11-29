// Chain reads stay on QHooks. Loaded before application code so legacy readers
// cannot bypass the server with a remembered public endpoint.
(()=>{
 if(typeof window==='undefined'||window.__qhOwnedReads)return;window.__qhOwnedReads=true;
 const endpoints={
  'mainnet.base.org':'8453','base.gateway.tenderly.co':'8453','base.drpc.org':'8453','base-rpc.publicnode.com':'8453',
  'arb1.arbitrum.io':'42161','arbitrum.gateway.tenderly.co':'42161','arbitrum.drpc.org':'42161','arbitrum-one-rpc.publicnode.com':'42161',
  'mainnet.gateway.tenderly.co':'1','eth.drpc.org':'1','ethereum-rpc.publicnode.com':'1',
  'bsc-dataseed.bnbchain.org':'56','rpc-bsc.48.club':'56','bsc.drpc.org':'56','bsc-rpc.publicnode.com':'56',
  'rpc.mainnet.chain.robinhood.com':'4663','robinhood.rpc.pinax.network':'4663',
  'rpc.elysium.kinetiq.xyz':'99901','rpc-live.elyspump.com':'99901','rpc.monad.xyz':'143'
 };
 const networks={'base-mainnet':'8453','arb-mainnet':'42161','eth-mainnet':'1','bnb-mainnet':'56','robinhood-mainnet':'4663','elysium-mainnet':'99901','monad-mainnet':'143'};
 const READ=new Set(['eth_chainId','net_version','eth_blockNumber','eth_call','eth_getBalance','eth_getStorageAt','eth_getCode','eth_getTransactionCount','eth_getTransactionReceipt','eth_getTransactionByHash','eth_getBlockByNumber','eth_getBlockByHash','eth_estimateGas','eth_gasPrice','eth_maxPriorityFeePerGas','eth_feeHistory','eth_getLogs']);
 const base=window.fetch.bind(window);
 window.fetch=async(input,init={})=>{
  let url;try{url=new URL(input instanceof Request?input.url:String(input),window.location.origin);}catch{return base(input,init);}
  let chain=endpoints[url.hostname]||(url.hostname.endsWith('.g.alchemy.com')?networks[url.hostname.split('.')[0]]:null);
  if(url.hostname==='1rpc.io')chain={base:'8453',eth:'1',arb:'42161',bnb:'56'}[url.pathname.split('/')[1]];
  if(!chain)return base(input,init);
  // No key-bearing URL or unsupported request leaves the browser, even on an error.
  const text=typeof init.body==='string'?init.body:input instanceof Request?await input.clone().text():null;
  let body;try{body=JSON.parse(text);}catch{}
  const calls=Array.isArray(body)?body:[body];
  if((init.method||input?.method||'GET').toUpperCase()!=='POST'||!calls.length||calls.some(c=>!c||!READ.has(c.method)))return base(input,init); // signing/broadcast paths keep their existing owner
  const headers=new Headers(input instanceof Request?input.headers:init.headers);headers.set('content-type','application/json');
  // Exact ERC20 identity reads do not prepare a transaction. Explicit purposes always win.
  const metadata=calls.every(c=>c.method==='eth_call'&&/^0x(?:95d89b41|313ce567|06fdde03)$/i.test(c.params?.[0]?.data||'')&&c.params?.[1]!=='pending');
  headers.set('x-qhooks-read-purpose',headers.get('x-qhooks-read-purpose')||init.qhooksReadPurpose||(metadata?'display':'transaction'));
  return base('/api/rpc/'+chain,{method:'POST',headers,body:text,signal:init.signal||(input instanceof Request?input.signal:undefined),credentials:'same-origin',cache:'no-store'});
 };
})();
