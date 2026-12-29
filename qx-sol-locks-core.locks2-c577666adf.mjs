// QLocks for Solana: what the page needs to write a lock and to read one. No network and no wallet here, so tests run it as it is.
// The facts mirror the program (program/src/lib.rs and schedule.rs). A schedule the program would refuse is refused here first, in plain words.
import {classifyLock, vestedLock, MIN_LOCK_NOTICE} from './qlocks-honest-core.locks2-877563ee2d.mjs';

export const DAY = 86400, WINDOW = 7 * DAY, MAX_NOTICE = 90 * DAY, MAX_SPAN = 3650 * DAY, MAX_STEPS = 520, MAX_POINTS = 48;
export const TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', TOKEN_2022 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
export const RECORD = Object.freeze({header: 184, point: 6, mint: 16, beneficiary: 48});
export const SYSTEM = '1'.repeat(32), CLOCK = 'SysvarC1ock11111111111111111111111111111111', WRAPPED_SOL = 'So11111111111111111111111111111111111111112';
export const MOST_TOKENS = (1n << 64n) - 1n;
const MAGIC = 'QLOCKS01', U64 = (1n << 64n) - 1n, U32 = 0xffffffff;
const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

export function base58(bytes) {
  let n = 0n, out = '';
  for (const b of bytes) n = n * 256n + BigInt(b);
  for (; n; n /= 58n) out = ALPHABET[Number(n % 58n)] + out;
  for (const b of bytes) { if (b) break; out = '1' + out; }
  return out;
}
/// The 32 bytes of a Solana address, or null when the text is not one.
export function addressBytes(text) {
  const s = String(text ?? '');
  if (s.length < 32 || s.length > 44) return null;
  let n = 0n;
  for (const c of s) { const d = ALPHABET.indexOf(c); if (d < 0) return null; n = n * 58n + BigInt(d); }
  const out = new Uint8Array(32);
  for (let i = 31; i >= 0; i--, n >>= 8n) out[i] = Number(n & 255n);
  return n === 0n && base58(out) === s ? out : null;
}
const need = (text, name) => { const b = addressBytes(text); if (!b) throw Error(name + ' is not a Solana address.'); return b; };
const whole = (v, most, name) => {
  const n = Number(v);
  if (!Number.isSafeInteger(n) || n < 0 || n > most) throw Error(name + ' is out of range.');
  return n;
};
const amountOf = v => { const n = BigInt(v); if (n <= 0n) throw Error('Enter an amount above zero.'); if (n > U64) throw Error('That amount is too large.'); return n; };

/// Seconds from the first release to the last. Throws in plain words where the program would refuse.
export function scheduleLength({span = 0, steps = 0, points = []}) {
  span = whole(span, U32, 'The release time'); steps = whole(steps, 65535, 'The number of parts');
  if (points.length) {
    if (points.length > MAX_POINTS) throw Error('A custom schedule can have at most ' + MAX_POINTS + ' dates.');
    if (span || steps) throw Error('Use either custom dates or one regular schedule.');
    let last = null;
    for (const p of points) {
      const offset = whole(p.offset, U32, 'A date'), bps = whole(p.bps, 10000, 'A share');
      if (!last ? bps === 0 : offset <= last.offset || bps <= last.bps) throw Error('Each custom date must be later than the one before it and release more.');
      last = {offset, bps};
    }
    if (last.bps !== 10000) throw Error('The last custom date must release everything.');
    return last.offset;
  }
  if (!steps) return span;
  if (steps < 2 || steps > MAX_STEPS) throw Error('Choose between 2 and ' + MAX_STEPS + ' parts.');
  if (!span) throw Error('Parts need time between them.');
  return span * (steps - 1);
}

