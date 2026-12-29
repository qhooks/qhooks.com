import { captureActionContext } from "/qx-chain.locks2-da3676d6b7.mjs";
import * as C from '/qx-qlocks-core.locks2-30b904604b.mjs';
import { readLockIndex, indexedLockRow } from '/qx-qlocks-index-read.locks-b29aea3050.locks2-c2430af424.mjs';
// Trade page: team tokens for the selected pool's token, from the chain's ownerless QLocks contract.
// Shows how much is locked, what has vested, and any public sell notice before it can execute.
// Holders can lock tokens (vesting, drip, notice); beneficiaries can announce, withdraw and extend.
// Also shows how much of the supply the creator's launch wallet still holds unlocked, next to the locked share.
import {
  calldata,
  ethCall,
  rpc,
  words,
  toAddress,
  uintArray,
  parseUnits,
  formatUnits,
  erc20,
  send,
  ensureAllowance,
  connectedAddress,
  onWalletChange,
  CHAIN_NAME,
  h,
} from "/qx-chain.locks2-da3676d6b7.mjs";
import { extraAddress, isLive, setUp } from "/qx-extras.safe9-81b58e82e6.session-ffefa8366047.walletpoll-BDA82916.walletloop-39cf50745e13.ink-7af516aa-812a3511b022.locks2-a5c6adf817.mjs";

// Selectors of the pinned QLocks ABI (full-launch/extras.json).
const SEL = {
  lock: '0x806c27c7',
  announce: '0xcf530b0d',
  withdraw: '0x2e1a7d4d',
  extend: '0x398226cb',
  get: '0x9507d39a',
  vested: '0x968fb8ba',
  locksOf: '0xc3f9ab58',
  summary: '0x9522a80a',
};
const WINDOW = 7 * 86400;
const card = document.getElementById('qtl');
let state = null,
  seq = 0;

const when = C.formatLockDate;
const share = (n, supply) => {
  if (!supply) return '0%';
  const p = Number((n * 1000000n) / supply) / 10000;
  return (p === 0 ? '0' : p < 1 ? p.toFixed(2) : p.toFixed(1).replace(/\.0$/, '')) + '%';
};
const days = (s) => {
  s = Number(s);
  return s === 0 ? 'none' : s % 86400 === 0 ? s / 86400 + ' d' : (s / 3600).toFixed(1).replace(/\.0$/, '') + ' h';
};

function decodeLock(id, hex) {
  const w = words(hex);
  return {
    id,
    token: toAddress(w[0]),
    start: w[1],
    cliff: w[2],
    beneficiary: toAddress(w[3]),
    duration: w[4],
    notice: w[5],
    total: w[6],
    claimed: w[7],
    announced: w[8],
    readyAt: w[9],
  };
}

async function act(btn, status, fn) {
  btn.disabled = true;
  status.textContent = '';
  let last = '';
  const snapshot = state,
    fields = [...card.querySelectorAll('input,select,textarea')],
    values = fields.map((f) => f.value);
  const review = captureActionContext(
    snapshot.chainId,
    connectedAddress(),
    () => {
      if (state !== snapshot || fields.some((f, i) => f.value !== values[i])) throw Error('Your lock details changed. Review again.');
    },
    fields,
  );
  const say = (t) => {
    last = t;
    status.textContent = t;
  };
  say.assert = review.assert;
  try {
    await review.check();
    await fn(say);
    await render();
    const fresh = card.querySelector('.qtx-status');
    if (fresh) fresh.textContent = /…$/.test(last) ? 'Done.' : last || 'Done.';
  } catch (e) {
    status.textContent = e.message || 'That did not go through';
    btn.disabled = false;
  } finally {
    review.close();
  }
}
const chainNow = async () => BigInt((await rpc(state.chainId, 'eth_getBlockByNumber', ['latest', false])).timestamp);

