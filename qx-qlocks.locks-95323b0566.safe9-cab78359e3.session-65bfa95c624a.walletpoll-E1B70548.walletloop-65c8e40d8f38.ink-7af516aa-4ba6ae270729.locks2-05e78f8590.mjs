import {captureActionContext} from "/qx-chain.locks2-da3676d6b7.mjs";
import {readLockIndex,indexedLockRow} from '/qx-qlocks-index-read.locks-b29aea3050.locks2-c2430af424.mjs';
import {lockRead, fillLockSection} from './qx-qlocks-read.mjs';
// QLocks page (/qlocks): look up any token's locks, lock tokens (one or a whole sheet), lock LP positions, manage
// your own locks, and, in a separate section, revocable staff grants (never shown or counted as locked).
// Reads go to public RPCs; every write is a transaction the connected wallet signs.
import { calldata, ethCall as chainEthCall, rpc as chainRpc, words, toAddress, uintArray, parseUnits, formatUnits, erc20, send, ensureAllowance, connectedAddress, onWalletChange, CHAIN_NAME, h } from "/qx-chain.locks2-da3676d6b7.mjs";
import { visibleChains, chainById } from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';
import * as C from '/qx-qlocks-core.locks-32c9e21410.locks2-0fb1c6461c.mjs';
import { extraAddress } from "/qx-extras.safe9-81b58e82e6.session-ffefa8366047.walletpoll-BDA82916.walletloop-39cf50745e13.ink-7af516aa-812a3511b022.locks2-a5c6adf817.mjs";
import { openWallet } from "/qx-qlocks-wallet.safe9-88cf247fe1.session-3aa4cdab0d21.walletpoll-E4E34142.walletloop-b58a1e0e0220.ink-7af516aa-f969e392d326.locks2-f5c97ff717.mjs";
import {SOL_LOCKS_PROGRAM} from './qx-sol-locks-config.locks2-3149876dc4.mjs';

const root = document.getElementById('qlk-root');
const rpc = (id, method, params) => chainRpc(id, method, params, {signal: AbortSignal.timeout(8000)});
const ethCall = (id, to, data) => chainEthCall(id, to, data, undefined, {signal: AbortSignal.timeout(8000)});
const codeAt = (id, address) => rpc(id, 'eth_getCode', [address, 'latest']);
let art, chainId = new URLSearchParams(location.search).get('chain') || '4663';
const onSolana = () => chainId === 'solana';
if (!chainById(chainId) && !(SOL_LOCKS_PROGRAM && onSolana())) chainId = '4663';
// Solana addresses keep their capitals; the others are compared in lower case.
const tidy = token => onSolana() ? token.trim() : token.trim().toLowerCase();
let tokenParam = tidy(new URLSearchParams(location.search).get('token') || '');

async function artifact() {
  if (!art) art = fetch('/full-launch/qlocks-v2.json', { cache: 'no-store', signal: AbortSignal.timeout(8000) }).then(r => { if (!r.ok) throw Error('QLocks details unavailable'); return r.json(); })
    .then(a => { if (a.kind !== 'qhooks-qlocks-v2' || a.schemaVersion !== 1) throw Error('Unknown QLocks artifact'); return a; }).catch(e => { art = null; throw e; });
  return art;
}
const L = async () => (await artifact()).contracts.locksV2;
const G = async () => (await artifact()).contracts.grants;
const call = async (c, name, types = [], values = []) => ethCall(chainId, c.address, calldata(c.selectors[name], types, values));
const live = async c => (await codeAt(chainId, c.address)) !== '0x';
const chainNow = async () => Number(BigInt((await rpc(chainId, 'eth_getBlockByNumber', ['latest', false])).timestamp));
const short = a => a.slice(0, 6) + '…' + a.slice(-4);
const when = C.formatLockDate;
const isAddr = s => /^0x[0-9a-f]{40}$/.test(String(s).toLowerCase());

function decodeLock(id, hex) {
  const w = words(hex);
  return { id, token: toAddress(w[0]), start: Number(w[1]), cliff: Number(w[2]), beneficiary: toAddress(w[3]), span: Number(w[4]), notice: Number(w[5]), steps: Number(w[6]), kind: Number(w[7]), total: w[8], claimed: w[9], announced: w[10], readyAt: Number(w[11]) };
}
function decodeLp(id, hex) {
  const w = words(hex);
  return { id, manager: toAddress(w[0]), kind: Number(w[1]), unlockAt: Number(w[2]), beneficiary: toAddress(w[3]), notice: Number(w[4]), readyAt: Number(w[5]), token0: toAddress(w[6]), token1: toAddress(w[7]), tokenId: w[8] };
}
function decodeGrant(id, hex) {
  const w = words(hex);
  return { id, token: toAddress(w[0]), start: Number(w[1]), cliff: Number(w[2]), grantor: toAddress(w[3]), span: Number(w[4]), steps: Number(w[5]), revoked: w[6] !== 0n, recipient: toAddress(w[7]), total: w[8], claimed: w[9] };
}

// The last result stays on screen after the page refreshes its numbers.
let flash = '';
async function act(btn, status, fn) {
  btn.disabled = true;
  status.textContent = '';
  const reviewChain = chainId,
    me = connectedAddress();
  const fields = [...(btn.closest?.('section,details')?.querySelectorAll('input,select,textarea') || [])];
  const values = fields.map((f) => f.value);
  const review = captureActionContext(
    reviewChain,
    me,
    () => {
      if (fields.some((f, i) => f.value !== values[i])) throw Error('Your lock details changed. Review again.');
      if (chainId !== reviewChain) throw Error('Your network changed. Review this action again.');
    },
    fields,
  );
  const say = (text) => {
    status.textContent = text;
  };
  say.assert = review.assert;
  try {
    await review.check();
    await fn(say);
    status.textContent ||= 'Done.';
    flash = status.textContent;
    setTimeout(refreshLocks, 1500);
  } catch (e) {
    status.textContent = e.message || 'That did not go through';
  } finally {
    review.close();
    btn.disabled = false;
  }
}
const status = () => h('p', { class: 'qtx-status', role: 'status', ariaLive: 'polite' });
const field = (label, input, hint) => h('label', { class: 'qlk-field' }, h('span', {}, label), input, hint ? h('small', {}, hint) : null);
const input = (attrs = {}) => h('input', { type: 'text', autocomplete: 'off', ...attrs });
const select = (label, opts, def) => h('select', { ariaLabel: label }, ...opts.map(([v, t]) => h('option', { value: String(v), selected: String(v) === String(def) }, t)));