/// The lock instruction's data. `start` 0 means the moment the network accepts it.
export function lockData({nonce, beneficiary, amount, start = 0, cliff = 0, span = 0, steps = 0, notice = 0, points = []}, now = Math.floor(Date.now() / 1000)) {
  const to = need(beneficiary, 'The receiving wallet'), n = BigInt(nonce);
  if (n < 0n || n > U64) throw Error('Start this lock again.');
  if (to.every(b => b === 0)) throw Error('Enter the wallet that receives the tokens.');
  cliff = whole(cliff, U32, 'The wait'); start = whole(start, Number.MAX_SAFE_INTEGER, 'The start');
  if (cliff + scheduleLength({span, steps, points}) > MAX_SPAN) throw Error('A lock can run for at most 10 years.');
  if (start > now + MAX_SPAN) throw Error('The start can be at most 10 years away.');
  if ((start || now) + cliff + scheduleLength({span, steps, points}) > now + MAX_SPAN) throw Error('A lock must end within 10 years from now.');
  if (whole(notice, U32, 'The notice') > MAX_NOTICE) throw Error('The notice can be at most 90 days.');
  const out = new Uint8Array(71 + points.length * RECORD.point), v = new DataView(out.buffer);
  out[0] = 1; v.setBigUint64(1, n, true); out.set(to, 9); v.setBigUint64(41, amountOf(amount), true); v.setBigUint64(49, BigInt(start), true);
  v.setUint32(57, cliff, true); v.setUint32(61, Number(span), true); v.setUint16(65, Number(steps), true); v.setUint32(67, Number(notice), true);
  points.forEach((p, i) => { v.setUint32(71 + i * 6, Number(p.offset), true); v.setUint16(75 + i * 6, Number(p.bps), true); });
  return out;
}
const small = (tag, value) => { const out = new Uint8Array(5); out[0] = tag; new DataView(out.buffer).setUint32(1, value, true); return out; };
export const announceData = amount => { const out = new Uint8Array(9); out[0] = 2; new DataView(out.buffer).setBigUint64(1, amountOf(amount), true); return out; };
export const withdrawData = () => Uint8Array.of(3);
export const extendData = cliff => small(4, whole(cliff, MAX_SPAN, 'The wait'));
export const noticeData = notice => small(5, whole(notice, MAX_NOTICE, 'The notice'));
export const handOverData = next => { const out = new Uint8Array(33); out[0] = 6; out.set(need(next, 'The new wallet'), 1); return out; };
export const closeData = () => Uint8Array.of(7);

/// The accounts of each instruction, in the program's order: [address, signs, changes].
export const lockAccounts = a => [[a.payer, true, true], [a.creator, true, false], [a.source, false, true], [a.mint, false, false],
  [a.record, false, true], [a.vault, false, true], [a.tokenProgram, false, false], ['1'.repeat(32), false, false], [a.beneficiary, false, false]];
export const ownAccounts = a => [[a.person, true, false], [a.record, false, true]];
export const handAccounts = a => [...ownAccounts(a), [a.next, false, false]];
export const payAccounts = a => [[a.person, true, true], [a.record, false, true], [a.vault, false, true], [a.mint, false, false],
  [a.to, false, true], [a.tokenProgram, false, false]];
const utf8 = s => new TextEncoder().encode(s);
export function recordSeeds(creator, nonce) { const n = new Uint8Array(8); new DataView(n.buffer).setBigUint64(0, BigInt(nonce), true); return [utf8('qlock'), need(creator, 'The creator'), n]; }
export const vaultSeeds = record => [utf8('qvault'), need(record, 'The lock')];
/// Where a lock keeps its tokens, from the number its record holds. For readers that have no wallet library at hand.
export async function vaultAddress(record, bump, program) {
  const parts = [utf8('qvault'), need(record, 'The lock'), Uint8Array.of(bump), need(program, 'The program'), utf8('ProgramDerivedAddress')];
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((at, p) => { all.set(p, at); return at + p.length; }, 0);
  return base58(new Uint8Array(await crypto.subtle.digest('SHA-256', all)));
}
/// The filter that lists every lock of a token, or every lock a wallet receives.
export const lockFilters = ({mint, beneficiary}) => [{memcmp: {offset: 0, bytes: base58(utf8(MAGIC))}},
  ...(mint ? [{memcmp: {offset: RECORD.mint, bytes: mint}}] : []), ...(beneficiary ? [{memcmp: {offset: RECORD.beneficiary, bytes: beneficiary}}] : [])];

/// One lock record as the rest of the site reads locks (kind 0 drip, 1 parts, 2 custom dates).
export function readRecord(address, bytes) {
  const d = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes ?? []), v = new DataView(d.buffer, d.byteOffset, d.byteLength);
  if (d.length < RECORD.header || String.fromCharCode(...d.subarray(0, 8)) !== MAGIC) throw Error('This is not a lock.');
  const count = d[10], key = at => base58(d.subarray(at, at + 32)), long = at => v.getBigUint64(at, true);
  if (count > MAX_POINTS || d.length !== RECORD.header + count * RECORD.point) throw Error('This lock could not be read.');
  const points = Array.from({length: count}, (_, i) => ({offset: v.getUint32(184 + i * 6, true), bps: v.getUint16(188 + i * 6, true)}));
  const steps = v.getUint16(12, true);
  // A finished lock holds nothing, yet its owner may announce tokens a stranger sent to it. Those were never locked, so they are
  // kept apart: counted as an announcement they would exceed what the lock holds and make every lock of the token unreadable.
  const done = long(120) === long(128), said = {amount: String(long(136)), readyAt: Number(long(144))};
  return {id: address, chainId: 'solana', kind: count ? 2 : steps ? 1 : 0, steps, points, token: key(16), beneficiary: key(48), creator: key(80), nonce: String(long(112)),
    total: String(long(120)), claimed: String(long(128)), announced: done ? '0' : said.amount, readyAt: done ? 0 : said.readyAt,
    taking: done && said.amount !== '0' ? said : null, vaultBump: d[9], start: Number(long(152)), createdAt: Number(long(160)),
    cliff: v.getUint32(168, true), span: v.getUint32(172, true), notice: v.getUint32(176, true)};
}
/// Only the lock program can supply a lock record.
export function readLockAccount(address, owner, data, program) {
  if (owner !== program) throw Error('This is not a lock.');
  return readRecord(address, data);
}

