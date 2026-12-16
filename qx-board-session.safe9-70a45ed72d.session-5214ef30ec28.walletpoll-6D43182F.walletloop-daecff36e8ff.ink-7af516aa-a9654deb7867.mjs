import {migrateCommunityFollowing} from "/qx-community-follow.safe9-0830e2e0d9.session-f9d4a22231ae.walletpoll-80E0B9B2.walletloop-3fcd55a1f50b.ink-7af516aa-8835de0d2be5.mjs";
// One free EIP-191 signature opens the existing seven-day community session.
// Hub pages inject their current connection; existing Trade/Studio callers keep
// their public connection-line API. No wallet authority or permission is stored.
import {connectedAddress,signMessage,captureMessageWallet} from "/qx-chain.safe9-3a577e4a87.session-260f9321192a.walletpoll-01067495.walletloop-01067495664c.ink-7af516aa-26195d9db3ea.mjs";
import {getWalletHub} from "/wallet-hub.safe9-80a4cfcd97.session-7cfaf673e279.walletloop-4be472de037d.ink-7af516aa-b5514b5644e3.mjs";
const KEY='qhooks:board-session:v1';
// hub: the site's wallet hub connection, used when the page has no #qt-connection line (2026-11-12: System A profile,
// community and home pages have none, so the profile Follow always answered "Connect your wallet first." and no follow
// from a Privy email wallet ever saved). Pages with a line keep it as the fallback.
export function createBoardSession({getConnection,hub=null,fetcher=(...args)=>globalThis.fetch(...args),storage=()=>localStorage,now=Date.now}={}){
 const hubOwner=()=>{try{return hub?.()?.owner?.toLowerCase()||null;}catch{return null;}};
 const owner=()=>getConnection?getConnection()?.owner?.toLowerCase()||null:hubOwner()||connectedAddress();
 function capture(){
  if(getConnection)return captureMessageWallet(getConnection);
  if(hubOwner())return captureMessageWallet(hub);
  const wallet=owner();if(!wallet)throw Error('Connect a wallet first');
  const assertCurrent=()=>{if(owner()!==wallet)throw Error('Your wallet changed. Review and sign in again.');};
  return Object.freeze({owner:wallet,assertCurrent,check:async()=>assertCurrent(),sign:async text=>{assertCurrent();const result=await signMessage(text);assertCurrent();return result;}});
 }
 function boardSession(){try{const s=JSON.parse(storage().getItem(KEY)||'null');if(s&&s.expiresAt>now()&&s.wallet===owner())return s;}catch{}return null;}
 const authHeaders=()=>{const s=boardSession();return s?{authorization:'Bearer '+s.token}:{};};
 async function signIn(connection=capture()){
  await connection.check();const wallet=connection.owner;
  const post=async(path,body)=>{connection.assertCurrent();const response=await fetcher('/api/community'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const value=await response.json().catch(()=>({}));connection.assertCurrent();if(!response.ok)throw Error(value.error||'sign_in_failed');return value;};
  const {message}=await post('/session/message',{wallet});if(typeof message!=='string'||!message)throw Error('Sign-in message is unavailable. Try again.');
  const signature=await connection.sign(message);await connection.check();
  const session=await post('/session',{message,signature});await connection.check();
  if(session?.wallet!==wallet||typeof session.token!=='string'||!session.token||!Number.isFinite(session.expiresAt)||session.expiresAt<=now())throw Error('The sign-in response did not match this wallet. Try again.');
  try{storage().setItem(KEY,JSON.stringify(session));}catch{}
  await migrateCommunityFollowing(session,{storage,fetcher,now,current:()=>owner()===wallet}).catch(()=>{});
  return session;
 }
 function signOut(){const s=boardSession();try{storage().removeItem(KEY);}catch{}if(s)fetcher('/api/community/session',{method:'DELETE',headers:{authorization:'Bearer '+s.token}}).catch(()=>{});}
 return Object.freeze({boardSession,authHeaders,signIn,signOut,capture,wallet:owner});
}
const siteHub=()=>{try{return globalThis.window?getWalletHub(globalThis.window).snapshot?.().current||null:null;}catch{return null;}};
const shared=createBoardSession({hub:siteHub});
export const boardSession=shared.boardSession,authHeaders=shared.authHeaders,signIn=shared.signIn,signOut=shared.signOut,capture=shared.capture,sessionWallet=shared.wallet;
