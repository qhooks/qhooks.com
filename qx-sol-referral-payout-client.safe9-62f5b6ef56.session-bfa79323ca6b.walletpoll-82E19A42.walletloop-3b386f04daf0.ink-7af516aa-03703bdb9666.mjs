import {solAddress} from "/qx-solana.safe9-ac2e8b6271.session-2278ac541c4b.walletpoll-E938A0D5.walletloop-6973bd1ea6fe.ink-7af516aa-e97fe4ff08c6.mjs";
import {prepareSolTransaction,sendPreparedSol} from "/qx-sol-launch-client.safe9-35194376a0.session-763b636a4c64.walletpoll-25FA28B6.walletloop-d0340d631f21.ink-7af516aa-edaa8f090adb.mjs";
import {requirePayoutReview} from './qx-sol-referral-payout-core.mjs';

export async function sendReferralPayout(batch,{runtime,onStatus=()=>{}}={}){
 requirePayoutReview(batch,solAddress());
 const tx=runtime.Transaction.from(Uint8Array.from(atob(batch.transaction),c=>c.charCodeAt(0)));
 // Keep the exact preview's blockhash and instructions through local simulation.
 // The treasury is the sole signer; the shared helper uses wallet sign-and-send.
 const prepared=await prepareSolTransaction(runtime,tx,[],solAddress(),{fixedLast:batch.last});
 requirePayoutReview(batch,solAddress());
 if(prepared.serialized!==batch.transaction)throw Error('The payout changed. Refresh the preview before signing.');
 onStatus('Simulation passed. Approve the exact payout in your wallet.');
 return sendPreparedSol(runtime,prepared);
}
