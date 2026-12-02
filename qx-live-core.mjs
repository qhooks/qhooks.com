// Live hub wire core (BACKEND-CORE, 2026-11-18). Pure functions shared by the hub (server/live-hub.mjs) and the
// browser (public/qx-live.mjs), so both sides rebuild exactly the same body from a snapshot plus patches.
//
// Frames (JSON text):
//   {t:'s', topic, seq, at, h, body}        snapshot: the full body the route would answer
//   {t:'p', topic, seq, base, at, h, d}     patch from body #base to body #seq
//   {t:'e', topic, code}                    hub-side problem; the client falls back to its own poll
// h is fnv1a32 over JSON.stringify of the rebuilt body; a client whose rebuild differs asks for a snapshot ("resync").
//
// Patch d = {set:{key:value}, del:[key], arr:{key:{up:[item], ord:[id]|undefined}}}
//  - set/del act on top-level keys of the body;
//  - arr diffs top-level arrays whose items all carry a stable id (see itemId): changed or new items go in up,
//    and ord lists every id in order whenever the sequence changed (adds, removals, re-rank).
// Arrays without stable ids are sent whole through set.

export const LIVE_PROTOCOL = 1;

export function itemId(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  if (o.tx != null && (o.idx != null || o.logIndex != null)) return 'x' + o.tx + ':' + (o.idx ?? o.logIndex);
  if (o.chainId != null && o.pool != null) return 'p' + o.chainId + ':' + o.pool;
  if (o.chainId != null && o.token != null && typeof o.token === 'string') return 'k' + o.chainId + ':' + o.token;
  if (o.time != null && (typeof o.time === 'number' || typeof o.time === 'string')) return 't' + o.time;
  if (o.id != null && (typeof o.id === 'number' || typeof o.id === 'string')) return 'i' + o.id;
  return null;
}

function keyedIds(list) {
  if (!Array.isArray(list) || !list.length) return null;
  const ids = new Array(list.length), seen = new Set();
  for (let i = 0; i < list.length; i++) {
    const id = itemId(list[i]);
    if (id == null || seen.has(id)) return null;
    seen.add(id); ids[i] = id;
  }
  return ids;
}

const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

export function diffBodies(prev, next) {
  if (!prev || typeof prev !== 'object' || Array.isArray(prev) || !next || typeof next !== 'object' || Array.isArray(next)) return null;
  const d = {};
  for (const k of Object.keys(next)) {
    const a = prev[k], b = next[k];
    if (Object.hasOwn(prev, k) && same(a, b)) continue;
    const ia = Object.hasOwn(prev, k) ? keyedIds(a) : null, ib = keyedIds(b);
    if (ia && ib) {
      const old = new Map(ia.map((id, i) => [id, JSON.stringify(a[i])]));
      const up = [];
      for (let i = 0; i < b.length; i++) if (old.get(ib[i]) !== JSON.stringify(b[i])) up.push(b[i]);
      const ord = ia.length === ib.length && ia.every((id, i) => id === ib[i]) ? undefined : ib;
      (d.arr ||= {})[k] = ord ? {up, ord} : {up};
    } else (d.set ||= {})[k] = b;
  }
  for (const k of Object.keys(prev)) if (!Object.hasOwn(next, k)) (d.del ||= []).push(k);
  return d;
}

export const emptyPatch = d => !d || (!d.set && !d.del && !d.arr);

// Returns the rebuilt body, or null when the patch does not fit (the caller then asks for a snapshot).
export function applyPatch(prev, d) {
  if (!prev || typeof prev !== 'object' || !d || typeof d !== 'object') return null;
  const out = {...prev};
  if (d.set) for (const k of Object.keys(d.set)) out[k] = d.set[k];
  if (d.del) for (const k of d.del) delete out[k];
  if (d.arr) for (const k of Object.keys(d.arr)) {
    const {up = [], ord} = d.arr[k] || {}, base = Array.isArray(prev[k]) ? prev[k] : null;
    if (!base) return null;
    const ids = keyedIds(base);
    if (!ids && base.length) return null;
    const byId = new Map((ids || []).map((id, i) => [id, base[i]]));
    for (const item of up) { const id = itemId(item); if (id == null) return null; byId.set(id, item); }
    if (ord) {
      const list = new Array(ord.length);
      for (let i = 0; i < ord.length; i++) { if (!byId.has(ord[i])) return null; list[i] = byId.get(ord[i]); }
      out[k] = list;
    } else {
      // No reorder: every update must replace an item already in place.
      if (up.some(item => !ids?.includes(itemId(item)))) return null;
      out[k] = (ids || []).map(id => byId.get(id));
    }
  }
  return out;
}

