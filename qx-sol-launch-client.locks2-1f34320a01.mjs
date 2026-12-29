import {requireSolTreasury} from './qx-sol-treasury.mjs';
import {waitSolFinalized} from './qx-sol-launch-confirm.locks2-0ad3eb1e04.mjs';
// SDK and transaction primitives load only after a Solana action.
import {SOL_LAUNCH_CONFIG as C,solPolicy} from './qx-sol-launch-config.mjs';
// solcfg2: a coin trades on its own config; the site serves the active config and the retired ones (cfg.configs).
export const solServesConfig=(cfg,config)=>!!cfg?.ready&&(Array.isArray(cfg.configs)?cfg.configs.some(k=>k.config===config):cfg.config===config);
import {solAddress,sendSol} from './qx-solana.locks2-9ed2d922b9.mjs';
import {base58Encode} from './qx-solana-identity.mjs';
const b64=b=>{let s='';for(const v of b)s+=String.fromCharCode(v);return btoa(s);};
const approvals=new WeakMap(); // In-memory co-signers only; never put keypairs in saved recovery state.
async function simulateSol(serialized){
 const r=await fetch('/api/sol-launch/rpc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'simulateTransaction',params:[serialized,{encoding:'base64',sigVerify:false,commitment:'confirmed'}]})}),j=await r.json();
 if(!r.ok||j.error||!j.result?.value||j.result.value.err)throw Error('Simulation failed. Nothing was sent. Check your SOL balance and retry.');
 return j.result.value;
}
export async function solApi(path,body){const r=await fetch('/api/sol-launch/'+path,{...(body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{}),cache:'no-store'}),v=await r.json();if(!r.ok)throw Error(v.error||'Solana request failed.');return v;}
export async function solRuntime(){const s=await import('/vendor/dbc.mjs'),connection=new s.Connection(new URL('/api/sol-launch/rpc',location.origin).href,'confirmed');return {...s,connection,client:new s.DynamicBondingCurveClient(connection,'confirmed')};}
export async function prepareSolTransaction(runtime,transaction,signers=[],owner=solAddress(),{walletFirst=false,fixedLast=null}={}){
 if(!owner||owner!==solAddress())throw Error('Connect the wallet for this transaction.');
 const {connection,PublicKey}=runtime,last=fixedLast||await connection.getLatestBlockhash('confirmed');transaction.feePayer=new PublicKey(owner);transaction.recentBlockhash=last.blockhash;
 // Phantom must sign first. Clear stale signatures when refreshing a review;
 // required signer accounts already come from the instruction account metadata.
 transaction.signatures=[];
 const serialized=b64(transaction.serialize({requireAllSignatures:false,verifySignatures:false}));
 const simulation=await simulateSol(serialized);
 const fee=await connection.getFeeForMessage(transaction.compileMessage(),'confirmed');if(fee.value==null)throw Error('Refreshing the network cost. Refresh review.');
 const prepared={transaction,serialized,last,networkLamports:fee.value,owner,units:simulation.unitsConsumed||null};
 approvals.set(prepared,{serialized,owner,signers:[...signers],walletFirst});return prepared;
}
/// onSigned hears the signature before anything is broadcast, so a lost answer can still be looked up.
export async function sendPreparedSol(runtime,prepared,{onSigned}={}){
 const approval=approvals.get(prepared);if(!approval||approval.serialized!==prepared.serialized||approval.owner!==prepared.owner)throw Error('Review this transaction again before signing.');
 if(solAddress()!==prepared.owner)throw Error('The wallet changed. Review again.');
 const coSign=approval.walletFirst?async bytes=>{
  const signed=runtime.Transaction.from(bytes);
  if(b64(signed.serializeMessage())!==b64(prepared.transaction.serializeMessage()))throw Error('The wallet changed this account setup. Nothing was sent. Review again.');
  return bytes;
 }:approval.signers.length?async bytes=>{
  // Deserialize the wallet's result, including its fee/Lighthouse instructions and
  // wallet signature. Never rebuild the original message after wallet approval.
  const signed=runtime.Transaction.from(bytes);
  // Check the wallet-returned message too before adding any local signatures.
  await simulateSol(b64(signed.serialize({requireAllSignatures:false,verifySignatures:false})));
  signed.partialSign(...approval.signers);
  return signed.serialize();
 }:undefined;
 const signature=await sendSol(approval.serialized,{owner:approval.owner,coSign,send:bytes=>{
  onSigned?.(base58Encode(runtime.Transaction.from(bytes).signature));
  return runtime.connection.sendRawTransaction(bytes,{skipPreflight:false,preflightCommitment:'confirmed',maxRetries:2});
 }});
  return {
    signature,
    lastValidBlockHeight: prepared.last.lastValidBlockHeight,
    confirm: () => waitSolFinalized(runtime.connection, signature, {lastValidBlockHeight: prepared.last.lastValidBlockHeight})
  };
}
export async function buildSolLaunch(runtime,{config,policyVersion=1,mint,owner,name,symbol,uri,buy,lamports}){
 requireSolTreasury();
 const {PublicKey,BN,client,SystemProgram,buildSolLaunchParameters}=runtime,creator=new PublicKey(owner),key=new PublicKey(config);
 let minimum=new BN(0);if(buy>0n){const policy=solPolicy(policyVersion),quote=client.pool.getQuoteFromInputAmount({config:buildSolLaunchParameters(policy),amountIn:new BN(buy.toString()),swapBaseForQuote:false,slippageBps:100,hasReferral:false,eligibleForFirstSwapWithMinFee:policy.enableFirstSwapWithMinFee===true});minimum=quote.minimumAmountOut;}
 const tx=await client.creator.createPoolWithFirstBuy({createPoolParam:{name,symbol,uri,payer:creator,poolCreator:creator,config:key,baseMint:mint.publicKey},...(buy>0n?{firstBuyParam:{buyer:creator,buyAmount:new BN(buy.toString()),minimumAmountOut:minimum,referralTokenAccount:null}}:{})});
 tx.add(SystemProgram.transfer({fromPubkey:creator,toPubkey:new PublicKey(C.treasury),lamports:BigInt(lamports)}));
 return tx;
}
export async function claimSolFees(mint,{partner=false,onStatus=()=>{}}={}){
 if(partner)requireSolTreasury();
 const owner=solAddress();if(!owner)throw Error('Connect a Solana wallet first.');if(partner&&owner!==C.treasury)throw Error('Connect the QHooks treasury wallet.');
 const [r,status,cfg]=await Promise.all([solRuntime(),solApi('token/'+mint),solApi('config')]);if(!solServesConfig(cfg,status.config)||!status.qhooksLaunch)throw Error('Not a verified QHooks launch.');
 const pool=new r.PublicKey(status.pool),actual=await r.client.state.getPool(pool);if(actual?.poolState?.config.toBase58()!==status.config)throw Error('Pool config mismatch.');
 if(!partner&&actual.poolState.creator.toBase58()!==owner)throw Error('Connect this coin’s creator wallet.');
 onStatus('Preparing the fee claim…');const payer=new r.PublicKey(owner),params={payer,pool,maxBaseAmount:r.U64_MAX,maxQuoteAmount:r.U64_MAX};
 const tx=partner?await r.client.partner.claimPartnerTradingFee({...params,feeClaimer:payer,receiver:payer}):await r.client.creator.claimCreatorTradingFee({...params,creator:payer,receiver:payer});
 if(status.graduated){const {CpAmm}=await import('/vendor/damm.mjs'),amm=new CpAmm(r.connection),poolKey=new r.PublicKey(status.graduatedPool),poolState=await amm.fetchPoolState(poolKey),positions=await amm.getUserPositionByPool(poolKey,payer);if(poolState.tokenAMint.toBase58()!==mint||poolState.tokenBMint.toBase58()!==C.quoteMint)throw Error('Migrated pool token mismatch.');for(const position of positions)tx.add(await amm.claimPositionFee({owner:payer,position:position.position,pool:poolKey,positionNftAccount:position.positionNftAccount,tokenAMint:poolState.tokenAMint,tokenBMint:poolState.tokenBMint,tokenAVault:poolState.tokenAVault,tokenBVault:poolState.tokenBVault,tokenAProgram:new r.PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'),tokenBProgram:new r.PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'),receiver:payer}));}
 const prepared=await prepareSolTransaction(r,tx,[],owner);onStatus('Confirm the fee claim in your wallet.');const sent=await sendPreparedSol(r,prepared);onStatus('Waiting for final confirmation…');await sent.confirm();return sent.signature;
}
// Permissionless migration still needs a wallet to pay network/rent costs; no unattended signer.
export async function migrateSolLaunch(mint,onStatus=()=>{}){
 const owner=solAddress();if(!owner)throw Error('Connect a Solana wallet.');
 const [r,cfg,status]=await Promise.all([solRuntime(),solApi('config'),solApi('token/'+mint)]);
 if(!solServesConfig(cfg,status.config)||status.graduated||BigInt(status.quoteReserve)<BigInt(C.migrationQuoteThresholdLamports))throw Error('This curve has not reached 85 SOL or has already graduated.');
 const result=await r.client.migration.migrateToDammV2({payer:new r.PublicKey(owner),pool:new r.PublicKey(status.pool),dammConfig:r.DAMM_V2_MIGRATION_FEE_ADDRESS[C.migrationFeeOption]});
 const prepared=await prepareSolTransaction(r,result.transaction,[result.firstPositionNftKeypair,result.secondPositionNftKeypair],owner);onStatus('Simulation passed. Confirm migration and network/rent costs in your wallet.');const sent=await sendPreparedSol(r,prepared);await sent.confirm();return sent.signature;
}