/// A vault must hold this token for this record under the token's own program.
export function readVault(owner, bytes, lock, tokenProgram) {
  const d = Uint8Array.from(bytes ?? []);
  const layout = tokenProgram === TOKEN ? d.length === 165 : tokenProgram === TOKEN_2022
    && (d.length === 165 || (d.length >= 166 && d[165] === 2));
  if (owner !== tokenProgram || !layout || ![1, 2].includes(d[108])
    || base58(d.subarray(0, 32)) !== lock.token || base58(d.subarray(32, 64)) !== lock.id) {
    throw Error('The vault could not be read.');
  }
  return heldIn(d);
}

export const releasedAt = (lock, at) => vestedLock(lock, at);

/// The first second at which more has been released than was withdrawn. `at` when that is already so, null for a finished lock.
export function nextRelease(lock, at) {
  const total = BigInt(lock.total), claimed = BigInt(lock.claimed), open = lock.start + lock.cliff;
  if (claimed >= total) return null;
  if (releasedAt(lock, at) > claimed) return at;
  const dates = lock.kind === 2 ? lock.points.map(p => p.offset) : lock.steps ? Array.from({length: lock.steps}, (_, i) => i * lock.span) : null;
  if (dates) return open + dates.find(d => releasedAt(lock, open + d) > claimed);
  return open + Number(((claimed + 1n) * BigInt(lock.span) + total - 1n) / total);
}
/// What can really leave after a live announcement, and from when: the notice and the release must both have passed. Null when nothing can.
export function leaving(lock, at) {
  const said = BigInt(lock.announced), until = lock.readyAt + WINDOW;
  if (!said || at > until) return null;
  const first = nextRelease(lock, at);
  if (first === null) return null;
  const from = Math.max(lock.readyAt, first), free = releasedAt(lock, until) - BigInt(lock.claimed);
  return from > until ? null : {amount: String(said < free ? said : free), from, until};
}

/// What a longer wait does to a lock, for the person to see first. Throws in plain words where it could not or would not change anything.
export function extended(lock, by, at) {
  const length = scheduleLength(lock), cliff = lock.cliff + whole(by, MAX_SPAN, 'The wait'), next = {...lock, cliff}, end = lock.start + cliff + length;
  if (cliff + length > MAX_SPAN) throw Error('A lock can run for at most 10 years.');
  if (end > at + MAX_SPAN) throw Error('A lock must end within 10 years from now.');
  if (end <= at) throw Error('That day has already passed, so nothing would change. Choose a longer time.');
  return {cliff, first: nextRelease(next, at), end, firstBefore: nextRelease(lock, at), endBefore: end - by,
    again: String(releasedAt(lock, at) - releasedAt(next, at)), unused: !!leaving(lock, at) && !leaving(next, at)};
}

/// What the owner of a lock can do now, and the sentence that says why not. `at` is the network's time.
/// A finished lock also needs `left` (what a stranger sent to it) and `closed`, which the read route adds.
export function nextStep(lock, at) {
  const row = classifyLock(lock, at), free = BigInt(row.released), said = BigInt(lock.announced), until = lock.readyAt + WINDOW;
  if (BigInt(row.held) === 0n) {
    const left = BigInt(lock.left ?? 0), t = lock.taking, last = t ? t.readyAt + WINDOW : 0;
    if (lock.closed) return {step: 'closed', amount: '0'};
    if (!left) return {step: 'empty', amount: '0'};
    // An announcement that names less than what is there now takes nothing.
    if (t && at <= last && BigInt(t.amount) >= left) {
      return at < t.readyAt ? {step: 'leftWait', amount: String(left), at: t.readyAt, until: last} : {step: 'empty', amount: String(left)};
    }
    return {step: 'leftover', amount: String(left), notice: lock.notice};
  }
  const first = nextRelease(lock, at);
  if (said > 0n && at <= until) {
    const go = leaving(lock, at);
    if (!go) return {step: 'early', amount: String(said), at: first, until};
    if (at < go.from) return {step: 'wait', amount: go.amount, at: go.from, until};
    return {step: 'withdraw', amount: String(said < free ? said : free), until};
  }
  // Made on this day, the announcement is ready at the very moment of the release and all seven days to withdraw are left.
  const from = first - lock.notice;
  if (!free && at < from) return {step: 'locked', amount: '0', at: first, from};
  return {step: 'announce', amount: String(free), missed: said > 0n, notice: lock.notice, at: first};
}