// ---------------------------------------------------------------- chain + token picker

function chainPicker() {
  const s = select('Network', [...visibleChains().map(c => [c.id, c.name]), ...(SOL_LOCKS_PROGRAM ? [['solana', 'Solana']] : [])], chainId);
  s.addEventListener('change', () => { const was = onSolana(); chainId = s.value; if (was !== onSolana()) tokenParam = ''; refreshLocks(); });
  return s;
}

// ---------------------------------------------------------------- lookup: badge, summary, lists

// The original QLocks contract (v1): same rules, cliff + drip only. Read-only here; its beneficiaries manage it on Trade.
const V1 = { get: '0x9507d39a', locksOf: '0xc3f9ab58', summary: '0x9522a80a', count: '0x06661abd' };
function decodeV1(id, hex) {
  const w = words(hex);
  return { id, v1: true, kind: C.KIND.LINEAR, steps: 0, token: toAddress(w[0]), start: Number(w[1]), cliff: Number(w[2]), beneficiary: toAddress(w[3]), span: Number(w[4]), notice: Number(w[5]), total: w[6], claimed: w[7], announced: w[8], readyAt: Number(w[9]) };
}
const ZERO5 = [0n, 0n, 0n, 0n, 0n];

/// One token's locks across QLocks v2 (`c`, null when not set up on this chain) and v1 (`v1`, null when absent).
async function tokenSection(c, v1, token) {
  const [t, proof] = await Promise.all([erc20(chainId, token), readLockIndex(chainId, token)]);
  const box = h('section', { class: 'qlk-card' }, h('h2', {}, (t.symbol || 'Token') + ' on ' + CHAIN_NAME[chainId]));
  if (proof.state !== 'ready' || !proof.supply) {
    const retry = h('button', { type: 'button', class: 'qtx-mini' }, 'Retry');
    retry.addEventListener('click', refreshLocks);
    box.append(h('p', { class: 'qtb-note', role: 'status' }, 'Lock index is refreshing.'), retry);
    return box;
  }
  const model = C.badgeModel({ supply: proof.supply, summary: proof.summary, lp: proof.lp, now: proof.observedAt }),
    fmt = (n) => formatUnits(BigInt(n), t.decimals, 2) + ' ' + (t.symbol || 'tokens');
  box.append(
    h('div', { class: 'qlk-badge qlk-' + model.level }, h('b', {}, model.title), ...model.lines.map((x) => h('span', {}, x))),
    h('p', { class: 'qtb-note' }, fmt(proof.summary.locked) + ' Locked · ' + fmt(proof.summary.released) + ' Released and not withdrawn.'),
  );
  if (proof.summary.unprotected !== '0')
    box.append(
      h('p', { class: 'qtb-note' }, fmt(proof.summary.unprotected) + ' unvested with less than 3 days of notice; excluded from Locked.'),
    );
  if (model.noticeLine) box.append(h('p', { class: 'qtb-note' }, model.noticeLine));
  const row = (l) =>
    h(
      'li',
      { 'data-lock-id': l.id },
      h('div', {}, h('b', {}, fmt(l.locked) + ' Locked · ' + fmt(l.released) + ' Released'), h('span', {}, ' for ' + short(l.beneficiary))),
      h(
        'span',
        { class: 'qtx-meta' },
        'Lock #' +
          l.id +
          ' · ' +
          C.describeSchedule(l, l.points) +
          ' · ' +
          C.describeDates(l, l.points, when) +
          ' · notice ' +
          Math.round(l.notice / C.DAY) +
          ' d' +
          (l.backdated ? ' · Start precedes creation' : ''),
      ),
    );
  const list = h('ul', { class: 'qtx-locks' }, ...proof.rows.map(row));
  box.append(list);
  let next = proof.nextCursor;
  const more = h('button', { type: 'button', class: 'qtx-mini', hidden: next === null }, 'Load more locks');
  more.addEventListener('click', async () => {
    more.disabled = true;
    try {
      const page = await readLockIndex(chainId, token, { cursor: next });
      list.append(...page.rows.map(row));
      next = page.nextCursor;
      more.hidden = next === null;
    } catch (e) {
      box.append(h('p', { role: 'status' }, e.message));
    } finally {
      more.disabled = false;
    }
  });
  box.append(more);
  const lpRow = (p) =>
    h(
      'li',
      {},
      h('b', {}, (Number(p.kind) === 4 ? 'Uniswap v4' : 'Uniswap v3') + ' position #' + p.tokenId),
      h(
        'span',
        { class: 'qtx-meta' },
        p.withdrawn
          ? 'Withdrawn'
          : (p.unlockAt ? 'Position unlocks ' + when(p.unlockAt) : 'Position locked permanently') +
              ' · withdrawal notice ' +
              Math.round(p.notice / C.DAY) +
              ' d',
      ),
    );
  if (proof.lpRows?.length) {
    const lps = h('ul', { class: 'qtx-locks' }, ...proof.lpRows.map(lpRow));
    box.append(h('h3', {}, 'LP positions'), lps);
    let cursor = proof.nextLpCursor;
    const load = h('button', { type: 'button', class: 'qtx-mini', hidden: cursor === null }, 'Load more LP positions');
    load.addEventListener('click', async () => {
      load.disabled = true;
      try {
        const r = await fetch('/api/qlocks/' + chainId + '/' + token + '/lp?cursor=' + cursor, { cache: 'no-store' });
        if (!r.ok) throw Error('LP positions are refreshing.');
        const b = await r.json();
        lps.append(...b.lpRows.map(lpRow));
        cursor = b.nextLpCursor;
        load.hidden = cursor === null;
      } finally {
        load.disabled = false;
      }
    });
    box.append(load);
    if (!proof.lp?.verified) box.append(h('p', { class: 'qtb-note' }, 'A position count does not establish the share of liquidity locked.'));
  }
  const shareBtn = h('button', { type: 'button', class: 'qtx-mini', disabled: !model.any }, 'Share card');
  shareBtn.addEventListener('click', () =>
    shareCard({
      symbol: t.symbol || 'token',
      model,
      schedule: proof.rows.length === 1 ? C.describeSchedule(proof.rows[0], proof.rows[0].points) : '',
      contract: c ? c.address : v1,
    }),
  );
  box.append(h('div', { class: 'qtx-actions' }, shareBtn));
  return box;
}

