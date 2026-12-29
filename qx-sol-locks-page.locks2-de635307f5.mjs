// The Solana half of the QLocks page: a token's locks, your own locks, and a new lock. Every change is reviewed in plain words first,
// then signed by the visitor's wallet. The page around it passes in how to read, how to send and who is signed in.
import * as S from './qx-sol-locks-core.locks2-c577666adf.mjs';
import * as C from './qx-qlocks-core.locks2-30b904604b.mjs';
import {classifyLock} from './qlocks-honest-core.locks2-877563ee2d.mjs';
const DAY = 86400, LATE = 4000, NOTICES = [[3, '3 days'], [7, '7 days'], [14, '14 days'], [30, '30 days'], [90, '90 days']];
const short = a => a.slice(0, 4) + '…' + a.slice(-4), days = s => { const d = Math.round(s / DAY * 10) / 10; return d + (d === 1 ? ' day' : ' days'); };
/// Every digit, for anything a person signs or types.
const count = (raw, decimals) => {
  const n = BigInt(raw), base = 10n ** BigInt(decimals), frac = decimals ? (n % base).toString().padStart(decimals, '0').replace(/0+$/, '') : '';
  return (n / base).toLocaleString('en-US') + (frac ? '.' + frac : '');
};
/// Short for reading: whole tokens once there are a thousand of them, six decimals below that, and never a zero that is not one.
const brief = (raw, decimals) => {
  const n = BigInt(raw), base = 10n ** BigInt(decimals);
  if (n >= 1000n * base) return count(n / base, 0);
  const cut = decimals > 6 ? 10n ** BigInt(decimals - 6) : 1n;
  return n && n < cut ? 'less than 0.000001' : count(n - n % cut, decimals);
};
export function toRaw(text, decimals) {
  const s = String(text).trim(), m = /^(\d{1,20}|\d{1,3}(?:,\d{3})+)(?:\.(\d*))?$/.exec(s);
  if (!m) throw Error(/^\d+,\d+$/.test(s) ? 'Use a point for decimals, such as 1.5.' : 'Enter the amount as a number.');
  if ((m[2] || '').replace(/0+$/, '').length > decimals) throw Error('This token has ' + decimals + ' decimal places.');
  return BigInt(m[1].replace(/,/g, '')) * 10n ** BigInt(decimals) + BigInt((m[2] || '').slice(0, decimals).padEnd(decimals, '0') || 0);
}
/// What to say about a wallet that is allowed but worth a second look.
const WHO = {new: 'That wallet has never been used on Solana. Check the address.',
  shared: 'That address belongs to a program. It is right for a shared wallet and wrong for anything else.'};