/// The network's own time, from its clock account.
export const clockIn = bytes => { const d = Uint8Array.from(bytes); return Number(new DataView(d.buffer).getBigInt64(32, true)); };
/// Who can still change the program: null when nobody can. `program` is its account; `data` the account the first one names.
const UPGRADEABLE = 'BPFLoaderUpgradeab1e11111111111111111111111', FIXED = new Set(['BPFLoader1111111111111111111111111111111111', 'BPFLoader2111111111111111111111111111111111']);
export function programData(owner, bytes) {
  if (FIXED.has(owner)) return null;
  const d = Uint8Array.from(bytes ?? []);
  if (owner !== UPGRADEABLE || d.length < 36 || new DataView(d.buffer).getUint32(0, true) !== 2) throw Error('This is not a program.');
  return base58(d.subarray(4, 36));
}
export function upgradeKey(owner, bytes) {
  const d = Uint8Array.from(bytes ?? []);
  if (owner !== UPGRADEABLE || d.length < 13 || new DataView(d.buffer).getUint32(0, true) !== 3 || d[12] > 1 || (d[12] && d.length < 45)) throw Error('The program could not be read.');
  return d[12] ? base58(d.subarray(13, 45)) : null;
}

/// The balance in a token account's bytes.
export const heldIn = bytes => { const d = Uint8Array.from(bytes); return new DataView(d.buffer).getBigUint64(64, true); };
const PLAIN = new Set([18, 19, 20, 21, 22, 23]);
/// Whether a token can be locked, from its mint account. A freeze key is allowed, and said out loud.
export function readMint(owner, bytes) {
  const d = Uint8Array.from(bytes ?? []), v = new DataView(d.buffer);
  if (owner !== TOKEN && owner !== TOKEN_2022) return {ok: false, reason: 'This address is not a token.'};
  if (d.length < 82 || d[45] !== 1 || (d.length > 82 && (d.length < 166 || d[165] !== 1))) return {ok: false, reason: 'This address is not a token.'};
  for (let at = 166; at + 4 <= d.length;) {
    const kind = v.getUint16(at, true);
    if (!kind) break;
    if (!PLAIN.has(kind)) return {ok: false, reason: 'This token has rules that can move, shrink or block a balance, so it cannot be locked.'};
    at += 4 + v.getUint16(at + 2, true);
  }
  return {ok: true, tokenProgram: owner, decimals: d[44], supply: String(v.getBigUint64(36, true)), freezeKey: v.getUint32(46, true) === 1 ? base58(d.subarray(50, 82)) : null};
}

const REFUSED = {2: 'That wallet cannot receive this lock.', 3: 'That schedule is not valid.', 4: 'A lock can run for at most 10 years.',
  5: 'A lock must end within 10 years from now.', 6: 'The notice can be at most 90 days.', 8: 'Enter an amount above zero.', 10: 'This is not a lock.',
  11: 'Only the wallet that receives this lock can do that.', 12: 'That is more than the lock still holds.', 13: 'Announce an amount first.',
  14: 'The notice has not passed yet.', 15: 'That announcement ran out after 7 days. Announce again.', 16: 'Nothing has been released yet.',
  17: 'A lock can only be made longer.', 18: 'A notice can only be made longer.', 19: 'This lock still holds tokens.',
  27: 'These tokens are already locked.', 21: 'The tokens can only go to the wallet that receives this lock.', 25: 'This token has rules that can move, shrink or block a balance, so it cannot be locked.',
  28: 'That wallet cannot receive this lock.', 29: 'This lock is finished, so nothing about it can change.',
  30: 'Someone sent tokens to this lock. Announce them first, then close it.',
  31: 'That is not a wallet anyone can sign with. Enter the wallet’s own address, not a token account.'};
/// Refusals of the token program and of the network itself, by their published numbers.
const OTHERS = {1: 'This wallet does not have enough SOL or tokens for this. Nothing was sent.',
  17: 'This token balance is frozen by the token’s creator. Nothing was sent.',
  36: 'This wallet only takes payments that carry a note, so the tokens cannot arrive. Turn that off in your wallet, then try again.',
  42: 'This wallet blocks other programs from moving its tokens (CPI guard). Turn that off in your wallet, then try again.'};
/// A refusal in plain words, or null for a number nobody here knows.
export function refusal(code) { const n = Number(code) - 0x5100; return OTHERS[Number(code)] || (n > 0 && n < 32 ? REFUSED[n] || 'The network refused this. Nothing changed.' : null); }
export {MIN_LOCK_NOTICE};