async function recentTokens(){
 const r=await fetch('/api/qlocks/'+chainId+'/recent',{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)return null;const b=await r.json();if(!b.tokens?.length)return null;
 const list=h('ul',{class:'qtx-locks qlk-recent'});const add=async tokens=>{for(const tk of tokens){const t=await erc20(chainId,tk).catch(()=>({symbol:''}));list.append(h('li',{},h('a',{href:'/qlocks?chain='+chainId+'&token='+tk},t.symbol||short(tk)),h('span',{class:'qtx-meta'},' '+short(tk))));}};await add(b.tokens);let cursor=b.nextCursor;
 const more=h('button',{type:'button',class:'qtx-mini',hidden:cursor===null},'Load more tokens');more.addEventListener('click',async()=>{more.disabled=true;try{const r=await fetch('/api/qlocks/'+chainId+'/recent?cursor='+cursor,{cache:'no-store'});if(!r.ok)throw Error('Lock index is refreshing.');const p=await r.json();await add(p.tokens);cursor=p.nextCursor;more.hidden=cursor===null;}finally{more.disabled=false;}});return h('section',{class:'qlk-card'},h('h2',{},'QLocks on '+CHAIN_NAME[chainId]),list,more);
}

function shareCard({ symbol, model, schedule, contract }) {
  const url = 'qhooks.com/qlocks?chain=' + chainId;
  const svg = C.shareCardSvg({ symbol, chainName: CHAIN_NAME[chainId], model, schedule, contract, url });
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 630; cv.getContext('2d').drawImage(img, 0, 0);
    cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = symbol + '-locked-with-qlocks.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const text = '$' + symbol + ': ' + model.lines.join(', ') + '.' + (model.noticeLine?' '+model.noticeLine:'');
  window.open('https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent('https://' + url + '&token=' + tokenParam), '_blank', 'noopener');
}

// ---------------------------------------------------------------- lock tokens: one, or a whole sheet

function lockForm(c, me) {
  const st = status();
  const token = input({ placeholder: 'Token address', value: tokenParam, ariaLabel: 'Token address' });
  const amount = input({ inputMode: 'decimal', placeholder: '0.0', ariaLabel: 'Amount' });
  const who = input({ placeholder: me || '0x…', ariaLabel: 'Beneficiary' });
  const preset = select(
    'Schedule',
    [...C.PRESETS.map((p) => [p.key, p.label]), ['custom-steps', 'Custom steps'], ['custom-points', 'Custom dates']],
    'monthly-12',
  );
  const cliff = input({ value: '6m', ariaLabel: 'Cliff' }),
    every = input({ value: '30d', ariaLabel: 'Time between unlocks' }),
    steps = input({ value: '12', inputMode: 'numeric', ariaLabel: 'Number of unlocks' });
  const points = h('textarea', {
    rows: 3,
    placeholder: 'One per line: time after the cliff, percent unlocked by then\n0d, 10\n3m, 40\n1y, 100',
    ariaLabel: 'Custom unlock points',
  });
  const notice = select(
    'Sell notice',
    [
      [259200, '3 days'],
      [604800, '7 days'],
      [1209600, '14 days'],
      [2592000, '30 days'],
    ],
    259200,
  );
  const custom = h(
    'div',
    { class: 'qtx-row', hidden: true },
    field('Cliff', cliff, 'e.g. 6m, 90d, 1y'),
    field('Every', every),
    field('Unlocks', steps),
  );
  const customPts = h(
    'div',
    { hidden: true },
    field('Cliff', cliff.cloneNode()),
    field('Unlock points', points, 'Cumulative percent; the last line must be 100'),
  );
  preset.addEventListener('change', () => {
    custom.hidden = preset.value !== 'custom-steps';
    customPts.hidden = preset.value !== 'custom-points';
  });
  const btn = h('button', { type: 'button', class: 'workspace-button', disabled: !me }, me ? 'Lock tokens' : 'Connect a wallet to lock');
  btn.addEventListener('click', () =>
    act(btn, st, async (s) => {
      if (connectedAddress() !== me) throw Error('Your wallet changed. Review this action again.');
      const fields = [token, amount, who, preset, cliff, every, steps, points, notice];
      const values = fields.map((f) => f.value);
      const assertInput = () => {
        s.assert();
        if (fields.some((f, i) => f.value !== values[i])) throw Error('Your details changed. Review the lock again.');
      };
      assertInput.check = async () => {
        await s.assert.check();
        assertInput();
      };
      const tk = token.value.trim().toLowerCase();
      if (!isAddr(tk)) throw new TypeError('Enter the token address');
      const t = await erc20(chainId, tk, me),
        amt = parseUnits(amount.value, t.decimals);
      assertInput();
      if (amt === 0n || amt > t.balance) throw new TypeError('Enter an amount you hold');
      const ben = (who.value.trim() || me).toLowerCase();
      if (!isAddr(ben)) throw new TypeError('Enter a valid beneficiary address');
      await ensureAllowance(chainId, tk, c.address, amt, s, assertInput);
      let data;
      if (preset.value === 'custom-points') {
        const lines = points.value
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => l.split(/[,;\s]+/));
        const off = lines.map(([d]) => BigInt(C.parseDuration(d))),
          bps = lines.map(([, p]) => BigInt(Math.round(Number(p) * 100)));
        data = calldata(
          c.selectors.lockCustom,
          ['address', 'address', 'uint256', 'uint64', 'uint32', 'uint32', 'uint32[]', 'uint16[]'],
          [tk, ben, amt, 0n, BigInt(C.parseDuration(customPts.querySelector('input').value)), BigInt(notice.value), off, bps],
        );
      } else {
        const p =
          preset.value === 'custom-steps'
            ? { cliff: C.parseDuration(cliff.value), span: C.parseDuration(every.value), steps: Number(steps.value) }
            : C.PRESETS.find((x) => x.key === preset.value);
        C.checkSchedule(p);
        data = p.steps
          ? calldata(
              c.selectors.lockSteps,
              ['address', 'address', 'uint256', 'uint64', 'uint32', 'uint32', 'uint16', 'uint32'],
              [tk, ben, amt, 0n, BigInt(p.cliff), BigInt(p.span), BigInt(p.steps), BigInt(notice.value)],
            )
          : calldata(
              c.selectors.lock,
              ['address', 'address', 'uint256', 'uint64', 'uint32', 'uint32', 'uint32'],
              [tk, ben, amt, 0n, BigInt(p.cliff), BigInt(p.span), BigInt(notice.value)],
            );
      }
      await send(chainId, { to: c.address, data }, s, assertInput);
      s('Locked. Nobody can cancel it or make it shorter.');
    }),
  );
  return h(
    'section',
    { class: 'qlk-card' },
    h('h2', {}, 'Lock tokens'),
    h(
      'p',
      { class: 'qtb-note' },
      'Pick a schedule. Released tokens still need a public sell notice before they can leave, and a lock can only be made longer.',
    ),
    h('div', { class: 'qtx-row' }, field('Token', token), field('Amount', amount), field('Beneficiary', who, 'Defaults to you')),
    h('div', { class: 'qtx-row' }, field('Schedule', preset), field('Sell notice', notice)),
    custom,
    customPts,
    btn,
    st,
  );
}

function sheetForm(c, me, kind) {
  const grants = kind === 'grants',
    st = status();
  const token = input({ placeholder: 'Token address', value: tokenParam, ariaLabel: 'Token address' });
  const area = h('textarea', { rows: 6, placeholder: C.SAMPLE_SHEET, ariaLabel: 'Sheet' });
  const file = h('input', { type: 'file', accept: '.csv,text/csv,text/plain', ariaLabel: 'Upload a CSV' });
  file.addEventListener('change', async () => {
    area.value = await file.files[0].text();
    preview();
  });
  const sample = h(
    'a',
    { href: 'data:text/csv;charset=utf-8,' + encodeURIComponent(C.SAMPLE_SHEET), download: grants ? 'qgrants-sheet.csv' : 'qlocks-sheet.csv' },
    'Download a sample sheet',
  );
  const table = h('div', { class: 'qlk-preview' });
  let parsed = null,
    dec = 18,
    sym = '',
    memory = {},
    previewSeq = 0;
  async function preview() {
    const revision = ++previewSeq,
      text = area.value,
      sheetChain = chainId;
    table.replaceChildren();
    parsed = null;
    const tk = token.value.trim().toLowerCase();
    if (!isAddr(tk) || !area.value.trim()) return;
    try {
      const t = await erc20(sheetChain, tk);
      if (revision !== previewSeq || chainId !== sheetChain || token.value.trim().toLowerCase() !== tk || area.value !== text) {
        throw Error('Your sheet changed. Review it again.');
      }
      dec = t.decimals;
      sym = t.symbol || '';
    } catch {
      table.append(h('p', { class: 'qtx-alert' }, 'That token was not found on ' + CHAIN_NAME[chainId] + '.'));
      return;
    }
    parsed = C.parseLockSheet(text, (s) => parseUnits(s, dec), { minimumNotice: grants ? 0 : C.MIN_LOCK_NOTICE });
    const bad = parsed.errors.filter((e) => !e.warning);
    table.append(
      h(
        'p',
        { class: bad.length ? 'qtx-alert' : 'qtb-note' },
        parsed.rows.length +
          ' row' +
          (parsed.rows.length === 1 ? '' : 's') +
          ', ' +
          formatUnits(C.sumRows(parsed.rows), dec, 2) +
          ' ' +
          sym +
          ' in ' +
          C.chunkRows(parsed.rows).length +
          ' transaction' +
          (C.chunkRows(parsed.rows).length === 1 ? '' : 's') +
          (bad.length ? '. Fix ' + bad.length + ' line' + (bad.length === 1 ? '' : 's') + ' first.' : '.'),
      ),
      ...parsed.errors.map((e) => h('p', { class: e.warning ? 'qtb-note' : 'qtx-alert' }, 'Row ' + e.line + ': ' + e.error)),
      h(
        'ul',
        { class: 'qtx-locks' },
        ...parsed.rows
          .slice(0, 200)
          .map((r) =>
            h(
              'li',
              {},
              h(
                'div',
                {},
                h('b', {}, formatUnits(r.amount, dec, 2) + ' ' + sym),
                h('span', {}, ' for ' + short(r.beneficiary) + (r.label ? ' (' + r.label + ')' : '')),
              ),
              h('span', { class: 'qtx-meta' }, C.describeSchedule(r) + (grants ? '' : ' · notice ' + Math.round(r.notice / C.DAY) + ' d')),
            ),
          ),
      ),
    );
    return { parsed, dec, sym, tk, sheetChain, text };
  }
  area.addEventListener('input', () => {
    clearTimeout(area._t);
    area._t = setTimeout(preview, 300);
  });
  token.addEventListener('change', preview);
  const btn = h(
    'button',
    { type: 'button', class: 'workspace-button', disabled: !me },
    me ? (grants ? 'Create grants' : 'Lock every row') : 'Connect a wallet first',
  );
  btn.addEventListener('click', () =>
    act(btn, st, async (s) => {
      if (connectedAddress() !== me) throw Error('Your wallet changed. Review the sheet again.');
      const snapshot = await preview();
      if (!snapshot) throw Error('Your sheet changed or could not be read. Review it again.');
      const { parsed, dec, sym, tk, sheetChain, text } = snapshot;
      const assertSheet = () => {
        s.assert();
        if (chainId !== sheetChain || token.value.trim().toLowerCase() !== tk || area.value !== text) {
          throw Error('Your sheet changed. Review it again.');
        }
      };
      assertSheet.check = async () => {
        await s.assert.check();
        assertSheet();
      };
      assertSheet();
      if (!parsed || !parsed.rows.length) throw new TypeError('Add at least one row');
      if (parsed.errors.some((e) => !e.warning)) throw new TypeError('Fix the lines marked above first');
      const chunks = C.chunkRows(parsed.rows);
      const rowKey = (r) =>
        JSON.stringify(grants ? C.grantRowValues([r]) : C.lockRowValues([r]), (_, v) => (typeof v === 'bigint' ? String(v) : v));
      const rows = parsed.rows.map(rowKey),
        id = JSON.stringify([area.value, rows]);
      const key = 'qhooks:sheet:' + JSON.stringify([sheetChain, me.toLowerCase(), tk, c.address.toLowerCase(), kind]);
      let journal = memory[key] || {},
        durable = false;
      try {
        const saved = localStorage.getItem(key);
        if (saved) journal = JSON.parse(saved);
        const probe = JSON.stringify(journal);
        localStorage.setItem(key, probe);
        durable = localStorage.getItem(key) === probe;
      } catch {}
      if (!durable && chunks.length > 1) throw Error('This browser cannot save sheet progress. Enable browser storage before starting.');
      memory[key] = journal;
      const save = () => {
        if (!durable) return;
        const value = JSON.stringify(journal);
        localStorage.setItem(key, value);
        if (localStorage.getItem(key) !== value) throw Error('Could not save sheet progress. Check your transactions before continuing.');
      };
      // Resolve every submitted batch for this wallet and coin before allowing another sheet to send.
      for (const entry of Object.values(journal)) {
        if (!entry.pending) continue;
        const { index, hash } = entry.pending;
        if (!hash) {
          // The page closed while the wallet was open. Only the person can see whether it was sent.
          if (!confirm('Part of this sheet went to your wallet and we never heard back. Look at your wallet activity first. Was it not sent?')) {
            throw Error('Check the sheet transaction in your wallet before continuing.');
          }
          entry.pending = null;
          save();
          continue;
        }
        const receipt = await rpc(sheetChain, 'eth_getTransactionReceipt', [hash]);
        if (!receipt || receipt.transactionHash?.toLowerCase() !== hash.toLowerCase() || !['0x0', '0x1'].includes(receipt.status)) {
          throw Error('Your sheet transaction is still confirming. Check again before continuing.');
        }
        if (receipt.status === '0x1') entry.done[index] = hash;
        entry.pending = null;
        save();
      }
      const previous = new Set(Object.values(journal).flatMap((entry) => entry.rows.filter((_, i) => entry.done[Math.floor(i / C.BATCH_SIZE)])));
      const entry = (journal[id] ||= { rows, done: {}, pending: null, approved: false });
      const overlap = rows.filter((r) => previous.has(r)).length;
      if (
        !entry.approved &&
        overlap &&
        !confirm(overlap + ' rows were already ' + (grants ? 'granted' : 'locked') + ' from this browser in another sheet. Send them again?')
      )
        return;
      entry.approved = true;
      save();
      const progress = () => {
        const count = chunks.reduce((n, chunk, i) => n + (entry.done[i] ? chunk.length : 0), 0);
        return (
          count +
          ' of ' +
          rows.length +
          ' rows are ' +
          (grants ? 'granted' : 'locked') +
          '. ' +
          (rows.length - count) +
          (rows.length - count === 1 ? ' is left.' : ' are left.')
        );
      };
      const remaining = chunks.flatMap((chunk, i) => (entry.done[i] ? [] : chunk)),
        total = C.sumRows(remaining);
      if (!remaining.length) {
        s(progress());
        return;
      }
      const bal = (await erc20(sheetChain, tk, me)).balance;
      if (total > bal)
        throw new TypeError('You hold ' + formatUnits(bal, dec, 2) + ' ' + sym + '; the sheet needs ' + formatUnits(total, dec, 2));
      assertSheet();
      await ensureAllowance(sheetChain, tk, c.address, total, s, assertSheet);
      for (let i = 0; i < chunks.length; i++) {
        if (entry.done[i]) continue;
        s(progress() + ' Transaction ' + (i + 1) + ' of ' + chunks.length + '.');
        const data = grants
          ? calldata(c.selectors.grantMany, ['address', C.GRANT_ROW_T], [tk, C.grantRowValues(chunks[i])])
          : calldata(c.selectors.lockMany, ['address', C.LOCK_ROW_T], [tk, C.lockRowValues(chunks[i])]);
        entry.pending = { index: i, hash: null };
        save();
        try {
          const receipt = await send(sheetChain, { to: c.address, data }, s, assertSheet, {
            onSubmitted(hash) {
              entry.pending.hash = hash;
              save();
            },
          });
          entry.done[i] = receipt.transactionHash;
          entry.pending = null;
          save();
        } catch (e) {
          if (!entry.pending?.hash && (Number(e.code) === 4001 || (!e.mayHaveSubmitted && /declined/.test(e.message)))) {
            entry.pending = null;
            save();
          }
          throw Error(progress() + ' ' + e.message);
        }
      }
      s(grants ? 'Grants created.' : 'All rows locked.');
    }),
  );
  return h(
    'details',
    { class: 'qtx-details' },
    h('summary', {}, grants ? 'Grant to many people from a sheet' : 'Lock for many people from a sheet'),
    h(
      'p',
      { class: 'qtb-note' },
      'One row per wallet: address, amount, cliff, schedule (linear, monthly, quarterly, weekly, once, or a time such as 45d), ' +
      'length for linear, number of unlocks for steps' +
        (grants ? '.' : ', and sell notice.') +
        ' Up to 50 rows go in each transaction.',
    ),
    field('Token', token),
    h('div', { class: 'qtx-row' }, field('Paste the sheet', area), field('Or upload a CSV', file)),
    sample,
    table,
    btn,
    st,
  );
}

// ---------------------------------------------------------------- LP positions

async function lpForm(c, me) {
  const st = status();
  const [v3, v4] = words(await call(c, 'positionManagers')).map(toAddress);
  const zero = '0x0000000000000000000000000000000000000000';
  if (v3 === zero && v4 === zero) return h('section', { class: 'qlk-card' }, h('h2', {}, 'Lock an LP position'), h('p', { class: 'qtb-note' }, 'Uniswap positions are not on ' + CHAIN_NAME[chainId] + ' yet, so LP locks are off here. Token locks work.'));
  const ver = select('Uniswap version', [[v4, 'Uniswap v4'], [v3, 'Uniswap v3']], v4);
  const id = input({ inputMode: 'numeric', placeholder: 'Position ID', ariaLabel: 'Position ID' });
  const who = input({ placeholder: me || '0x…', ariaLabel: 'Beneficiary' });
  const how = select('How long', [['0', 'For good (recommended)'], [String(365 * C.DAY), '1 year'], [String(730 * C.DAY), '2 years'], [String(1825 * C.DAY), '5 years']], '0');
  const btn = h('button', { type: 'button', class: 'workspace-button', disabled: !me }, me ? 'Lock position' : 'Connect a wallet first');
  btn.addEventListener('click', () => act(btn, st, async s => {
    const tid = BigInt(id.value.trim() || '0'); const mgr = ver.value;
    const owner = toAddress(BigInt(await ethCall(chainId, mgr, calldata('0x6352211e', ['uint256'], [tid]))));
    if (owner !== me) throw new TypeError('That position is not in your wallet');
    const ben = (who.value.trim() || me).toLowerCase(); if (!isAddr(ben)) throw new TypeError('Enter a valid beneficiary address');
    const approved = toAddress(BigInt(await ethCall(chainId, mgr, calldata('0x081812fc', ['uint256'], [tid]))));
    if (approved !== c.address) { s('Approve the position in your wallet…'); await send(chainId, { to: mgr, data: calldata('0x095ea7b3', ['address', 'uint256'], [c.address, tid]) }, s); }
    const unlockAt = how.value === '0' ? 0n : BigInt((await chainNow()) + Number(how.value));
    await send(chainId, { to: c.address, data: calldata(c.selectors.lockLp, ['address', 'uint256', 'address', 'uint64', 'uint32'], [mgr, tid, ben, unlockAt, 7n * 86400n]) }, s);
    s('Position locked. Trading fees stay yours to collect; the liquidity cannot be removed.');
  }));
  return h('section', { class: 'qlk-card' }, h('h2', {}, 'Lock an LP position'),
    h('p', { class: 'qtb-note' }, 'Locks a Uniswap position NFT. You keep collecting its trading fees; nobody, including you, can remove its liquidity while it is locked. Timed positions created with this form use a 7-day withdrawal notice.'),
    h('div', { class: 'qtx-row' }, field('Version', ver), field('Position ID', id), field('Fees and control go to', who, 'Defaults to you'), field('Lock', how)), btn, st);
}

// ---------------------------------------------------------------- your locks

async function mine(c, me) {
  const st=status();
  const read=async cursor=>{const r=await fetch('/api/qlocks/'+chainId+'/account/'+me+'?cursor='+cursor,{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Your locks are refreshing. Retry shortly.');return r.json();};
  const page=await read(0),now=page.observedAt;if(page.state!=='ready'){const retry=h('button',{type:'button',class:'qtx-mini'},'Retry');retry.addEventListener('click',refreshLocks);return h('section',{class:'qlk-card'},h('h2',{},'Your locks'),h('p',{role:'status'},'Lock index is refreshing.'),retry);}
  const locks=page.rows.map(indexedLockRow).filter(l=>l.beneficiary===me&&l.total>l.claimed),lps=(page.lpRows||[]).map(p=>({...p,id:BigInt(p.id),tokenId:BigInt(p.tokenId)})).filter(p=>p.beneficiary===me);
  if (!locks.length && !lps.length && page.nextCursor===null && page.nextLpCursor===null) return null;
  const tx = (btn, data, target=c.address) => btn.addEventListener('click', () => act(btn, st, s => send(chainId, { to: target, data: data() }, s)));
  const rowFor = async l => {
    const t = await erc20(chainId, l.token), fmt = n => formatUnits(n, t.decimals, 2) + ' ' + (t.symbol || '');
    const v = BigInt(l.vested);
    const amt = input({ inputMode: 'decimal', placeholder: 'amount', class: 'qtx-mini-input', ariaLabel: 'Amount to announce' });
    const ann = h('button', { type: 'button', class: 'qtx-mini' }, 'Announce sale'); tx(ann, () => calldata(c.selectors.announce, ['uint256', 'uint256'], [l.id, parseUnits(amt.value, t.decimals)]),l.locker);
    const acts = [amt, ann];
    if (l.announced && now >= l.readyAt && now <= l.readyAt + C.WINDOW) { const wd = h('button', { type: 'button', class: 'qtx-mini' }, 'Withdraw'); tx(wd, () => calldata(c.selectors.withdraw, ['uint256'], [l.id]),l.locker); acts.push(wd); }
    const ext = h('button', { type: 'button', class: 'qtx-mini' }, 'Extend 30 days'); tx(ext, () => calldata(c.selectors.extend, ['uint256', 'uint32'], [l.id, BigInt(l.cliff + 30 * C.DAY)]),l.locker); acts.push(ext);
    return h('li', {}, h('div', {}, h('b', {}, fmt(BigInt(l.locked))+' Locked · '+fmt(BigInt(l.released))+' Released'), h('span', {}, ' · lock #' + l.id)),
      h('span', { class: 'qtx-meta' }, C.describeSchedule(l) + ' · ' + fmt(v - l.claimed) + ' released' + (l.announced && now <= l.readyAt + C.WINDOW ? ' · ' + fmt(l.announced) + ' announced, ready ' + when(l.readyAt) : '')),
      h('div', { class: 'qtx-actions' }, ...acts));
  };
  const rows=await Promise.all(locks.map(rowFor));
  const lpRowFor = p => {
    const fees = h('button', { type: 'button', class: 'qtx-mini' }, 'Collect fees'); tx(fees, () => calldata(c.selectors.collectLpFees, ['uint256', 'address'], [p.id, me]));
    const acts = [fees];
    if (p.unlockAt) {
      const ann = h('button', { type: 'button', class: 'qtx-mini' }, 'Announce withdrawal'); tx(ann, () => calldata(c.selectors.announceLp, ['uint256'], [p.id])); acts.push(ann);
      if (p.readyAt && now >= p.readyAt && now >= p.unlockAt && now <= p.readyAt + C.WINDOW) { const wd = h('button', { type: 'button', class: 'qtx-mini' }, 'Withdraw position'); tx(wd, () => calldata(c.selectors.withdrawLp, ['uint256'], [p.id])); acts.push(wd); }
      const perm = h('button', { type: 'button', class: 'qtx-mini' }, 'Lock for good'); tx(perm, () => calldata(c.selectors.extendLp, ['uint256', 'uint64'], [p.id, 0n])); acts.push(perm);
    }
    return h('li', {}, h('div', {}, h('b', {}, (p.kind === C.KIND.LP_V4 ? 'v4' : 'v3') + ' position #' + p.tokenId), h('span', {}, ' · LP lock #' + p.id)),
      h('span', { class: 'qtx-meta' }, p.unlockAt ? 'locked until ' + when(p.unlockAt) : 'locked for good'), h('div', { class: 'qtx-actions' }, ...acts));
  };
  const lpRows=lps.map(lpRowFor),list=h('ul',{class:'qtx-locks'},...rows,...lpRows);let cursor=page.nextCursor,lpCursor=page.nextLpCursor;
  const more=h('button',{type:'button',class:'qtx-mini',hidden:cursor===null&&lpCursor===null},'Load more of your locks');
  more.addEventListener('click',async()=>{more.disabled=true;try{const p=await read(cursor??lpCursor);if(cursor!==null)list.append(...await Promise.all(p.rows.map(indexedLockRow).filter(l=>l.beneficiary===me&&l.total>l.claimed).map(rowFor)));if(lpCursor!==null)list.append(...(p.lpRows||[]).filter(l=>l.beneficiary===me).map(l=>lpRowFor({...l,id:BigInt(l.id),tokenId:BigInt(l.tokenId)})));cursor=p.nextCursor;lpCursor=p.nextLpCursor;more.hidden=cursor===null&&lpCursor===null;}catch(e){st.textContent=e.message;}finally{more.disabled=false;}});
  return h('section', { class: 'qlk-card' }, h('h2', {}, 'Your locks'), list, more, st);
}

// ---------------------------------------------------------------- staff grants (revocable, never "locked")

async function grantsSection(g, me) {
  const st = status();
  const liveG = await live(g);
  const head = [h('h2', {}, 'Staff grants'), h('p', { class: 'qtb-note' }, 'Revocable vesting for staff and contributors. The grantor can take back what has not vested, so grants are not locks: they are never counted or shown as locked tokens.')];
  if (!liveG) return h('section', { class: 'qlk-card qlk-grants' }, ...head, h('p', { class: 'qtb-note' }, 'Grants are not set up on ' + CHAIN_NAME[chainId] + ' yet.'));
  const parts = [...head, sheetForm(g, me, 'grants')];
  if (me) {
    const forMe = uintArray(await ethCall(chainId, g.address, calldata(g.selectors.grantsFor, ['address'], [me])));
    const byMe = uintArray(await ethCall(chainId, g.address, calldata(g.selectors.grantsBy, ['address'], [me])));
    const load = async ids => Promise.all([...new Set(ids.map(String))].map(BigInt).map(async id => decodeGrant(id, await ethCall(chainId, g.address, calldata(g.selectors.get, ['uint256'], [id])))));
    const items = [...(await load(forMe)).filter(x => x.recipient === me).map(x => ({ ...x, role: 'recipient' })), ...(await load(byMe)).filter(x => x.grantor === me && !x.revoked).map(x => ({ ...x, role: 'grantor' }))];
    const rows = await Promise.all(items.map(async x => {
      const t = await erc20(chainId, x.token), fmt = n => formatUnits(n, t.decimals, 2) + ' ' + (t.symbol || '');
      const v = BigInt(await ethCall(chainId, g.address, calldata(g.selectors.vested, ['uint256'], [x.id])));
      const b = h('button', { type: 'button', class: 'qtx-mini' }, x.role === 'recipient' ? 'Claim ' + fmt(v - x.claimed) : 'Revoke');
      b.disabled = x.role === 'recipient' && v === x.claimed;
      b.addEventListener('click', () => act(b, st, s => send(chainId, { to: g.address, data: calldata(g.selectors[x.role === 'recipient' ? 'claim' : 'revoke'], ['uint256'], [x.id]) }, s)));
      return h('li', {}, h('div', {}, h('b', {}, fmt(x.total)), h('span', {}, x.role === 'recipient' ? ' granted to you by ' + short(x.grantor) : ' granted by you to ' + short(x.recipient))),
        h('span', { class: 'qtx-meta' }, (x.revoked ? 'revoked, ' : '') + C.describeSchedule(x) + ' · ' + fmt(v) + ' vested'), h('div', { class: 'qtx-actions' }, b));
    }));
    if (rows.length) parts.push(h('ul', { class: 'qtx-locks' }, ...rows));
  }
  return h('section', { class: 'qlk-card qlk-grants' }, ...parts, st);
}

// ---------------------------------------------------------------- page

let seq = 0, solPage = null;
async function render() {
  const mineSeq = ++seq, me = connectedAddress();
  const picker = chainPicker();
  const lookup = input({ placeholder: 'Token address', value: tokenParam, ariaLabel: 'Look up a token' });
  const go = h('button', { type: 'button', class: 'qtx-mini' }, 'Look up');
  go.addEventListener('click', () => {
    tokenParam = tidy(lookup.value);
    history.replaceState(null, '', '?chain=' + chainId + (tokenParam ? '&token=' + tokenParam : ''));
    refreshLocks();
  });
  const top = h('div', { class: 'qlk-top' }, field('Network', picker), field('Token', lookup), go);
  const pending = h('section', {class: 'qlk-card'}, h('p', {}, 'Refreshing'));
  root.replaceChildren(top, pending);
  if (onSolana()) {
    solPage ||= import('./qx-sol-locks-mount.locks2-ff4243df3c.mjs').then(m => m.solLocksPage({
      h, refresh: () => { if (onSolana()) refreshLocks(); }, program: SOL_LOCKS_PROGRAM,
    }));
    const page = await solPage.catch(e => { solPage = null; throw e; }), slot = h('div', {});
    if (mineSeq !== seq) return;
    root.replaceChildren(top, slot);
    return page(slot, tokenParam);
  }
  const [c, g] = await lockRead(() => Promise.all([L(), G()]));
  const v1addr = await lockRead(() => extraAddress('locks', chainId)).catch(() => null);
  const [v2on, v1on] = await lockRead(() => Promise.all([live(c), v1addr ? codeAt(chainId, v1addr).then(x => x !== '0x') : false]));
  const lc = v2on ? c : null, l1 = v1on ? v1addr : null;
  if (!lc && !l1) {
    if (mineSeq !== seq) return;
    root.replaceChildren(top, h('section', { class: 'qlk-card' }, h('h2', {}, 'QLocks is not on ' + CHAIN_NAME[chainId] + ' yet'), h('p', { class: 'qtb-note' }, 'Pick another network, or check back soon.')));
    return;
  }
  if (mineSeq !== seq) return;
  const parts = [top, flash ? h('p', {class: 'qlk-flash', role: 'status'}, flash) : null];
  const tasks = [];
  const section = (label, read) => {
    const slot = h('div', {'data-lock-section': label}, h('section', {class: 'qlk-card'}, h('h2', {}, label), h('p', {}, 'Refreshing')));
    parts.push(slot);
    tasks.push(() => fillLockSection({read, current: () => mineSeq === seq,
      show: value => slot.replaceChildren(...(value ? [value] : [])),
      failed: () => {
        const retry = h('button', {type: 'button', class: 'qtx-mini'}, 'Retry'); retry.addEventListener('click', refreshLocks);
        slot.replaceChildren(h('section', {class: 'qlk-card'}, h('h2', {}, label), h('p', {}, 'Locks are refreshing. Try again.'), retry));
      }}));
  };
  if (isAddr(tokenParam)) section('Token locks', () => tokenSection(lc, l1, tokenParam));
  else section('Recent locks', () => recentTokens(lc, l1));
  if (lc) {
    if (me) section('Your locks', () => mine(c, me));
    else { const b = h('button', {type: 'button', class: 'workspace-button'}, 'Connect your wallet'); b.addEventListener('click', () => openWallet()); parts.push(h('section', {class: 'qlk-card qlk-connect'}, h('p', {class: 'qtb-note'}, 'Connect your wallet to lock tokens or manage your locks.'), b)); }
    parts.push(h('div', {class: 'qlk-card qlk-forms'}, lockForm(c, me), sheetForm(c, me, 'locks')));
    section('LP locks', () => lpForm(c, me));
    section('Staff grants', () => grantsSection(g, me));
  } else parts.push(h('section', {class: 'qlk-card'}, h('h2', {}, 'New locks'), h('p', {class: 'qtb-note'}, 'Step schedules, batch locks from a sheet and LP locks come to ' + CHAIN_NAME[chainId] + ' with the next QLocks contract. Until then, lock team tokens from your token\'s Trade page.')));
  root.replaceChildren(...parts.filter(Boolean));
  await Promise.all(tasks.map(run => run()));
}

function refreshLocks() {
  const revision = seq + 1;
  return render().catch(() => {
    if (revision !== seq) return;
    const retry = h('button', {type: 'button', class: 'qtx-mini'}, 'Retry'); retry.addEventListener('click', refreshLocks);
    root.replaceChildren(chainPicker(), h('section', {class: 'qlk-card'}, h('p', {}, 'Locks are refreshing. Try again.'), retry));
  });
}
refreshLocks();
onWalletChange(refreshLocks);
