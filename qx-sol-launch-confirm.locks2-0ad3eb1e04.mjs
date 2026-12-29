// Same-origin RPC is HTTP only. Finality must not depend on a WebSocket subscription.
export async function waitSolFinalized(connection,signature,{lastValidBlockHeight,timeoutMs=90000,now=Date.now,wait=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 const end=now()+timeoutMs;
 while(now()<end){
  const response=await connection.getSignatureStatuses([signature],{searchTransactionHistory:true}),status=response?.value?.[0];
  if (status?.confirmationStatus === 'finalized') {
    if (status.err) throw Object.assign(Error('Transaction failed on chain. Open the transaction to inspect it.'),
      {solFinalizedFailure: true});
    return signature;
  }
  if(status==null&&Number.isSafeInteger(lastValidBlockHeight)){const height=await connection.getBlockHeight('finalized');
   if (height > lastValidBlockHeight + 32) throw Object.assign(
    Error('The transaction expired without confirmation. Keep its signature and check before starting again.'), {solExpired: true});
  }
  await wait(2000);
 }
 throw Error('Confirmation is pending. Keep the transaction link and check again.');
}
/// The newest finalized block, as one answer: its slot, and the block height a transaction must have been in by.
export async function solFinalizedTip(connection) {
  const {context, value} = await connection.getLatestBlockhashAndContext('finalized');
  return {slot: context.slot, height: value.lastValidBlockHeight - 150, lastValidBlockHeight: value.lastValidBlockHeight};
}
/// True only when a launch can no longer happen: its last block has passed, and at that point its coin does not exist. "No such
/// signature" is not enough, since that answer can come from a node that keeps no history.
export async function launchNeverLanded({connection, PublicKey}, {mint, lastValidBlockHeight}) {
  try {
    if (!mint || !Number.isSafeInteger(lastValidBlockHeight)) return false;
    const tip = await solFinalizedTip(connection);
    if (!(tip.height > lastValidBlockHeight + 32)) return false;
    const coin = await connection.getAccountInfoAndContext(new PublicKey(mint), {commitment: 'finalized', minContextSlot: tip.slot});
    return coin.context.slot >= tip.slot && coin.value === null;
  } catch { return false; }
}