// What the creator's launch wallet holds right now: no lock, no notice, sellable at any time.
async function creatorLine(fmt) {
  const { chainId, token, supply, owner } = state;
  if (!owner) return { cell: null, note: null };
  const held = BigInt(await ethCall(chainId, token, calldata('0x70a08231', ['address'], [owner])));
  const who = owner.slice(0, 6) + '…' + owner.slice(-4);
  return {
    cell: h('div', {}, h('span', {}, 'Creator, unlocked'), h('b', {}, share(held, supply))),
    note: h(
      'p',
      { class: held ? 'qtx-alert' : 'qtb-note' },
      held
        ? 'The creator wallet ' + who + ' holds ' + fmt(held) + ' unlocked. It can be sold at any time, with no notice.'
        : 'The creator wallet ' + who + ' holds none of the supply unlocked.',
    ),
  };
}
const statGrid = (...cells) => {
  const g = h('div', { class: 'qtb-now' }, ...cells);
  if (cells.filter(Boolean).length > 2) g.style.gridTemplateColumns = 'repeat(auto-fit,minmax(120px,1fr))';
  return g;
};

async function render() {
  const { chainId, token, symbol, decimals, supply, address } = state,
    me = connectedAddress();
  const fmt = (n) => formatUnits(n, decimals, 2) + ' ' + symbol;
  const status = h('p', { class: 'qtx-status', role: 'status', ariaLive: 'polite' });
  const head = [
    h('h2', { id: 'qtl-heading' }, 'Team tokens'),
    h(
      'p',
      { class: 'qtb-note' },
      'Locked means unvested tokens with at least a 3-day withdrawal notice. Vested tokens still in custody are Released.',
    ),
  ];
  const creator = await creatorLine(fmt);
  if (!(await isLive(chainId, 'locks'))) {
    const btn = h('button', { type: 'button', class: 'workspace-button', disabled: !me }, 'Set up team locks on ' + CHAIN_NAME[chainId]);
    btn.addEventListener('click', () => act(btn, status, (s) => setUp(chainId, 'locks', s)));
    card.replaceChildren(
      ...[
        ...head,
        creator.cell ? statGrid(h('div', {}, h('span', {}, 'Locked'), h('b', {}, '0%')), creator.cell) : null,
        creator.note,
        h(
          'p',
          { class: 'qtb-note' },
          'No tokens are locked on ' + CHAIN_NAME[chainId] + ' yet. Setup is one transaction anyone can send, once per chain.',
        ),
        btn,
        status,
      ].filter(Boolean),
    );
    card.hidden = false;
    return;
  }
  const proof = await readLockIndex(chainId, token);
  if (proof.state !== 'ready') {
    const retry = h('button', { type: 'button', class: 'qtx-mini' }, 'Retry');
    retry.addEventListener('click', () => render().catch(() => {}));
    card.replaceChildren(...head, h('p', { class: 'qtb-note', role: 'status' }, 'Lock index is refreshing.'), retry);
    card.hidden = false;
    return;
  }
  const locked = BigInt(proof.summary.locked),
    released = BigInt(proof.summary.released),
    announced = BigInt(proof.summary.announced),
    nextReady = BigInt(proof.summary.nextReady),
    count = BigInt(proof.summary.count);
  const stats = statGrid(
    h('div', {}, h('span', {}, 'Locked'), h('b', {}, share(locked, supply))),
    h('div', {}, h('span', {}, 'Released'), h('b', {}, share(released, supply))),
    creator.cell,
    h('div', {}, h('span', {}, 'Withdrawal notices'), h('b', {}, announced ? fmt(announced) : 'none')),
  );
  const notes = [h('p', { class: 'qtb-note' }, fmt(locked) + ' locked · ' + fmt(released) + ' Released and not withdrawn.'), creator.note];
  if (proof.summary.unprotected !== '0')
    notes.push(
      h('p', { class: 'qtb-note' }, fmt(BigInt(proof.summary.unprotected)) + ' unvested with less than 3 days of notice; excluded from Locked.'),
    );
  if (announced) {
    if (!Array.isArray(proof.summary.notices)) notes.push(h('p', { class: 'qtx-alert' }, 'Withdrawal dates are updating.'));
    for (const n of proof.summary.notices || [])
      notes.push(
        h(
          'p',
          { class: 'qtx-alert' },
          fmt(BigInt(n.amount)) +
            ' announced for withdrawal, ' +
            (n.readyAt > proof.observedAt ? 'executable from ' + when(n.readyAt) : 'executable now') +
            '.',
        ),
      );
  }
  const decode = (l) => {
    const r = indexedLockRow(l);
    for (const k of ['start', 'cliff', 'span', 'duration', 'notice', 'readyAt']) r[k] = BigInt(r[k]);
    return r;
  };
  const locks = proof.rows.map(decode),
    now = BigInt(proof.observedAt);
  const lockRow = (l) => {
    const open = l.start + l.cliff,
      actions = [];
    if (me && l.beneficiary === me && l.total > l.claimed) {
      const amt = h('input', {
        type: 'text',
        inputMode: 'decimal',
        placeholder: 'amount',
        ariaLabel: 'Amount to announce',
        class: 'qtx-mini-input',
      });
      const ann = h('button', { type: 'button', class: 'qtx-mini' }, 'Announce sale');
      ann.addEventListener('click', () =>
        act(ann, status, (s) =>
          send(
            chainId,
            { to: l.locker, data: calldata(SEL.announce, ['uint256', 'uint256'], [l.id, parseUnits(amt.value, decimals)]) },
            s,
            s.assert,
          ),
        ),
      );
      actions.push(amt, ann);
      if (l.announced && now >= l.readyAt && now <= l.readyAt + BigInt(WINDOW)) {
        const wd = h('button', { type: 'button', class: 'qtx-mini' }, 'Withdraw');
        wd.addEventListener('click', () =>
          act(wd, status, (s) => send(chainId, { to: l.locker, data: calldata(SEL.withdraw, ['uint256'], [l.id]) }, s, s.assert)),
        );
        actions.push(wd);
      }
      const ext = h('button', { type: 'button', class: 'qtx-mini' }, 'Extend 30 d');
      ext.addEventListener('click', () =>
        act(ext, status, (s) =>
          send(chainId, { to: l.locker, data: calldata(SEL.extend, ['uint256', 'uint32'], [l.id, l.cliff + 2592000n]) }, s, s.assert),
        ),
      );
      actions.push(ext);
    }
    const schedule = C.describeSchedule(l, l.points) + ' · ' + C.describeDates(l, l.points, when) + ', notice ' + days(l.notice);
    const pending = l.announced && now <= l.readyAt + BigInt(WINDOW) ? ' · ' + fmt(l.announced) + ' announced, ready ' + when(l.readyAt) : '';
    return h(
      'li',
      {},
      h(
        'div',
        {},
        h('b', {}, fmt(BigInt(l.locked)) + ' Locked · ' + fmt(BigInt(l.released)) + ' Released'),
        h('span', {}, ' for ' + l.beneficiary.slice(0, 6) + '…' + l.beneficiary.slice(-4)),
      ),
      h(
        'span',
        { class: 'qtx-meta' },
        schedule + ' · ' + (l.backdated ? 'Start precedes creation · ' : '') + fmt(BigInt(l.held)) + ' held' + pending,
      ),
      actions.length ? h('div', { class: 'qtx-actions' }, ...actions) : null,
    );
  };
  const rows = locks.map(lockRow),
    list = h('ul', { class: 'qtx-locks' }, ...rows);
  let nextCursor = proof.nextCursor;
  const more = h('button', { type: 'button', class: 'qtx-mini', hidden: nextCursor === null }, 'Load more locks');
  more.addEventListener('click', async () => {
    more.disabled = true;
    try {
      const next = await readLockIndex(chainId, token, { cursor: nextCursor });
      list.append(...next.rows.map((l) => lockRow(decode(l))));
      nextCursor = next.nextCursor;
      more.hidden = nextCursor === null;
    } catch (e) {
      status.textContent = e.message;
    } finally {
      more.disabled = false;
    }
  });
  // Lock form for anyone holding the token.
  const bal = me ? (await erc20(chainId, token, me)).balance : 0n;
  const amount = h('input', { type: 'text', inputMode: 'decimal', placeholder: '0.0', autocomplete: 'off', ariaLabel: 'Amount to lock' });
  const who = h('input', { type: 'text', placeholder: me || '0x…', autocomplete: 'off', ariaLabel: 'Beneficiary address' });
  const sel = (label, opts, def) =>
    h('select', { ariaLabel: label }, ...opts.map(([v, t]) => h('option', { value: v, selected: v === def }, t)));
  const cliff = sel(
    'Cliff',
    [
      ['0', 'none'],
      ['2592000', '30 days'],
      ['7776000', '90 days'],
      ['15552000', '180 days'],
      ['31536000', '1 year'],
    ],
    '7776000',
  );
  const drip = sel(
    'Drip',
    [
      ['0', 'all at cliff'],
      ['7776000', '90 days'],
      ['15552000', '180 days'],
      ['31536000', '1 year'],
      ['63072000', '2 years'],
    ],
    '15552000',
  );
  const notice = sel(
    'Notice',
    [
      ['259200', '3 days'],
      ['604800', '7 days'],
      ['1209600', '14 days'],
    ],
    '259200',
  );
  const lockBtn = h('button', { type: 'button', class: 'workspace-button', disabled: !me || bal === 0n }, 'Lock tokens');
  lockBtn.addEventListener('click', () =>
    act(lockBtn, status, async (s) => {
      const amt = parseUnits(amount.value, decimals);
      if (amt === 0n || amt > bal) throw new TypeError('Enter an amount you hold');
      const ben = (who.value.trim() || me).toLowerCase();
      if (!/^0x[0-9a-f]{40}$/.test(ben)) throw new TypeError('Enter a valid beneficiary address');
      await ensureAllowance(chainId, token, address, amt, s, s.assert);
      s('Confirm the lock in your wallet…');
      await send(
        chainId,
        {
          to: address,
          data: calldata(
            SEL.lock,
            ['address', 'address', 'uint256', 'uint64', 'uint32', 'uint32', 'uint32'],
            [token, ben, amt, 0n, BigInt(cliff.value), BigInt(drip.value), BigInt(notice.value)],
          ),
        },
        s,
        s.assert,
      );
      s('Locked.');
    }),
  );
  const form = me
    ? h(
        'details',
        { class: 'qtx-details' },
        h('summary', {}, 'Lock ' + symbol),
        h(
          'p',
          { class: 'qtb-note' },
          'You hold ' +
            fmt(bal) +
            '. Locked tokens release after the cliff, drip over the period you choose, and this form applies at least a 3-day withdrawal notice.',
        ),
        h('div', { class: 'qtx-row' }, h('label', {}, h('span', {}, 'Amount'), amount), h('label', {}, h('span', {}, 'Beneficiary'), who)),
        h(
          'div',
          { class: 'qtx-row' },
          h('label', {}, h('span', {}, 'Cliff'), cliff),
          h('label', {}, h('span', {}, 'Then drip over'), drip),
          h('label', {}, h('span', {}, 'Sell notice'), notice),
        ),
        lockBtn,
      )
    : null;
  card.replaceChildren(...[...head, stats, ...notes, rows.length ? list : null, more, form, status].filter(Boolean));
  card.hidden = false;
}

async function show(pool) {
  const mine = ++seq;
  if (!card || !pool?.chainId) { if (card) card.hidden = true; return; }
  try {
    const c = pool.constructor, token = c.currency0 === c.quote ? c.currency1 : c.currency0;
    const [t, address] = await Promise.all([erc20(pool.chainId, token), extraAddress('locks', pool.chainId)]);
    const supply = BigInt(await ethCall(pool.chainId, token, '0x18160ddd'));
    if (mine !== seq) return;
    const owner = /^0x[0-9a-fA-F]{40}$/.test(c.owner || '') ? c.owner.toLowerCase() : null;
    state = { chainId: pool.chainId, token, symbol: t.symbol || 'token', decimals: t.decimals, supply, address, owner };
    await render();
  } catch { if (mine === seq) card.hidden = true; }
}

document.addEventListener('qhooks:pool', e => show(e.detail));
if (window.__qhooksPool) show(window.__qhooksPool);
onWalletChange(() => { if (state) render().catch(() => {}); });
