import {createReadFetch} from './qx-community-retry.mjs';
import {communityTarget,communityKey} from './qx-community-intent.locks2-68332f4f82.mjs';
import {isElysiumDiscussion} from './qx-community-capabilities.mjs';
import {memberWalletKey} from './qx-member-wallet.mjs';
const KEY='qhooks:community-following:v1',EVENT='qhooks:community-following';
export function followSubject(value){
 if(value?.kind==='caller'||value?.kind==='wallet'){const wallet=memberWalletKey(value.wallet);if(!wallet)throw Error('Choose a caller wallet.');return{kind:'caller',wallet,label:String(value.label||'').slice(0,80)};}
 let board=value?.board||value;if(value?.kind==='token'&&value.wallet){const match=/^([mt])=(solana|\d+):(.+)$/.exec(value.wallet);if(!match)throw Error('Choose a token board.');board={kind:match[1]==='m'?'launch':'token',chainId:match[2],[match[1]==='m'?'controller':'address']:match[3]};}
 board=communityTarget(board);return{kind:'board',board,label:String(value?.label||value?.board?.symbol||value?.symbol||'').slice(0,80)};
}
export const followKey=value=>{const subject=followSubject(value);return subject.kind==='caller'?'u:'+subject.wallet:communityKey(subject.board);};
const payload=subject=>subject.kind==='caller'?{kind:'caller',wallet:subject.wallet,label:subject.label}:{kind:'token',board:subject.board,label:subject.label};
const DEVICE_KEYS = ['qh-wl', 'qhooks:terminal:workspace:v1', 'qhooks:terminal:watch', KEY];
const SAVED_BY = 'qh-wl-owner';
const deviceRead = (storage, key, fallback) => {
  try {
    return JSON.parse(storage().getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
};
function deviceIdentity(row) {
  if (typeof row === 'string') {
    const match = /^(solana|[1-9][0-9]*):(.+)$/.exec(row);
    if (!match) return null;
    const controller = match[1] === 'solana' ? match[2] : match[2].toLowerCase();
    return {chain: match[1], controller, token: null};
  }
  if (!row || typeof row !== 'object') return null;
  let board = row.board || row;
  if (row.kind === 'token' && row.wallet) {
    try {
      board = followSubject(row).board;
    } catch {
      return null;
    }
  }
  if (row.kind === 'caller' || row.kind === 'wallet') return null;
  const chain = String(board.c ?? board.chainId ?? '');
  const normalize = value => value ? chain === 'solana' ? String(value) : String(value).toLowerCase() : null;
  const controller = normalize(board.controller);
  const token = normalize(board.a ?? board.token ?? board.address);
  return chain && (token || controller) ? {chain, token, controller} : null;
}
function sameDeviceStar(a, b) {
  return !!a && !!b && a.chain === b.chain && (!!a.token && a.token === b.token
    || !!a.controller && !!b.controller && a.controller === b.controller);
}
function deviceOwner(storage) {
  try {
    return storage().getItem(SAVED_BY) || null;
  } catch {
    return null;
  }
}
function deviceRows(value) {
  const rows = Array.isArray(value) ? value : value?.watched;
  return Array.isArray(rows) ? rows : [];
}
const savedOwner = (row, fallback) => row && Object.hasOwn(row, 'savedBy') ? row.savedBy : fallback;

function deviceDelete(storage, key) {
  if (storage().removeItem) storage().removeItem(key);
  else storage().setItem(key, key === SAVED_BY ? '' : '[]');
}
export function saveDeviceStar(storage, raw, owner = null, limit = 30) {
  const identity = deviceIdentity(raw);
  if (!identity) return false;
  const priorOwner = deviceOwner(storage);
  const workspace = deviceRead(storage, 'qhooks:terminal:workspace:v1', {});
  const watched = Array.isArray(workspace.watched) ? workspace.watched : [];
  const app = deviceRows(deviceRead(storage, 'qh-wl', []));
  const combined = [];
  for (const item of [...app, ...watched]) {
    const id = deviceIdentity(item);
    if (!id) continue;
    const savedBy = savedOwner(item, priorOwner);
    const prior = combined.find(row => savedOwner(row, priorOwner) === savedBy && sameDeviceStar(deviceIdentity(row), id));
    if (prior) {
      prior.s ||= item.s || item.symbol || item.name || '';
      prior.controller ||= id.controller;
      continue;
    }
    combined.push({c: id.chain, a: id.token || id.controller, controller: id.controller,
      s: item.s || item.symbol || item.name || '', savedBy});
  }
  for (const item of deviceRows(deviceRead(storage, 'qhooks:terminal:watch', []))) {
    const id = deviceIdentity(item);
    if (!id || combined.some(row => sameDeviceStar(deviceIdentity(row), id))) continue;
    combined.push({c: id.chain, a: id.controller, s: '', savedBy: priorOwner});
  }
  const row = {c: identity.chain, a: identity.token || identity.controller, controller: identity.controller,
    s: raw.s || raw.symbol || '', savedBy: owner};
  const retained = combined.filter(item => item.savedBy !== owner || !sameDeviceStar(deviceIdentity(item), identity));
  const candidates = [row, ...retained];
  let count = 0;
  const next = candidates.filter(item => item.savedBy !== owner || ++count <= limit);
  storage().setItem('qh-wl', JSON.stringify(next));
  const assets = next.map(item => {
    const id = deviceIdentity(item);
    const prior = watched.find(asset => sameDeviceStar(deviceIdentity(asset), id)
      && savedOwner(asset, priorOwner) === item.savedBy);
    return {...prior, chainId: item.c, token: item.a, controller: item.controller,
      kind: item.controller ? 'launch' : 'external', symbol: item.s, savedBy: item.savedBy};
  });
  storage().setItem('qhooks:terminal:workspace:v1', JSON.stringify({...workspace, version: 1, watched: assets}));
  const legacy = assets.filter(item => item.controller).map(item => item.chainId + ':' + item.controller);
  storage().setItem('qhooks:terminal:watch', JSON.stringify([...new Set(legacy)]));
  const callers = deviceRead(storage, KEY, []);
  if (Array.isArray(callers) && callers.length) {
    storage().setItem(KEY, JSON.stringify(callers.map(item => ({...item, savedBy: savedOwner(item, priorOwner)}))));
  }
  if (owner) storage().setItem(SAVED_BY, owner);
  else deviceDelete(storage, SAVED_BY);
  return true;
}

export function removeDeviceStar(storage, raw, owner) {
  const target = deviceIdentity(raw);
  if (!target) return false;
  const fallback = deviceOwner(storage);
  const ownership = ['qh-wl', 'qhooks:terminal:workspace:v1']
    .flatMap(key => deviceRows(deviceRead(storage, key, [])));
  const mine = row => {
    if (owner === undefined) return true;
    // A legacy alias may represent several owners. Keep it if any saved copy belongs to someone else.
    const linked = typeof row === 'string'
      ? ownership.filter(item => sameDeviceStar(deviceIdentity(item), deviceIdentity(row))) : [row];
    const owners = (linked.length ? linked : [row]).map(item => savedOwner(item, fallback));
    return owners.every(savedBy => savedBy == null || savedBy === owner);
  };
  const identities = [target];
  for (const key of DEVICE_KEYS) {
    const value = deviceRead(storage, key, []);
    const rows = deviceRows(value);
    for (const row of rows) {
      const identity = deviceIdentity(row);
      if (mine(row) && sameDeviceStar(identity, target)) identities.push(identity);
    }
  }
  for (const key of DEVICE_KEYS) {
    const value = deviceRead(storage, key, []);
    const rows = deviceRows(value);
    const remaining = rows.filter(row => !mine(row)
      || !identities.some(identity => sameDeviceStar(deviceIdentity(row), identity)));
    if (remaining.length === rows.length) continue;
    if (!Array.isArray(value)) storage().setItem(key, JSON.stringify({...value, watched: remaining}));
    else if (remaining.length) storage().setItem(key, JSON.stringify(remaining));
    else deviceDelete(storage, key);
  }
  return true;
}

// Snapshot only follow/watch entries; recents and unrelated workspace fields survive.
export function browserFollowImport(storage, owner){
 const subjects=[],cleanups=[];
 const read=key=>{try{return storage().getItem(key);}catch{return null;}};
 const collect=(key,array,make,raw,container)=>{
  const migrated = new Set();
  for (let index = 0; index < array.length; index++) try {
    const row = array[index];
    const identity = deviceIdentity(row);
    const linked = typeof row === 'string' && ownership.find(item => sameDeviceStar(deviceIdentity(item), identity));
    const savedBy = savedOwner(linked || row, deviceOwner(storage));
    if (owner !== undefined && (!owner || savedBy != null && savedBy !== owner)) continue;
    subjects.push(followSubject(make(row)));
    migrated.add(index);
  } catch {}
  if(!migrated.size)return;
  cleanups.push(() => {
    if (read(key) !== raw) return;
    const remaining = array.filter((_, index) => !migrated.has(index));
    if (container) storage().setItem(key, JSON.stringify({...container, watched: remaining}));
    else if (remaining.length) storage().setItem(key, JSON.stringify(remaining));
    else deviceDelete(storage, key);
  });
 };
 const ownership = [];
 for (const key of ['qh-wl', 'qhooks:terminal:workspace:v1']) {
  const value = deviceRead(storage, key, []);
  ownership.push(...deviceRows(value));
 }
 const launches = new Map();
 try {
  const workspace = JSON.parse(read('qhooks:terminal:workspace:v1') || '{}');
  for (const row of workspace.watched || []) {
   if (row?.controller && row.token) launches.set(String(row.chainId) + ':' + row.token.toLowerCase(), row);
  }
 } catch {}
 for (const key of [KEY, 'qh-wl', 'qhooks:terminal:workspace:v1', 'qhooks:terminal:watch']) {
  const raw=read(key);if(!raw||raw.length>100000)continue;let value;try{value=JSON.parse(raw);}catch{continue;}
  if (key === KEY && Array.isArray(value)) collect(key, value, row => row, raw);
  if (key === 'qh-wl' && Array.isArray(value)) collect(key, value, row => {
   const launch = launches.get(String(row.c) + ':' + String(row.a).toLowerCase());
   return {kind: 'board', label: row.s, board: {
    kind: row.controller || launch ? 'launch' : 'token', chainId: row.c,
    controller: row.controller || launch?.controller, address: row.a,
   }};
  }, raw);
  if(key==='qhooks:terminal:workspace:v1'&&value?.version===1&&Array.isArray(value.watched))collect(key,value.watched,row=>({kind:'board',board:{kind:row.kind==='launch'||row.controller?'launch':'token',chainId:row.chainId,controller:row.controller,address:row.token||row.address},label:row.symbol||row.name||''}),raw,value);
  if(key==='qhooks:terminal:watch'&&Array.isArray(value))collect(key,value,key=>{const match=/^(\d{1,6}):(0x[0-9a-fA-F]{40})$/.exec(key);if(!match)throw Error('invalid');return{kind:'board',board:{kind:'launch',chainId:match[1],controller:match[2]}};},raw);
 }
 const unique=new Map();for(const row of subjects){const key=followKey(row);unique.set(key,{...row,label:row.label||unique.get(key)?.label||''});}
 return{subjects:[...unique.values()],clear(){for(const cleanup of cleanups)try{cleanup();}catch{}}};
}
export function createCommunityFollowing({storage=()=>localStorage,fetcher=(...args)=>globalThis.fetch(...args),session=()=>null,events=globalThis.window,now=Date.now,limit=1000}={}){
 fetcher=createReadFetch(fetcher);
  let memory = [];
  let owner = null;
  let inflight = null;
  let sessionReader = session;
  let configured = false;
  let signInHandler = null;
  let loaded = false;
  let importing = null;
 const current=()=>{const value=sessionReader?.();return value?.wallet&&value.token&&value.expiresAt>now()?value:null;};
 const notify=()=>events?.dispatchEvent?.(typeof CustomEvent==='function'?new CustomEvent(EVENT):new Event(EVENT));
 const publish=rows=>{const changed=JSON.stringify(memory)!==JSON.stringify(rows);memory=rows;if(changed)notify();};
  function align() {
    const value = current();
    if ((value?.wallet || null) !== owner) {
      owner = value?.wallet || null;
      loaded = false;
      publish([]);
    }
    return value;
  }
 function list(){align();return memory.slice();}
 async function request(path,method,value,auth){const response=await fetcher(path,{method,cache:'no-store',credentials:'omit',redirect:'error',headers:{authorization:'Bearer '+auth.token,...(value?{'content-type':'application/json'}:{})},...(value?{body:JSON.stringify(value)}:{})});const body=await response.json().catch(()=>null);if(!response.ok)throw Error(({sign_in:'Sign in with your wallet to follow.',follow_limit:'Your following list is full. Unfollow an item first.',slow_down:'Too many changes. Try again shortly.'})[body?.error]||'Your following list could not be saved. Try again.');return body;}
 async function refresh(){
  const auth=align();if(!auth)return[];if(inflight?.token===auth.token)return inflight.promise;
  const active=()=>current()?.wallet===auth.wallet&&current()?.token===auth.token;
  const work=(async()=>{
   if(!active())return[];
   const result=await request('/api/wallets/follows','GET',null,auth);if(!active())return[];
   if(result.follower!==auth.wallet||!Array.isArray(result.follows))throw Error('The following list did not match your wallet.');
   const unique=new Map();for(const row of result.follows){try{const subject=followSubject(row);unique.set(followKey(subject),{...subject,addedAt:row.since});}catch{}}
   const wasLoaded = loaded;
   loaded = true;
   publish([...unique.values()].slice(0, limit));
   if (!wasLoaded) notify();
   return list();
  })();inflight={token:auth.token,promise:work};try{return await work;}finally{if(inflight?.promise===work)inflight=null;}
 }
  async function readback() {
    if (inflight) await inflight.promise.catch(() => {});
    return refresh();
  }
  const waiting = () => browserFollowImport(storage, current()?.wallet).subjects.length;
  async function importDevice() {
    const auth = align();
    if (!auth) throw Error('Connect and sign in with your wallet to follow.');
    if (importing?.token === auth.token) return importing.promise;
    const mine = {token: auth.token, promise: moveDevice(auth)};
    importing = mine;
    try {
      return await mine.promise;
    } finally {
      if (importing === mine) importing = null;
    }
  }
  async function moveDevice(auth) {
    const active = () => current()?.wallet === auth.wallet && current()?.token === auth.token;
    const legacy = browserFollowImport(storage, auth.wallet);
    if (legacy.subjects.length) {
      await request('/api/wallets/follows', 'PUT', { follows: legacy.subjects.map(payload) }, auth);
      if (!active()) throw Error('Your wallet changed. Review and sign in again.');
      legacy.clear();
      if (!browserFollowImport(storage).subjects.length) deviceDelete(storage, SAVED_BY);
      events?.dispatchEvent?.(new Event('qhooks:watch-migrated'));
    }
    return readback();
  }
  function has(subject) {
    const rows = list();
    return loaded ? rows.some(row => followKey(row) === followKey(subject)) : undefined;
  }
  async function set(subject, on) {
    const normalized = followSubject(subject);
    const auth = align();
    if (!auth) throw Error('Connect and sign in with your wallet to follow.');
    await request('/api/wallets/follow', 'POST', { ...payload(normalized), on: !!on }, auth);
    await readback();
    if (current()?.wallet !== auth.wallet || current()?.token !== auth.token) {
      throw Error('Your wallet changed. Review your following list and try again.');
    }
    if (has(normalized) !== !!on) throw Error('Your following list could not be saved. Try again.');
    if (!on && normalized.kind === 'board') removeDeviceStar(storage, normalized, auth.wallet);
    return on;
  }
 return {
  server: true,
  configured: () => configured,
  authHeaders: () => {
   const value = align();
   return value ? {authorization: 'Bearer ' + value.token} : {};
  },
  list,
  has,
  set,
  toggle: subject => set(subject, has(subject) !== true),
  waiting,
  importDevice,
  refresh,
  persistent: () => !!align(),
  configure(value, {fallback = false, signIn} = {}) {
   if (fallback && configured) return;
   configured = !fallback;
   sessionReader = value;
   signInHandler = signIn || null;
   align();
  },
  async signIn() {
    if (!signInHandler) throw Error('Connect and sign in with your wallet to follow.');
    const signed = await signInHandler();
    if (signed?.wallet && signed.wallet !== current()?.wallet) throw Error('Your wallet changed. Review and sign in again.');
    await importDevice();
    return signed;
  },
 };
}
export const communityFollowing=createCommunityFollowing();
export async function migrateCommunityFollowing(session,{storage=()=>localStorage,fetcher=(...args)=>globalThis.fetch(...args),current=()=>true,now=Date.now}={}){
 fetcher=createReadFetch(fetcher);
  const store = createCommunityFollowing({ storage, fetcher, now, session: () => current() ? session : null });
  await store.importDevice();
 await communityFollowing.refresh().catch(()=>{});
}
let serial=0;
export function mountCommunityFollowButton(target,subject,{store=communityFollowing,document:doc=globalThis.document,events=globalThis.window,noun}={}){
 const normalized=followSubject(subject),button=doc.createElement('button'),note=doc.createElement('small'),id='qcf-note-'+(++serial);button.type='button';button.className='qcf-button';button.setAttribute('aria-describedby',id);note.id=id;note.className='qcf-device-note';note.setAttribute('role','status');
  const update = () => {
    const on = store.has(normalized);
    const discussion = normalized.kind === 'board' && isElysiumDiscussion(normalized.board);
    const suffix = noun ?? (normalized.kind === 'caller' ? 'caller' : 'token');
    button.textContent = discussion ? (on ? 'Board saved' : 'Save board') : (on ? 'Following' : 'Follow') + (suffix ? ' ' + suffix : '');
    if (on === undefined) button.removeAttribute('aria-pressed');
    else button.setAttribute('aria-pressed', String(on));
    note.textContent = '';
  };
 const changed=()=>{if(!target.isConnected){dispose();return;}update();};
 function dispose(){events?.removeEventListener?.(EVENT,changed);events?.removeEventListener?.('storage',changed);}
  button.addEventListener('click', async () => {
    const on = store.has(normalized) !== true;
    button.disabled = true;
    try {
      if (store === communityFollowing && !store.persistent()) await store.signIn();
      await store.refresh();
      if (store.has(normalized) !== on) await store.set(normalized, on);
      update();
    } catch (error) {
      note.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
 events?.addEventListener?.(EVENT,changed);events?.addEventListener?.('storage',changed);target.classList.add('qcf-control');target.replaceChildren(button,note);update();return{button,dispose,update,setNoun(value){noun=value;update();}};
}
export function followingQuery(store=communityFollowing){const rows=store.list();return{boards:rows.filter(row=>row.kind==='board').map(row=>communityKey(row.board)),callers:rows.filter(row=>row.kind==='caller').map(row=>row.wallet)};}
