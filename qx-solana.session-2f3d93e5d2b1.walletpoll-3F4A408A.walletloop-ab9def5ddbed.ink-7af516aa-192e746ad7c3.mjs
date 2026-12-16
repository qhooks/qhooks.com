// Solana wallets for the terminal, through the Wallet Standard (Phantom, Solflare, Backpack and others register
// themselves; no wallet library needed). Only what trading needs: list, connect (silently when remembered), the address,
// and signing a Jupiter transaction.
import {base58Encode} from './qx-solana-identity.mjs';
import {publishSolanaFirstRun} from "/qx-first-run-boot.session-5b742d1d4123.walletpoll-7D9EF549.walletloop-4ef279b6cb7e.ink-7af516aa-5ce6ef540fdd.mjs";
const wallets = new Set(), listeners = new Set();
let current = null; // { wallet, account }
let restoring = false;
let selection = 0;
const KEY = 'qhooks:sol-wallet';
const usable = w => w.chains?.some(c => c.startsWith('solana:')) && w.features?.['standard:connect'] && (w.features?.['solana:signTransaction'] || w.features?.['solana:signAndSendTransaction']);
const firstRunSource={};
const notify = () => {listeners.forEach(f => { try { f(); } catch {} });if(typeof window!=='undefined')publishSolanaFirstRun(firstRunSource,current?.account?.address||null,window);};
function register(...ws) { for (const w of ws) if (usable(w)) wallets.add(w); notify(); restore(); return () => { ws.forEach(w => wallets.delete(w)); notify(); }; }
if (typeof window !== 'undefined') {
  window.addEventListener('wallet-standard:register-wallet', e => { try { e.detail?.({ register }); } catch {} });
  try { window.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: { register } })); } catch {}
}

export const detectedSolWallets = () => [...wallets].filter(w=>!w.isPrivyWallet).map(w=>({name:w.name,icon:w.icon}));
// Trading starts or resumes the whole QHooks login, never a separate family connection.
export const solWallets = () => [{name:'QHooks login',icon:'/qhooks-logo.jpg'}];
export function clearLoginSolana(){if(!current)return;selection++;current=null;try{localStorage.removeItem(KEY);}catch{}notify();}
export function syncLoginSolana(){
 const controls=globalThis.qhooksPrivySignerControls,state=controls?.state,bound=controls?.getSolanaSession?.();
 if(!state?.authenticated||!state?.pair?.solana||!bound?.isCurrent?.()||bound.account?.address!==state.pair.solana){clearLoginSolana();return null;}
 if(current?.wallet===bound.wallet&&current.account.address===bound.account.address){current.loginCurrent=bound.isCurrent;return current.account.address;}
 selection++;current={wallet:bound.wallet,account:bound.account,loginCurrent:bound.isCurrent};try{localStorage.removeItem(KEY);}catch{}notify();return current.account.address;
}
const walletPrompt=run=>globalThis.qhooksConfirmTop?.hold?globalThis.qhooksConfirmTop.hold(run):run();
function assertLogin(session){if(!session?.loginCurrent?.())throw Error('Your QHooks login changed. Review this action again.');}

export const solAddress = () => syncLoginSolana();
export function onSolChange(f) { listeners.add(f); return () => listeners.delete(f); }

async function restore(){/* QHooks restores the authenticated pair; no Wallet Standard connect call. */}

export async function connectSol(_name,{silent=false}={}){
 const present=syncLoginSolana();if(present)return present;
 let controls=globalThis.qhooksPrivySignerControls;
 if(!controls&&globalThis.qhooksEnsurePrivyControls)controls=await globalThis.qhooksEnsurePrivyControls();
 if(controls?.state?.authenticated){await controls.finishSetup?.();const address=syncLoginSolana();if(address)return address;throw Error('Continue wallet setup from your QHooks login.');}
 if(silent)return null;
 if(!globalThis.qhooksOpenLogin)throw Error('Sign in to QHooks to use your wallets.');
 globalThis.qhooksOpenLogin();
 return new Promise((resolve,reject)=>{
  const finish=(error,address)=>{clearTimeout(timer);globalThis.removeEventListener('qhooks:login-state',changed);error?reject(error):resolve(address);};
  const changed=()=>{const address=syncLoginSolana();if(address)finish(null,address);};
  const timer=setTimeout(()=>finish(Error('Finish your QHooks login, then continue.')),60000);
  globalThis.addEventListener('qhooks:login-state',changed);changed();
 });
}

export async function disconnectSol(){
 if(globalThis.qhooksLogout)return globalThis.qhooksLogout();
 if(globalThis.qhooksPrivySignerControls?.logout)return globalThis.qhooksPrivySignerControls.logout();
 clearLoginSolana();
}

