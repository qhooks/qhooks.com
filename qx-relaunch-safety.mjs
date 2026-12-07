export const SUPPLY_PAUSE="This token can still change supply or decimals, so a fair migration can't be guaranteed.";
export const KIND_PAUSE='Relaunching an existing QHooks launch is paused while we add a fair migration check.';
export const WINDOW_COPY='Claims are first come, first served within the migration window.';
export function requireSafeProof(proof,{owner,who,launch}={}){
 const kind=Number(proof?.kind);if(kind===3)throw Error(KIND_PAUSE);
 if(![1,2].includes(kind))throw Error('This wallet is not eligible to relaunch this token.');
 if(owner&&String(owner).toLowerCase()!==String(who).toLowerCase())throw Error('Only the current token owner can authorize this relaunch.');
 if(launch)throw Error(KIND_PAUSE); // No payout/deployer fallback around a creator/PQ role.
 return proof;
}
export function requireSafetyResult(value){if(value?.state!=='eligible')throw Error(value?.message||SUPPLY_PAUSE);return value;}