// FNV-1a 32-bit over the JSON text, as hex. Cheap enough for a 130 KB body per frame.
export function bodyHash(body) {
  const s = JSON.stringify(body);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

// Topics. Each topic names exactly one existing public GET route; the hub reads that route and nothing else.
//   feed:<sorted query>           -> /api/terminal/market/feed?<query>   (Discover / Trending / New / Pulse lists)
//   market:<chain>:<controller>:<tf> -> /api/terminal/market/<chain>/<controller>?tf=<tf>   (QHooks token page)
const FEED_KEYS = /^[a-z][a-zA-Z0-9_]{0,23}$/, FEED_VALUE = /^[A-Za-z0-9_.:,\-]{0,64}$/;
const CHAIN = /^(?:\d{1,7}|solana)$/, CONTROLLER = /^0x[0-9a-f]{40}$/, TF = /^(?:\d{1,6}|[1-9]\d{0,2}[smhdw])$/;
export const LIVE_TOPIC_MAX = 512;

export function feedTopic(query) {
  const params = new URLSearchParams(query);
  const pairs = [...params].filter(([k]) => k !== '_');
  if (!pairs.length || pairs.length > 16) return null;
  for (const [k, v] of pairs) if (!FEED_KEYS.test(k) || !FEED_VALUE.test(v)) return null;
  pairs.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);
  const name = 'feed:' + new URLSearchParams(pairs).toString();
  return name.length <= LIVE_TOPIC_MAX ? name : null;
}

export function marketTopic(chain, controller, tf) {
  chain = String(chain); controller = String(controller || '').toLowerCase(); tf = String(tf ?? '60');
  return CHAIN.test(chain) && CONTROLLER.test(controller) && TF.test(tf) ? `market:${chain}:${controller}:${tf}` : null;
}

// topic -> {name, kind, path} or null. path is origin-relative.
export function parseTopic(raw) {
  if (typeof raw !== 'string' || !raw || raw.length > LIVE_TOPIC_MAX) return null;
  if (raw.startsWith('feed:')) {
    const name = feedTopic(raw.slice(5));
    return name === raw ? {name, kind: 'feed', path: '/api/terminal/market/feed?' + raw.slice(5)} : null;
  }
  if (raw.startsWith('market:')) {
    const [, chain, controller, tf] = raw.split(':');
    const name = marketTopic(chain, controller, tf);
    return name === raw ? {name, kind: 'market', path: `/api/terminal/market/${chain}/${controller}?tf=${encodeURIComponent(tf)}`} : null;
  }
  return null;
}

// ---- Event view for lists (ux-finish contract, 2026-11-18) ----
// Same formula as qx-terminal-feed-core.mjs rowKey (kept here so qx-live stays out of the feed's bundle graph):
// chainId + launch controller or token address (lower-case on EVM, exact on Solana) + pool.
export function feedRowKey(row) {
  const address = row?.launch?.controller || row?.token?.address || '';
  return String(row?.chainId) + ':' + (String(row?.chainId) === 'solana' ? address : String(address).toLowerCase()) + ':' + (row?.pool || '');
}
// Turns two consecutive feed bodies into list events. The list stays the owner of filtering, Safe-start, ranking,
// order and rendering; these are only facts:
//   ["n", row]                 new row, full feed row schema (same object the feed route answers)
//   ["k", key, fields]         changed fields of an existing row; always carries the row's observedAt (ms)
//   ["r", key]                 row left the feed
//   ["o", [key...]]            the feed's own order changed (a hint; the list decides when to re-rank)
//   ["m", {key: value}]        changed top-level fields other than rows (observedAt, total, coverage, ...)
// rows without observedAt never produce "k" (the honesty rule needs a clock); they arrive as "n"/"r" only.
export function feedEvents(prev, next, rowKey = feedRowKey) {
  const out = [];
  if (!next || typeof next !== 'object') return out;
  const meta = {};
  for (const k of Object.keys(next)) if (k !== 'rows' && JSON.stringify(prev?.[k]) !== JSON.stringify(next[k])) meta[k] = next[k];
  if (Object.keys(meta).length) out.push(['m', meta]);
  const before = new Map((Array.isArray(prev?.rows) ? prev.rows : []).map(r => [rowKey(r), r]));
  const after = Array.isArray(next.rows) ? next.rows : [];
  const seen = new Set();
  for (const row of after) {
    const key = rowKey(row); seen.add(key);
    const old = before.get(key);
    if (!old) { out.push(['n', row]); continue; }
    const fields = {};
    for (const f of Object.keys(row)) if (JSON.stringify(old[f]) !== JSON.stringify(row[f])) fields[f] = row[f];
    if (!Object.keys(fields).length) continue;
    const at = typeof row.observedAt === 'number' ? row.observedAt : typeof row.observedAt === 'string' ? Date.parse(row.observedAt) : NaN;
    if (!Number.isFinite(at)) { out.push(['r', key], ['n', row]); continue; }   // no clock: never a bare tick
    out.push(['k', key, {...fields, observedAt: at}]);
  }
  for (const key of before.keys()) if (!seen.has(key)) out.push(['r', key]);
  const prevOrder = [...before.keys()].filter(k => seen.has(k)), nextOrder = after.map(rowKey).filter(k => before.has(k));
  if (prevOrder.join('\n') !== nextOrder.join('\n') || out.some(e => e[0] === 'n' || e[0] === 'r')) out.push(['o', after.map(rowKey)]);
  return out;
}
