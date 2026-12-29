// Shared, exact display accounting. Custody is not evidence of a binding lock.
export const MIN_LOCK_NOTICE = 3 * 86400;
export const LOCK_ACCOUNTING = 'unvested-notice-v1';
export const LP_BADGE_MIN_BPS = 9000;
export const LOCK_LIST_DUST_DIVISOR = 100000000n; // One hundred-millionth of supply; list filter only.
const amount=x=>{if(typeof x==='bigint'&&x>=0n)return x;if(typeof x==='string'&&/^(0|[1-9]\d{0,77})$/.test(x))return BigInt(x);throw Error('Invalid exact lock amount');};
const seconds=x=>{const n=Number(x);if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid lock time');return n;};
export function vestedLock(lock,at){
 const total=amount(lock.total),claimed=amount(lock.claimed??'0'),start=seconds(lock.start),cliff=seconds(lock.cliff),span=seconds(lock.span??lock.duration??0),steps=seconds(lock.steps??0),now=seconds(at);let v=0n;
 if(claimed>total)throw Error('Lock claims exceed deposit');
 if(now>=start+cliff){const elapsed=now-start-cliff;
  if(Number(lock.kind)===2){let bps=0;const points=lock.points;if(!Array.isArray(points)||points.length>520)throw Error('Missing custom schedule');let prev=-1,previousBps=0;for(const p of points){const off=seconds(p.offset),b=seconds(p.bps);if(off<=prev||b>10000||b<previousBps)throw Error('Invalid custom schedule');prev=off;previousBps=b;if(off<=elapsed)bps=b;}v=total*BigInt(bps)/10000n;}
  else if(steps){if(steps<2||!span)throw Error('Invalid step schedule');const done=Math.floor(elapsed/span)+1;v=done>=steps?total:total*BigInt(done)/BigInt(steps);}
  else v=!span||elapsed>=span?total:total*BigInt(elapsed)/BigInt(span);
 }
 return v<claimed?claimed:v;
}
export function classifyLock(lock,at,{minimumNotice=MIN_LOCK_NOTICE}={}){
 const total=amount(lock.total),claimed=amount(lock.claimed??'0'),vested=vestedLock(lock,at),notice=seconds(lock.notice??0),held=total-claimed,unvested=total-vested,released=vested-claimed;
 const qualifies=notice>=minimumNotice,createdAt=lock.createdAt==null?null:seconds(lock.createdAt),backdated=createdAt!==null&&seconds(lock.start)<createdAt;
 const announced=amount(lock.announced??'0'),readyAt=seconds(lock.readyAt??0),noticeLive=announced>0n&&at<=readyAt+7*86400;
 if(announced>held)throw Error('Invalid lock announcement');
 return {...lock,total:String(total),claimed:String(claimed),held:String(held),vested:String(vested),unvested:String(unvested),locked:String(qualifies?unvested:0n),released:String(released),unprotected:String(qualifies?0n:unvested),qualifies,backdated,minimumNotice,activeAnnounced:String(noticeLive?announced:0n),readyAt};
}
export function summarizeLocks(locks,at,{complete=true,minimumNotice=MIN_LOCK_NOTICE}={}){
  const rows = locks.map((l) => classifyLock(l, at, { minimumNotice }));
  const sum = (key) => rows.reduce((n, r) => n + BigInt(r[key]), 0n);
  const held = rows.filter((r) => BigInt(r.held) > 0n),
    announced = rows.filter((r) => BigInt(r.activeAnnounced) > 0n);
  const groups = new Map();
  for (const row of announced) groups.set(row.readyAt, (groups.get(row.readyAt) || 0n) + BigInt(row.activeAnnounced));
  const notices = complete ? [...groups].sort(([a], [b]) => a - b).map(([readyAt, n]) => ({ readyAt, amount: String(n) })) : null;
  const executable = complete ? String(announced.filter((r) => r.readyAt <= at).reduce((n, r) => n + BigInt(r.activeAnnounced), 0n)) : null;
  const noticeAssured = complete && held.length > 0 && held.every((r) => r.qualifies);
  return {
    notices,
    executable,
    accounting: LOCK_ACCOUNTING,
    complete,
    minimumNotice,
    locked: complete ? String(sum('locked')) : null,
    released: complete ? String(sum('released')) : null,
    unprotected: complete ? String(sum('unprotected')) : null,
    held: complete ? String(sum('held')) : null,
    withdrawn: complete ? String(sum('claimed')) : null,
    deposited: complete ? String(sum('total')) : null,
    announced: complete ? String(sum('activeAnnounced')) : null,
    nextReady: announced.length ? Math.min(...announced.map((r) => r.readyAt)) : 0,
    noticeAssured,
    noticeLine: noticeAssured ? 'Counted locks have at least a ' + minimumNotice / 86400 + '-day withdrawal notice.' : null,
    count: rows.length,
    rows,
  };
}
export function lpShareProof(positions,{poolId,poolLiquidity,tick,canonical=false,dominant=false,complete=false,observedAt,now}={}){
 const empty={verified:false,shareBps:null,lockedLiquidity:null,poolLiquidity:null,poolId:poolId??null,badge:false,permanent:false};
 if(!complete||!canonical&&!dominant||!Number.isSafeInteger(tick)||!Number.isSafeInteger(observedAt)||now-observedAt>120||observedAt>now)return empty;
 const total=amount(poolLiquidity);if(!total)return empty;let locked=0n,permanent=0n;const ids=new Set();
 for(const p of positions){if(p.poolId!==poolId||ids.has(String(p.manager)+':'+p.tokenId))continue;ids.add(String(p.manager)+':'+p.tokenId);if(!(Number(p.tickLower)<=tick&&tick<Number(p.tickUpper)))continue;
  const liquid=amount(p.liquidity);if(!p.withdrawn&&(!Number(p.unlockAt)||Number(p.unlockAt)>now)&&(!Number(p.unlockAt)||Number(p.notice)>=MIN_LOCK_NOTICE)){locked+=liquid;if(!Number(p.unlockAt))permanent+=liquid;}}
 if(locked>total)return empty;const bps=Number(locked*10000n/total);
 return {verified:true,poolId,shareBps:bps,lockedLiquidity:String(locked),poolLiquidity:String(total),badge:bps>=LP_BADGE_MIN_BPS,permanent:permanent===locked&&locked>0n,observedAt};
}
export function lockListThreshold(supply){const s=amount(supply);return s/LOCK_LIST_DUST_DIVISOR||1n;}
