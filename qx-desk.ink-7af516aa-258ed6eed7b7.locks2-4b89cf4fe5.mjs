import {
  DAY,
  address,
  encode,
  decode,
  units,
  decimal,
  formatTokenAmount as fmt,
  humanPrice,
  priceOf,
  preview,
  claimable,
  discount,
  schedule,
  validate,
  openBlock,
  demoAvailable,
  fillArgs,
} from './qx-desk-core.mjs';

const config = {
  DESK: null,
  STAKING: null,
  FEES: null,
  XING: null,
  USDG: '0x5fc5360d0400a0fd4f2af552add042d716f1d168',
};
const chain = 4663;
const demo = new URLSearchParams(location.search).get('demo') === '1';
const now = () => Math.floor(Date.now() / 1000);
const date = (t) =>
  new Date(t * 1000).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
const clock = (t) =>
  new Date(t * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
const pct = (a, b) => (b ? decimal((a * 10000n) / b, 2) + '%' : '0%');
const selector = (s) => document.querySelector(s);
const workspace = selector('#workspace');
const view = selector('#view');
const sheet = selector('#sheet');
const notice = selector('#notice');
const rules = selector('#rules');
const nav = workspace.querySelector('nav');
const tabs = ['Blocks', 'Sell a block', 'My desk', 'Stake XING'];
let api,
  wallet,
  user,
  blocks = [],
  locks = [],
  stake,
  cap,
  capEnd,
  tab = 0,
  revision = 0,
  busy = false;
const tokens = new Map();
const approvals = new Map();
const events = [];
function el(tag, text = '', cls = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
}
const line = (text) => el('p', text);
const title = (text) => el('h2', text);
function button(text, fn, cls = '') {
  const b = el('button', text, cls);
  b.type = 'button';
  b.onclick = fn;
  return b;
}
function field(parent, label, type = 'text') {
  const wrap = el('label', label);
  const input = el('input');
  input.type = type;
  if (type === 'text') input.inputMode = 'decimal';
  wrap.append(input);
  parent.append(wrap);
  return input;
}
function group(...nodes) {
  const row = el('div', '', 'group');
  row.append(...nodes);
  return row;
}
function report(error) {
  const target = sheet.open ? sheet.querySelector('[role=status]') : notice;
  target.textContent = error.message || String(error);
}
async function marketPriceUsd(token) {
  try {
    const r = await fetch('/api/qhooks/price?chain=4663&token=' + token, {
      signal: AbortSignal.timeout(4500),
    });
    if (!r.ok) return null;
    const body = await r.json();
    const n = Number(body.priceUsd ?? body.usd ?? body.price ?? body);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}
async function metadata(token) {
  if (tokens.has(token)) return tokens.get(token);
  if (demo) throw Error('Choose a demo token.');
  const [{ symbol, decimals }, market] = await Promise.all([api.erc20(chain, token), marketPriceUsd(token)]);
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) throw Error('Invalid token decimals.');
  const info = { symbol: symbol || token.slice(0, 8), decimals, market };
  tokens.set(token, info);
  return info;
}
async function read(to, name, ...args) {
  const result = api.words(await api.ethCall(chain, to, encode(name, ...args)));
  if (result.length !== (name === 'quote' ? 2 : 1)) throw Error('Incomplete ' + name + ' response.');
  return result;
}
const single = async (...args) => (await read(...args))[0];
async function discover(name, count, owner) {
  if (!count) return [];
  // Public mapping getters return zero for an unset final index.
  const isLock = name === 'getLock';
  const getter = isLock ? 'locks' : 'listings';
  const last = api.words(await api.ethCall(chain, config.DESK, encode(getter, count)));
  if (!last.length) throw Error('Missing index data.');
  const top = last[0] ? count : count - 1n;
  const limit = isLock ? count : count > 50n ? 50n : count;
  const rows = [];
  for (let offset = 0n; offset < limit; offset += 50n) {
    const batch = Array.from({ length: Number(limit - offset > 50n ? 50n : limit - offset) }, (_, i) => {
      const id = top - offset - BigInt(i);
      return {
        jsonrpc: '2.0',
        method: 'eth_call',
        id: i,
        params: [{ to: config.DESK, data: encode(name, id) }, 'latest'],
      };
    });
    const response = await fetch(api.RPC[chain], {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(batch),
    });
    if (!response.ok) throw Error('Cannot read desk records.');
    const results = new Map((await response.json()).map((x) => [x.id, x.result]));
    for (const { id } of batch) {
      if (!results.get(id)) throw Error('Incomplete desk batch.');
      const row = decode(name, top - offset - BigInt(id), api.words(results.get(id)));
      if (!isLock || row.owner === owner) rows.push(row);
    }
  }
  return rows;
}
async function load() {
  const rev = ++revision;
  nav.inert = true;
  stake = null;
  user = api.connectedAddress();
  const owner = user;
  approvals.clear();
  sheet.close();
  view.replaceChildren(line('Reading Crossing Desk…'));
  tokens.clear();
  const { DESK, STAKING, XING } = config;
  try {
    const [count, n, max, end, total, staked, pending, readyAt, x] = await Promise.all([
      single(DESK, 'listingCount'),
      owner ? single(DESK, 'lockCount') : 0n,
      single(DESK, 'CAP_USDG'),
      single(DESK, 'CAP_END'),
      single(STAKING, 'totalStaked'),
      ...['staked', 'pending', 'readyAt'].map((k) => (owner ? single(STAKING, k, owner) : 0n)),
      metadata(XING),
    ]);
    const [list, mine] = await Promise.all([discover('getListing', count), discover('getLock', n, owner)]);
    const queue = [...new Set([...list, ...mine].map((b) => b.token))];
    async function resolveTokens() {
      while (queue.length && rev === revision) {
        const token = queue.shift();
        try {
          await metadata(token);
        } catch {
          /* A missing token must not hide the rest of the board. */
        }
      }
    }
    await Promise.all(Array.from({ length: 4 }, resolveTokens));
    if (rev !== revision) return;
    blocks = list;
    locks = mine;
    cap = max;
    capEnd = Number(end);
    stake = { total, staked, pending, readyAt: Number(readyAt), decimals: x.decimals };
    render();
  } catch (e) {
    if (rev !== revision) return;
    view.replaceChildren(line(e.message), button('Retry', load));
  } finally {
    if (rev === revision && stake) nav.inert = false;
  }
}
async function fixture() {
  const f = await (await fetch('./desk-fixture.json')).json();
  const t = now();
  user = f.owner;
  const keys = f.tokens.map(([symbol, decimals, market], i) => {
    const token = '0x' + String(i + 2).repeat(40);
    tokens.set(token, { symbol, decimals, market });
    return token;
  });
  blocks = f.blocks.map((b, i) => {
    const d = f.tokens[b.token][1];
    return {
      id: BigInt(6 - i),
      seller: b.mine ? user : null,
      token: keys[b.token],
      amount: units(b.amount, d),
      filled: units(b.filled, d),
      price: priceOf(b.price, d),
      duration: b.days * DAY,
      created: t - b.age,
      expiry: t + b.ends,
      closed: !!b.closed,
      right: units(b.right || '0', d),
    };
  });
  locks = f.locks.map(([i, a, c, age, days], j) => ({
    id: BigInt(j + 1),
    owner: user,
    token: keys[i],
    amount: units(a, f.tokens[i][1]),
    claimed: units(c, f.tokens[i][1]),
    start: t - age * DAY,
    duration: days * DAY,
  }));
  const s = f.stake;
  stake = {
    decimals: 18,
    staked: units(s.staked, 18),
    pending: units(s.pending, 18),
    total: units(s.total, 18),
    readyAt: t + s.readyDays * DAY,
  };
  cap = units('100000', 6);
  capEnd = t + 30 * DAY;
  render();
}
function connect() {
  sheet.close();
  wallet.openWallet();
}
const wait = () => new Promise((resolve) => setTimeout(resolve, 600));
async function perform(work) {
  if (busy) return;
  busy = true;
  const parent = sheet.open ? sheet : workspace;
  const controls = [...parent.querySelectorAll('input,button')].filter((x) => !x.disabled);
  controls.forEach((x) => (x.disabled = true));
  const owner = user;
  const guard = () => {
    if (!owner || (!demo && api.connectedAddress() !== owner)) throw Error('Wallet changed. Review again.');
  };
  try {
    guard();
    report('Checking…');
    await work(guard);
  } catch (e) {
    report(e);
  } finally {
    busy = false;
    controls.forEach((x) => (x.disabled = false));
  }
}
async function transact(name, args, apply, guard, to = config.DESK) {
  guard();
  report(demo ? 'Simulating…' : 'Confirm in your wallet…');
  if (demo) {
    await wait();
    apply();
  } else await api.send(chain, { to, data: encode(name, ...args) }, report, guard);
  sheet.close();
  approvals.clear();
  const message =
    { requestUnstake: 'Unstake request', claimTo: 'Claim to wallet' }[name] ||
    name[0].toUpperCase() + name.slice(1);
  notice.textContent = message + ' confirmed' + (demo ? ' · Demo' : '');
  events.unshift({ owner: user, text: date(now()) + ' · ' + message });
  if (name === 'list') tab = 2;
  if (demo) render();
  else await load();
}
// Keep the approved amount visible until the user explicitly submits.
function spending(parent, label, symbol, getOrder, submit, spender = config.DESK) {
  const action = button(
    label,
    () =>
      perform(async (guard) => {
        const order = await getOrder();
        guard();
        if (!order || order.spend <= 0n) throw Error('Enter a positive amount.');
        if (!approved(order)) {
          if (demo) await wait();
          else await api.ensureAllowance(chain, order.token, spender, order.spend, report, guard);
        }
        guard();
        if (!approved(order)) {
          approvals.set(key(order), order.spend);
          report('Allowance ready. Review and ' + label.toLowerCase() + '.');
          update(order);
          return;
        }
        await submit(order, guard);
        approvals.delete(key(order));
      }),
    'primary',
  );
  const key = (o) => [user, o.token, spender, label].join('/');
  const approved = (o) => (approvals.get(key(o)) || 0n) >= o.spend;
  let version = 0;
  async function update(o) {
    const current = ++version;
    const owner = user;
    if (!demo && o && !approved(o)) {
      action.disabled = true;
      action.textContent = 'Checking allowance…';
      try {
        const data = api.calldata('0xdd62ed3e', ['address', 'address'], [user, spender]);
        const value = BigInt(await api.ethCall(chain, o.token, data));
        if (owner !== user || current !== version || !parent.isConnected || (parent === sheet && !sheet.open))
          return;
        approvals.set(key(o), value);
      } catch {
        if (current !== version) return;
      }
    }
    action.disabled = !o || o.spend <= 0n;
    action.textContent = o && approved(o) ? label : 'Approve ' + (o?.symbol || symbol);
  }
  update(null);
  parent.append(action);
  return update;
}
function board() {
  const active = blocks.filter((b) => openBlock(b, now()));
  const heading = group(title(active.length + ' open blocks'), button('Refresh', demo ? render : load));
  view.append(heading);
  for (const b of active) {
    const info = tokens.get(b.token);
    if (!info) {
      view.append(line('Token unavailable · ' + b.token));
      continue;
    }
    const { symbol, decimals: d, market } = info;
    const price = humanPrice(b.price, d);
    const seconds = b.expiry - now();
    const left =
      seconds < 3600
        ? Math.ceil(seconds / 60) + 'm'
        : seconds < DAY
          ? Math.ceil(seconds / 3600) + 'h'
          : Math.ceil(seconds / DAY) + 'd';
    const row = button('', () => fillSheet(b), 'block');
    const col = (a, c) => {
      const v = el('span');
      v.append(el('strong', a), el('small', c));
      return v;
    };
    row.append(
      col(symbol, fmt(b.amount - b.filled, d) + ' / ' + fmt(b.amount, d)),
      col('$' + price, discount(price, market)),
      col(b.duration / DAY + 'd lock', left + ' left'),
    );
    const mins = Math.ceil((b.created + 3600 - now()) / 60);
    if (mins > 0) row.append(el('span', 'Stakers only · ' + mins + ' min', 'chip'));
    view.append(row);
  }
  if (!active.length) view.append(line('No open blocks. Check back later or sell a block.'));
  const expired = blocks.filter((b) => !b.closed && b.amount > b.filled && b.expiry <= now());
  if (expired.length) view.append(title('Expired'));
  for (const b of expired)
    view.append(
      group(
        line('#' + b.id + ' · ' + (tokens.get(b.token)?.symbol || b.token)),
        closeButton(b, 'Return to seller'),
      ),
    );
}
let sheetId = 0;
async function fillSheet(b) {
  const seq = ++sheetId;
  const { symbol, decimals: d } = tokens.get(b.token);
  const tokenAddress = line(b.token.slice(0, 6) + '…' + b.token.slice(-4));
  tokenAddress.title = b.token;
  const status = line('');
  status.setAttribute('role', 'status');
  sheet.replaceChildren(
    group(
      title('Fill ' + symbol),
      button('Dismiss', () => sheet.close()),
    ),
    tokenAddress,
    line('$' + humanPrice(b.price, d) + ' per token · ' + schedule(b.duration)),
    status,
  );
  if (!sheet.open) sheet.showModal();
  if (!user) {
    sheet.append(button('Connect wallet', connect, 'primary'));
    return;
  }
  const available = async () =>
    demo ? demoAvailable(b, now()) : single(config.DESK, 'available', b.id, user);
  try {
    const max = await available();
    if (!sheet.open || seq !== sheetId) return;
    if (!max) {
      const until = b.created + 3600;
      sheet.append(
        line(
          now() < until
            ? 'First call for XING stakers until ' +
                clock(until) +
                '. Stake before the next block to get a share.'
            : 'No tokens available.',
        ),
      );
      return;
    }
    const amount = field(sheet, 'Amount · ' + fmt(max, d) + ' ' + symbol + ' available');
    sheet.append(
      group(
        ...[25, 50, 100].map((p) =>
          button(p === 100 ? 'Max' : p + '%', () => {
            amount.value = decimal((max * BigInt(p)) / 100n, d);
            change();
          }),
        ),
      ),
    );
    const cost = line('');
    sheet.append(cost, line('You pay exactly the quoted cost. The seller pays the 1% fee, rounded up.'));
    sheet.append(status);
    let order,
      version = 0;
    const quote = async (a) => {
      if (demo) return preview(a, b.price);
      const [cost, fee] = await read(config.DESK, 'quote', b.id, a);
      return { cost, fee };
    };
    const update = spending(
      sheet,
      'Fill',
      'USDG',
      () => order,
      async (o, guard) => {
        if (!openBlock(b, now()) || o.amount > (await available()))
          throw Error('Availability changed. Reopen this block.');
        const fresh = await quote(o.amount);
        await transact(
          'fill',
          fillArgs(b.id, o, fresh),
          () => {
            b.filled += o.amount;
            if (now() < b.created + 3600) b.right -= o.amount;
            locks.unshift({
              id: BigInt(locks.length + 1),
              owner: user,
              token: b.token,
              amount: o.amount,
              claimed: 0n,
              start: now(),
              duration: b.duration,
            });
          },
          guard,
        );
      },
    );
    async function change() {
      const current = ++version;
      order = null;
      update(null);
      status.textContent = '';
      cost.textContent = '';
      if (!amount.value) return;
      try {
        const a = units(amount.value, d);
        if (!a || a > max) throw Error('Enter up to ' + fmt(max, d) + ' ' + symbol + '.');
        cost.textContent = 'Checking quote…';
        const q = await quote(a);
        if (current !== version) return;
        cost.textContent = 'Cost · ' + fmt(q.cost) + ' USDG';
        order = { token: config.USDG, amount: a, spend: q.cost };
        update(order);
      } catch (e) {
        if (current === version) cost.textContent = e.message;
      }
    }
    amount.oninput = change;
  } catch (e) {
    status.textContent = e.message;
  }
}
function sell() {
  const form = el('section');
  view.append(form);
  const token = field(form, 'Token address');
  token.inputMode = 'text';
  const meta = line('');
  if (demo)
    form.append(
      group(
        ...Array.from(tokens, ([key, t]) =>
          button(t.symbol, () => {
            token.value = key;
            resolve();
          }),
        ),
      ),
    );
  form.append(meta);
  const amount = field(form, 'Amount');
  const price = field(form, 'Price per token · USD');
  const market = line('');
  form.append(market);
  const slider = field(form, 'Release lock', 'range');
  Object.assign(slider, { min: 1, max: 180, value: 30 });
  const duration = el('strong');
  form.append(
    duration,
    group(
      ...[7, 30, 90, 180].map((n) =>
        button(n + 'd', () => {
          slider.value = n;
          change();
        }),
      ),
    ),
  );
  const end = field(form, 'End date · local time', 'datetime-local');
  function preset(n) {
    const dt = new Date((now() + n * DAY) * 1000);
    end.value = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  preset(7);
  form.append(
    group(
      ...[1, 3, 7, 30].map((n) =>
        button(n + 'd', () => {
          preset(n);
          change();
        }),
      ),
    ),
  );
  if (cap && capEnd > now())
    form.append(line('Launch cap · ' + fmt(cap) + ' USDG per block until ' + date(capEnd)));
  form.append(
    line('You receive 99% of each fill at once. Unsold tokens come back to you whenever you close.'),
    line('The 1% fee rounds up on each fill.'),
  );
  const summary = line('');
  form.append(summary);
  let info;
  function order() {
    if (!info) throw Error('Resolve a token first.');
    const { symbol, decimals: d } = info;
    const spend = units(amount.value, d);
    const o = {
      symbol,
      token: token.value.trim().toLowerCase(),
      spend,
      amount: spend,
      price: priceOf(price.value, d),
      days: Number(slider.value),
      expiry: Date.parse(end.value) / 1000,
    };
    validate(o, now(), cap, capEnd);
    return o;
  }
  const update = spending(form, 'List', 'token', order, async (o, guard) => {
    validate(o, now(), cap, capEnd);
    await transact(
      'list',
      [o.token, o.amount, o.price, o.days * DAY, o.expiry],
      () => {
        blocks.unshift({
          ...o,
          id: blocks[0].id + 1n,
          created: now(),
          seller: user,
          duration: o.days * DAY,
          filled: 0n,
          right: 0n,
        });
      },
      guard,
    );
  });
  function change() {
    duration.textContent = slider.value + (slider.value === '1' ? ' day' : ' days');
    market.textContent = price.value ? discount(price.value, info?.market) : '';
    summary.textContent = '';
    try {
      const o = order();
      summary.textContent = 'Block value · ' + fmt(preview(o.amount, o.price).cost) + ' USDG';
      update(o);
    } catch (e) {
      update(null);
      if (info && amount.value && price.value) summary.textContent = e.message;
    }
  }
  async function resolve() {
    const key = token.value.trim().toLowerCase();
    info = null;
    change();
    meta.textContent = 'Enter a valid token address.';
    if (!address(key)) return;
    meta.textContent = 'Reading token…';
    try {
      const result = await metadata(key);
      if (key !== token.value.trim().toLowerCase()) return;
      info = result;
      meta.textContent =
        info.symbol +
        ' · ' +
        info.decimals +
        ' decimals · Market ' +
        (info.market ? '$' + info.market : 'n/a');
      change();
    } catch (e) {
      if (key === token.value.trim().toLowerCase()) meta.textContent = e.message;
    }
  }
  token.oninput = resolve;
  for (const input of [amount, price, slider, end]) input.oninput = change;
  change();
}
function closeButton(b, text) {
  return button(
    text,
    user ? () => perform((guard) => transact('close', [b.id], () => (b.closed = true), guard)) : connect,
  );
}
function personal() {
  view.append(group(title('My locks'), button('Refresh', demo ? render : load)));
  if (!locks.length) view.append(line('No release locks yet.'));
  for (const l of locks) {
    const info = tokens.get(l.token);
    const section = el('article');
    view.append(section);
    const display = (n) => (info ? fmt(n, info.decimals) : fmt(n, 0) + ' base units');
    const amount = claimable(l, now());
    const balances = el('p', '', 'lock-balances');
    balances.append(
      el('span', display(l.claimed) + ' / ' + display(l.amount) + ' claimed'),
      el('span', display(amount) + ' claimable now'),
    );
    section.append(el('strong', info?.symbol || l.token), balances);
    const destination = el('div');
    destination.hidden = true;
    const input = field(destination, 'Recipient address');
    input.inputMode = 'text';
    function claim(other) {
      return () =>
        perform(async (guard) => {
          const to = input.value.trim();
          if (other && !address(to)) throw Error('Enter a nonzero wallet address.');
          if (!demo && !(await single(config.DESK, 'claimable', l.id))) throw Error('Nothing claimable yet.');
          await transact(
            other ? 'claimTo' : 'claim',
            other ? [l.id, to] : [l.id],
            () => (l.claimed += claimable(l, now())),
            guard,
          );
        });
    }
    destination.append(button('Claim to address', claim(true)));
    if (l.claimed < l.amount)
      section.append(
        group(
          button('Claim', claim(false), 'primary'),
          button('Send to another wallet', () => (destination.hidden = !destination.hidden)),
        ),
        destination,
      );
  }
  view.append(title('My blocks'));
  const mine = blocks.filter((b) => b.seller === user);
  if (!mine.length) view.append(line('No blocks in the latest 50.'));
  for (const b of mine) {
    const row = group(
      line(
        '#' +
          b.id +
          ' ' +
          (tokens.get(b.token)?.symbol || b.token) +
          ' · ' +
          pct(b.filled, b.amount) +
          ' filled',
      ),
    );
    row.append(
      b.closed
        ? line('Closed')
        : b.filled === b.amount
          ? line('Filled')
          : closeButton(b, b.expiry <= now() ? 'Return unsold' : 'Close'),
    );
    view.append(row);
  }
  view.append(title('History'));
  const recent = events.filter((e) => e.owner === user).map((e) => e.text);
  const history = [
    ...locks.map((l) => [l.start, 'Bought ' + (tokens.get(l.token)?.symbol || l.token)]),
    ...mine.map((b) => [b.created, 'Listed #' + b.id]),
  ];
  recent.push(...history.sort((a, b) => b[0] - a[0]).map(([t, s]) => date(t) + ' · ' + s));
  view.append(...(recent.length ? recent.slice(0, 6) : ['No activity yet.']).map(line));
}
function staking() {
  const { staked, total, pending, readyAt, decimals: d } = stake;
  const panel = el('section');
  view.append(panel);
  panel.append(
    title(fmt(staked, d) + ' XING staked'),
    line(pct(staked, total) + ' of all stake'),
    line(fmt(pending, d) + ' XING pending' + (pending ? ' · Ready ' + date(readyAt) : '')),
  );
  const withdraw = button('Withdraw', () =>
    perform((guard) =>
      transact(
        'withdraw',
        [],
        () => {
          stake.pending = 0n;
          stake.readyAt = 0;
        },
        guard,
        config.STAKING,
      ),
    ),
  );
  withdraw.disabled = !pending || readyAt > now();
  panel.append(group(withdraw, button('Refresh', demo ? render : load)));
  const input = field(panel, 'XING amount');
  const actions = group();
  panel.append(actions);
  function order() {
    const spend = units(input.value, d);
    if (!spend || spend >= 2n ** 256n) throw Error('Check XING amount.');
    return { token: config.XING, spend };
  }
  const update = spending(
    actions,
    'Stake',
    'XING',
    order,
    ({ spend }, guard) =>
      transact(
        'stake',
        [spend],
        () => {
          stake.staked += spend;
          stake.total += spend;
        },
        guard,
        config.STAKING,
      ),
    config.STAKING,
  );
  input.oninput = () => {
    try {
      update(order());
    } catch {
      update(null);
    }
  };
  actions.append(
    button('Request unstake', () =>
      perform((guard) => {
        const { spend } = order();
        if (spend > staked) throw Error('Amount exceeds your stake.');
        return transact(
          'requestUnstake',
          [spend],
          () => {
            stake.staked -= spend;
            stake.total -= spend;
            stake.pending += spend;
            stake.readyAt = now() + 14 * DAY;
          },
          guard,
          config.STAKING,
        );
      }),
    ),
  );
  panel.append(
    line(
      'Stake counts only for blocks listed after it. Leaving takes 14 days and your share drops the moment you ask.',
    ),
    line(
      'A new request restarts the 14 days for everything pending. Staking pays nothing; it gives first call on blocks.',
    ),
  );
}
function render() {
  Array.from(nav.children).forEach((b, i) => b.setAttribute('aria-pressed', i === tab));
  view.replaceChildren();
  if (tab && !user) view.append(button('Connect wallet', connect, 'primary'));
  else [board, sell, personal, staking][tab]();
}
async function init() {
  if (!demo && !Object.values(config).every(address)) return;
  workspace.hidden = false;
  rules.open = false;
  rules.querySelector('summary').textContent = 'How Crossing Desk works';
  if (demo) workspace.querySelector('header span').textContent += ' · Demo';
  else {
    wallet = await import('./qx-desk-wallet.ink-7af516aa-8213743e4b82.locks2-f22bfb9d13.mjs');
    api = await import('/qx-chain.locks2-da3676d6b7.mjs');
    api.onWalletChange(load);
  }
  tabs.forEach((name, i) =>
    nav.append(
      button(name, () => {
        tab = i;
        notice.textContent = '';
        render();
      }),
    ),
  );
  if (demo) {
    nav.inert = true;
    await fixture();
    nav.inert = false;
  } else await load();
}
sheet.oncancel = (e) => {
  if (busy) e.preventDefault();
};
init().catch(report);