/// What went wrong, in words a person can use. Anything technical becomes one plain sentence.
export function sayError(e) {
  const text = e?.message || '', code = /custom program error: 0x([0-9a-f]+)/i.exec(text) || /"?Custom"?[:(]\s*(\d+)/.exec(text);
  const known = code && S.refusal(code[0].startsWith('custom') ? parseInt(code[1], 16) : Number(code[1]));
  if (known) return known;
  if (e?.plain || e?.code === 4001) return text;
  if (text.length < 160 && /^(Enter|Choose|Each|The |A lock|A custom|Parts|Use |That |This |You )/.test(text)) return text;
  return e?.unsent ? 'Solana did not answer as expected. Nothing was sent. Try again in a moment.' : 'That did not go through. Check your wallet activity before you try again.';
}

export function createSolLocksPage({h, sender, read, owner, connect, when = C.formatLockDate, clock = () => Date.now(), justLocked = false, later = (run, ms) => setTimeout(run, ms)}) {
  // Right after a change the lists ask past the kept answer, so nobody sees the lock as it was before.
  let freshUntil = justLocked ? clock() + 60000 : 0;
  // The network or a kept answer can be a few seconds late, so a second look follows; it redraws only what really changed.
  const changed = (again, wait = 0) => { freshUntil = clock() + 60000; if (wait) later(() => again(), wait); else again(); later(() => again(true), wait + LATE); };
  const field = (label, input, hint) => h('label', {class: 'qlk-field'}, h('span', {}, label), input, hint ? h('small', {}, hint) : null);
  const input = a => h('input', {type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', ...a});
  const select = (name, rows, value) => h('select', {'aria-label': name}, ...rows.map(([v, t]) => h('option', {value: String(v), ...(String(v) === String(value) ? {selected: true} : {})}, t)));
  const button = (text, run, main) => { const b = h('button', {type: 'button', class: main ? 'qlk-main' : 'qlk-second'}, text); b.addEventListener('click', run); return b; };
  const status = () => h('p', {class: 'qtx-status', role: 'status', 'aria-live': 'polite'});
  const card = (...kids) => h('section', {class: 'qlk-card'}, ...kids.filter(Boolean)), note = text => h('p', {class: 'qtb-note'}, text);
  const facts = rows => h('dl', {class: 'qlk-facts'}, ...rows.filter(Boolean).flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
  /// An error, with the transaction to look at when there is one.
  const fail = (st, e) => st.replaceChildren(...[sayError(e), e?.signature && ' ', e?.signature && transaction(e.signature)].filter(Boolean));
  const transaction = signature => h('a', {href: 'https://solscan.io/tx/' + signature, target: '_blank', rel: 'noopener'}, 'View transaction');
  // Said only while it is true: until the program's own key is given up, its holder could change every rule on this page.
  const keyNote = body => body.final === true ? null : note(body.final === false
    ? 'The lock program can still be changed by whoever holds its key. Until that key is given up, no lock here is certain.'
    : 'Whether the lock program can still be changed could not be checked.');
  const frozen = body => 'The creator of this token kept a freeze key. It can hold up a withdrawal.' + (body.final === true ? ' It can never open a lock.' : '');
  /// Everything on one day is said once.
  const dates = l => !l.span && !l.steps && !l.points.length
    ? 'Released ' + when(l.start + l.cliff) : C.describeDates(l, l.points, when);
  const line = l => C.describeSchedule(l, l.points) + ' · ' + dates(l) + ' · ' + days(l.notice) + ' notice';

  function tokenCard(body, again) {
    if (body.lockable === false) return card(h('h2', {}, 'Token locks'), note(body.reason));
    if (body.state !== 'ready') return card(h('h2', {}, 'Token locks'), note('This token has more locks than can be counted here, so no total is shown.'));
    const n = raw => brief(raw, body.decimals), s = body.summary;
    // A token without a supply (all burned, or wrapped SOL) has no share to show, only amounts.
    const m = BigInt(body.supply) > 0n && C.badgeModel({supply: body.supply, summary: s, now: body.observedAt});
    return card(h('h2', {}, 'Locks of ' + short(body.token)),
      m && h('div', {class: 'qlk-badge qlk-' + m.level}, h('b', {}, m.title), ...m.lines.map(x => h('span', {}, x))),
      note(n(s.locked) + ' locked · ' + n(s.released) + ' released and not withdrawn'),
      s.unprotected !== '0' && note(n(s.unprotected) + ' more is held with less than 3 days of notice. It does not count as locked.'),
      body.leaving && note('Up to ' + n(body.leaving.amount) + ' announced to leave, from ' + when(body.leaving.from) + '.'),
      body.freezeKey && note(frozen(body)), keyNote(body),
      body.rows.length ? h('ul', {class: 'qtx-locks'}, ...body.rows.map(l => h('li', {'data-lock-id': l.id},
        h('div', {}, h('b', {}, n(l.locked) + ' locked · ' + n(l.released) + ' released'), h('span', {}, ' for ' + short(l.beneficiary))),
        h('span', {class: 'qtx-meta'}, line(l) + (l.backdated ? ' · counted from before the lock was made' : ''))))) : note(body.small ? 'Its locks are too small to list.' : 'No locks yet.'),
      body.rows.length && body.small ? note(body.small + ' smaller ' + (body.small === 1 ? 'lock is' : 'locks are') + ' counted but not listed.') : null,
      body.more ? note(body.more + ' more ' + (body.more === 1 ? 'lock is' : 'locks are') + ' counted but not listed.') : null,
      button('Refresh', again));
  }

  function mineRow(l, body, again) {
    if (l.vaultUnreadable) return h('li', {'data-lock-id': l.id}, h('b', {}, 'Token ' + l.token),
      h('p', {}, 'The vault could not be read. Refresh before using this lock.'));
    const now = body.observedAt, st = status(), n = raw => l.decimals == null ? '?' : brief(raw, l.decimals), row = classifyLock(l, now), next = S.nextStep(l, now), acts = [];
    const run = (b, what, value, done) => async () => {
      b.disabled = true; st.textContent = 'Checking.';
      try { await sender.act(l, what, value?.(), t => { st.textContent = t; }); st.textContent = done; changed(again, 1500); }
      catch (e) { fail(st, e); b.disabled = false; }
    };
    const act = (text, what, value, done, main) => { const b = button(text, null, main); b.addEventListener('click', run(b, what, value, done)); return b; };
    const later = l.notice ? days(l.notice) + ' later' : 'right away', amount = n(next.amount), release = BigInt(l.claimed) > 0n ? 'next release' : 'first release';
    const say = {
      closed: () => 'Everything has been withdrawn and the deposit is back.',
      empty: () => 'Everything has been withdrawn.' + (next.amount === '0' ? '' : ' ' + amount + ' that someone sent here will come with the deposit.'),
      leftover: () => 'Everything has been withdrawn. Someone sent ' + amount + ' of this token here since. Announce it, then close the lock ' + later + '.',
      leftWait: () => 'You can close this lock from ' + when(next.at) + ' to ' + when(next.until) + '. The ' + amount + ' someone sent here will come with the deposit.',
      wait: () => 'Up to ' + amount + ' is announced. You can withdraw from ' + when(next.at) + ' to ' + when(next.until) + '.',
      withdraw: () => amount + ' is ready. Withdraw by ' + when(next.until) + ' or announce it again.',
      early: () => 'Your announcement runs out on ' + when(next.until) + ', before the ' + release + ' on ' + when(next.at) + '. Announce again closer to that day.',
      locked: () => (BigInt(l.claimed) > 0n ? 'Nothing more has been released.' : 'Nothing has been released yet.') + ' The ' + release + ' is on ' + when(next.at)
        + '. Come back from ' + when(next.from) + ' to announce it.',
      announce: () => (next.missed ? 'Your last announcement ran out. ' : '')
        + (next.amount === '0' ? 'The ' + release + ' is on ' + when(next.at) + '. You can announce it now.' : amount + ' has been released.')
        + ' Announce an amount, then withdraw it ' + later + '. You have 7 days to do that.',
    }[next.step]();
    // Without the token's own facts no amount can be typed or paid out, so nothing is offered.
    if (l.decimals == null) return h('li', {'data-lock-id': l.id}, h('b', {}, 'Token ' + l.token), h('p', {}, 'This token could not be read, so this lock cannot be used here right now.'));
    if (next.step === 'withdraw') acts.push(act('Withdraw ' + amount, 'withdraw', null, 'Withdrawn to your wallet.', true));
    if (next.step === 'announce') {
      const a = input({inputmode: 'decimal', value: next.amount === '0' ? '' : count(next.amount, l.decimals).replace(/,/g, ''), 'aria-label': 'Amount to announce'});
      acts.push(field('Amount', a), act('Announce', 'announce', () => toRaw(a.value, l.decimals), 'Announced. Everyone can see it.', true));
    }
    // The largest number there is, so that a stranger who sends more cannot hold the deposit up. A finished lock has nothing else to name.
    if (next.step === 'leftover') acts.push(act('Announce', 'announce', () => S.MOST_TOKENS, 'Announced. Close the lock ' + later + '.', true));
    if (next.step === 'empty') acts.push(act('Close and get the deposit back', 'close', null, 'Closed. The deposit is back in your wallet.'));
    if (BigInt(row.held) > 0n) acts.push(changes(l, now, st, act));
    return h('li', {'data-lock-id': l.id}, h('div', {}, h('b', {}, n(row.locked) + ' locked'), h('span', {}, ' of ' + n(l.total) + ' · token ' + short(l.token))),
      h('span', {class: 'qtx-meta'}, line(l)), h('p', {}, say), l.freezeKey && BigInt(row.held) > 0n ? note(frozen(body)) : null, h('div', {class: 'qlk-act'}, ...acts), st);
  }

  /// Longer, stricter, or given away. None of these can be taken back, so each says what it does and asks once more before the wallet does.
  function changes(l, now, st, act) {
    const more = input({value: '30d', 'aria-label': 'How much longer'}), to = input({placeholder: 'Solana address', 'aria-label': 'New wallet'});
    const longer = select('Longer notice', NOTICES.filter(([d]) => d * DAY > l.notice), ''), amount = raw => brief(raw, l.decimals), day = at => at <= now ? 'now' : when(at);
    const asks = (text, boxes, look) => {
      const place = h('div', {class: 'qlk-ask'}), first = button(text, async () => {
        first.disabled = true; st.textContent = 'Checking.';
        for (const b of boxes) b.disabled = true;
        const free = () => { place.replaceChildren(); for (const b of [first, ...boxes]) b.disabled = false; };
        try {
          const {lines, yes} = await look();
          st.textContent = '';
          place.replaceChildren(...lines.filter(Boolean), yes, button('No', free));
        } catch (e) { fail(st, e); free(); }
      });
      return [first, place];
    };
    const warn = text => h('p', {class: 'qlk-warn'}, text);
    return h('details', {}, h('summary', {}, 'Change this lock'), note('A lock can only become longer or stricter. Nobody can undo these.'),
      h('div', {}, field('Hold for longer', more, 'e.g. 30d, 6m, 1y'), ...asks('Extend', [more], async () => {
        const by = C.parseDuration(more.value);
        if (!by) throw Error('Enter how much longer.');
        const x = S.extended(l, by, now);
        return {lines: [facts([['Next release', day(x.firstBefore) + ' becomes ' + day(x.first)], ['Last release', day(x.endBefore) + ' becomes ' + day(x.end)]]),
          x.again !== '0' && warn(amount(x.again) + ' that has been released is locked again.'), x.unused && note('Your announcement will run out before anything is released.'),
          warn('This cannot be undone.')], yes: act('Yes, hold for longer', 'extend', () => x.cliff, 'Extended.', true)};
      })),
      ...(l.notice < 90 * DAY ? [h('div', {}, field('Longer notice', longer), ...asks('Set notice', [longer], async () => {
        const next = Number(longer.value) * DAY;
        return {lines: [warn('Every later announcement waits ' + days(next) + ' instead of ' + days(l.notice) + '. This cannot be undone.')],
          yes: act('Yes, set ' + days(next), 'notice', () => next, 'Notice set.', true)};
      }))] : []),
      h('div', {}, field('Give this lock to another wallet', to, 'That wallet will receive the tokens.'), ...asks('Give it away', [to], async () => {
        const address = to.value.trim(), kind = await sender.receiver(address);
        return {lines: [warn('Give this lock to ' + address + '? You cannot take it back.'), WHO[kind] && note(WHO[kind])],
          yes: act('Yes, give it away', 'hand', () => address, 'Given to the other wallet.', true)};
      })));
  }

  function lockCard(mint, me, body, again) {
    if (body.final !== true) return card(h('h2', {}, 'Lock tokens'), note('New locks are not open yet.'), keyNote(body));
    const st = status(), token = input({value: mint || '', placeholder: 'Solana address', 'aria-label': 'Token'}), amount = input({inputmode: 'decimal', placeholder: '0', 'aria-label': 'Amount'});
    const to = input({placeholder: 'You', 'aria-label': 'Who receives the tokens'}), notice = select('Notice before a withdrawal', NOTICES, 7);
    const preset = select('Schedule', [...C.PRESETS.map(p => [p.key, p.label]), ['parts', 'Equal parts, my own dates']], 'all-1y');
    const wait = input({value: '6m', 'aria-label': 'First release after'}), every = input({value: '30d', 'aria-label': 'Then every'}), parts = input({value: '12', inputmode: 'numeric', 'aria-label': 'Number of parts'});
    const own = h('div', {class: 'qtx-row'}, field('First release after', wait, 'e.g. 30d, 6m, 1y'), field('Then every', every), field('Parts', parts));
    own.hidden = true; preset.addEventListener('change', () => { own.hidden = preset.value !== 'parts'; });
    const boxes = [token, amount, to, notice, preset, wait, every, parts];
    const form = h('div', {}, h('div', {class: 'qtx-row'}, field('Token', token), field('Amount', amount), field('Who receives the tokens', to, 'Leave empty for your own wallet')),
      h('div', {class: 'qtx-row'}, field('Schedule', preset), field('Notice before a withdrawal', notice, 'Everyone sees a withdrawal coming')), own);
    const schedule = () => {
      if (preset.value !== 'parts') return C.PRESETS.find(x => x.key === preset.value);
      if (!/^\d{1,3}$/.test(parts.value.trim()) || Number(parts.value) < 2) throw Error('Enter the number of parts, 2 or more.');
      return {cliff: C.parseDuration(wait.value), span: C.parseDuration(every.value), steps: Number(parts.value)};
    };
    const place = h('div', {class: 'qlk-place'}), go = button(me ? 'Review' : 'Connect a wallet', async () => {
      if (!me) return connect();
      st.textContent = 'Checking the token and your balance.';
      // Everything is read at this moment and the form stays closed until the answer, so the review is of what was on screen.
      for (const b of [go, ...boxes]) b.disabled = true;
      try {
        const p = schedule(), text = amount.value, receiver = to.value.trim();
        const plan = {cliff: p.cliff, span: p.span, steps: p.steps, notice: Number(notice.value) * DAY};
        const seen = await sender.review({mint: token.value.trim(), amount: d => toRaw(text, d), ...(receiver ? {beneficiary: receiver} : {}), ...plan});
        st.textContent = ''; show(seen);
      } catch (e) { fail(st, e); }
      for (const b of [go, ...boxes]) b.disabled = false;
    }, true);
    function show(seen) {
      const l = {...seen.plan, total: String(seen.amount), start: seen.at, kind: seen.plan.steps ? 1 : 0, points: []}, said = status(), mine = seen.beneficiary === me;
      const back = button('Change', () => { place.replaceChildren(); form.hidden = go.hidden = false; });
      const sign = button('Lock tokens', async () => {
        sign.disabled = back.disabled = true;
        try {
          const done = await sender.lock(seen, t => { said.textContent = t; });
          place.replaceChildren(h('h3', {}, 'Locked'), note('Nobody can take it back or make it shorter, and anyone can check it.'),
            h('div', {class: 'qlk-buttons'}, ...[h('a', {class: 'qlk-main', href: '/qlocks?chain=solana&token=' + seen.mint + '#locked'}, 'See the lock'),
              done.signature && transaction(done.signature), h('a', {href: '/app/token/solana/' + seen.mint}, 'Open the token')].filter(Boolean)));
          changed(again);
        } catch (e) {
          fail(said, e);
          if (e?.done) changed(again);
          sign.disabled = back.disabled = false;
        }
      }, true);
      form.hidden = go.hidden = true;
      const sol = lamports => (lamports / 1e9).toFixed(4) + ' SOL';
      // The browser would print an empty line's `null` as a word, so empty lines are left out here.
      place.replaceChildren(...[h('h3', {}, 'Check before you sign'), facts([['Locks', count(seen.amount, seen.token.decimals)], ['Token', seen.mint],
        ['Receives them', mine ? 'Your wallet, ' + me : seen.beneficiary], ['Schedule', C.describeSchedule(l)],
        ['Dates', dates(l) + '. Counted from the moment you sign.'], ['Notice', days(seen.plan.notice) + ' before every withdrawal'],
        ['Cost', 'No QHooks fee. About ' + sol(seen.rent.record) + ' pays for the record and never comes back. About ' + sol(seen.rent.vault) + ' goes to the receiving wallet at the end.'],
        ['Later', 'The receiving wallet can hold it for longer or give it to another wallet. Nothing else can change.']]),
        WHO[seen.receives] ? note(WHO[seen.receives]) : null,
        note('Nothing is sent by itself. ' + (mine ? 'You come back here, announce' : 'The receiving wallet comes here, announces') + ' an amount, ' + (mine ? 'wait ' : 'waits ') + days(seen.plan.notice)
          + ' and then ' + (mine ? 'withdraw' : 'withdraws') + ' within 7 days. That takes a little SOL.' + (mine ? '' : ' Do not use an exchange address: the tokens would be lost.')),
        seen.mint === S.WRAPPED_SOL && note('This is wrapped SOL. It comes back as wrapped SOL.'),
        seen.token.freezeKey && note('The creator of this token kept a freeze key and could hold up a withdrawal.'),
        h('p', {class: 'qlk-warn'}, 'This cannot be undone. Nobody can cancel a lock, not even QHooks.'), h('div', {class: 'qlk-buttons'}, sign, back), said].filter(Boolean));
    }
    return card(h('h2', {}, 'Lock tokens'), note('Free. Pick when the tokens are released. A lock can only be made longer.'), form, go, st, place);
  }

  let turn = 0;
  /// Fills `root`. Each part loads on its own, so one slow read never empties the page.
  return async function render(root, mint = '') {
    root.classList.add('sol-locks');
    const mineTurn = ++turn, me = owner(), current = () => mineTurn === turn, known = mint && S.addressBytes(mint) ? mint : '';
    const ask = path => read('/api/qlocks/solana/' + path + (clock() < freshUntil ? (path.includes('?') ? '&' : '?') + 'fresh=1' : ''));
    const load = (title, get, show) => {
      const slot = h('div', {}, card(h('h2', {}, title), note('Loading.')));
      let drawn = '';
      const run = async (quiet = false) => {
        try {
          const body = await get(), now = JSON.stringify({...body, observedAt: 0, slot: 0});
          if (!current() || (quiet && now === drawn)) return;
          drawn = now; slot.replaceChildren(show(body));
        } catch { if (current() && !quiet) slot.replaceChildren(card(h('h2', {}, title), note('Locks could not be read. Try again in a moment.'), button('Retry', () => run()))); }
      };
      return [slot, run];
    };
    const lists = [];
    // Only the lists are read again after a change. The form and an open review stay as they are.
    const again = async quiet => {
      if (current()) await Promise.all(lists.map(l => l[1]?.(quiet === true)));
    };
    let walletPages = 1;
    if (known) lists.push(load('Token locks', () => ask(known), b => tokenCard(b, again)));
    else if (mint) lists.push([card(h('h2', {}, 'Token locks'), note('That is not a Solana address.'))]);
    if (me) lists.push(load('Your locks', async () => {
      const path = 'account/' + me + (known ? '?token=' + known : '');
      let body = await ask(path), rows = body.rows;
      for (let page = 1; page < walletPages && body.nextCursor; page++) {
        body = await ask(path + (known ? '&' : '?') + 'cursor=' + encodeURIComponent(body.nextCursor));
        rows = [...rows, ...body.rows];
      }
      return {...body, rows};
    }, b => card(h('h2', {}, 'Your locks'), keyNote(b),
      known ? h('a', {href: '/qlocks?chain=solana'}, 'See all your locks') : null,
      b.rows.length ? h('ul', {class: 'qtx-locks'}, ...b.rows.map(l => mineRow(l, b, again))) : note('No locks pay out to this wallet.'),
      b.more ? note(b.more + ' more locks.') : null,
      b.nextCursor ? button('Show more locks', async () => {
        walletPages++;
        await again();
      }) : null)));
    const form = load('Lock tokens', () => ask('status'), b => lockCard(known, me, b, again));
    root.replaceChildren(...lists.map(l => l[0]), form[0]);
    await Promise.all([...lists, form].map(p => p[1]?.()));
  };
}