const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const toB64 = b => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const supports = (session, name) => session?.wallet.features[name] && (!session.account.features || session.account.features.includes(name)) && (!session.account.chains || session.account.chains.includes('solana:mainnet'));
function walletError(error) {
  if (error?.code === 4001 || /user (?:rejected|denied)|request rejected|cancelled|canceled/i.test(error?.message || '')) return Object.assign(new Error('Wallet approval cancelled.'), {code:4001});
  return error;
}
async function signWithWallet(session, transaction) {assertLogin(session);
  if (!supports(session, 'solana:signTransaction')) throw new Error('This wallet cannot sign this transaction. Use another Solana wallet.');
  try {
    const [out] = await walletPrompt(()=>session.wallet.features['solana:signTransaction'].signTransaction({account:session.account, transaction, chain:'solana:mainnet'}));
    if (!(out?.signedTransaction instanceof Uint8Array) || !out.signedTransaction.length) throw new Error('The wallet did not sign');
    assertLogin(session);return out.signedTransaction;
  } catch (error) { throw walletError(error); }
}
/// Signs a base64 transaction (Jupiter's order) with the connected wallet and returns it signed, base64.
export async function signSol(base64) {
  syncLoginSolana();if(!current)throw Error('Sign in to QHooks first.');
  return toB64(await signWithWallet(current, fromB64(base64)));
}

// Shared submission path. A co-signer requires wallet-first signing on the returned
// transaction; sign-and-send cannot collect another signature after broadcasting.
export async function sendSol(base64, {owner=solAddress(), coSign, send}={}) {
  syncLoginSolana();const session=current;assertLogin(session);
  if (!session || session.account.address!==owner) throw new Error('The wallet changed. Review again.');
  const transaction=fromB64(base64);
  if (!coSign && !('privy:' in session.wallet.features) && supports(session, 'solana:signAndSendTransaction')) {
    let out;
    try {
      [out]=await walletPrompt(()=>session.wallet.features['solana:signAndSendTransaction'].signAndSendTransaction({account:session.account, transaction, chain:'solana:mainnet', options:{skipPreflight:false, preflightCommitment:'confirmed', maxRetries:2}}));
    } catch (error) { throw walletError(error); }
    if (!(out?.signature instanceof Uint8Array) || out.signature.length!==64) throw new Error('The wallet did not return a transaction signature.');
    // Submission already happened: return the signature even if the user changed
    // wallets while approving, so the caller can save it and recover confirmation.
    return base58Encode(out.signature);
  }
  let signed=await signWithWallet(session, transaction);
  const checkWallet=()=>{assertLogin(session);if(current!==session || solAddress()!==owner)throw new Error('The wallet changed. Review again.');};
  checkWallet();
  if (coSign) signed=await coSign(signed);
  checkWallet();
  return send(signed);
}

/// A fresh, scoped rewards signature. It never signs a transfer or authorizes trading.
export async function signSolMessage(message) {syncLoginSolana();const signingSession=current;assertLogin(signingSession);
  const feature=current?.wallet?.features?.['solana:signMessage'];
  if(!current||!feature)throw new Error('This wallet cannot sign rewards messages. Use a Solana wallet with message signing.');
  const bytes=new TextEncoder().encode(message),[result]=await walletPrompt(()=>feature.signMessage({account:current.account,message:bytes}));
  assertLogin(signingSession);if(!result?.signature||result.signature.length!==64||!result.signedMessage||result.signedMessage.length!==bytes.length||result.signedMessage.some((b,i)=>b!==bytes[i]))throw new Error('The wallet did not sign the exact rewards message.');
  const chars='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';let n=0n;for(const b of result.signature)n=n*256n+BigInt(b);let encoded='';while(n){encoded=chars[Number(n%58n)]+encoded;n/=58n;}let zero=0;while(zero<result.signature.length&&result.signature[zero]===0)zero++;return '1'.repeat(zero)+encoded;
}

// Wallet Standard's variadic signing operation is its signAllTransactions path.
// This adds no broadcast or change to the existing single-transaction trade flow.
export async function signAllSolTransactions(base64s,{owner=solAddress()}={}){
 syncLoginSolana();const session=current;assertLogin(session);
 if(!session||session.account.address!==owner)throw Error('The wallet changed. Review again.');
 if(!Array.isArray(base64s)||!base64s.length||!supports(session,'solana:signTransaction'))throw Error('This wallet cannot sign a transaction batch. Choose a wallet with batch signing.');
 let outputs;
 try{outputs=await walletPrompt(()=>session.wallet.features['solana:signTransaction'].signTransaction(...base64s.map(base64=>({account:session.account,transaction:fromB64(base64),chain:'solana:mainnet'}))));}catch(error){throw walletError(error);}
 assertLogin(session);if(current!==session||solAddress()!==owner)throw Error('The wallet changed. Review again.');
 if(!Array.isArray(outputs)||outputs.length!==base64s.length||outputs.some(o=>!(o?.signedTransaction instanceof Uint8Array)||!o.signedTransaction.length))throw Error('The wallet did not sign the complete batch.');
 return outputs.map(o=>o.signedTransaction);
}
