// "Upgrade your launch to post-quantum": a one-tap launch's creator role (where its LP fees go, and handing the role on)
// moves to QPQCreator, after which every change needs your wallet AND your QHooks account quantum key (SLH-DSA, opened
// with your sign-in, Face ID / Touch ID or passphrase). Fees always keep flowing to the payout address.
// Two transactions from the creator wallet, in this order: register(key), then factory.setCreator(launch, QPQCreator).
// The hand-over is refused unless QPQCreator already shows your wallet and key for that launch (an older entry left by a
// previous creator can't take over).
import { getWalletHub } from "/wallet-hub.mjs";
import { chainById } from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';
import { UPGRADE_CHAIN_IDS, PQ_UPGRADE_DEPLOYMENT, upgradeFactories, upgradeMarketPools, upgradeRuntimeMatches, decodeUpgradeLaunch,
  upgradeLookupCandidates } from '/qx-pq-upgrade-core.mjs';
import { mountAccountQuantum } from "/qx-account-quantum-control.safe9-ab9a7f9820.session-c4b21a20d1ff.walletpoll-A70FCDE9.collectany-C9511807.round2-86dedb6e84c3.walletloop-1a080cb4a2e3.admit-4cca3b8e-1e8309ad.ink-7af516aa-7e98c06823c0.locks2-8190b9a777.mjs";
import { passphraseStrength } from '/qx-account-quantum.collectany-5BE3285B.round2-fe8931280431.admit-4cca3b8e-a5535ef0.ink-7af516aa-d43828068949.locks2-1f98a7400c.mjs';
import { abiEncode } from '/full-launch/packages/launchpad/abi-encode.mjs';
import { keccak_256 } from '/full-launch/prototypes/qpools/client/vendor/hashes/sha3.js';
const hub = getWalletHub(window), $ = id => document.getElementById('pqu-' + id);
const requestedChain = new URL(location.href).searchParams.get('chain') || String(hub.snapshot().current?.chainId || '4663');
let CHAIN = UPGRADE_CHAIN_IDS.includes(requestedChain) ? requestedChain : '4663', networkReady = false, generation = 0, discoveryIncomplete = false;
const enc = new TextEncoder(), hex = b => '0x' + Array.from(b, x => x.toString(16).padStart(2, '0')).join(''), unhex = s =>
  Uint8Array.from(s.slice(2).match(/../g) || [], x => parseInt(x, 16));
const sel = sig => hex(keccak_256(enc.encode(sig))).slice(0, 10), word = (d, i) => '0x' + d.slice(2 + 64 * i, 66 + 64 * i), addrAt = (d,
  i) => '0x' + d.slice(26 + 64 * i, 66 + 64 * i);
const dec = v => typeof v === 'bigint' ? v.toString() : typeof v === 'number' ? String(v) : v;
const call = (sig, types = [], values = []) => sel(sig) + abiEncode(types, values.map(dec)).slice(2);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs))
    if (v !== false && v != null)
      n.setAttribute(k, v === true ? '' : v);
  n.append(...kids.filter(k => k != null));
  return n;
};
const manualLaunchIds = new Map();
const manualKey = () => CHAIN + ':' + (hub.snapshot().current?.owner?.toLowerCase() || '');
let PQ = null, signer = null, busy = false, launches = [], note = { text: '', tone: '' }, ownWallet = null, quantum = null, gnote = { text: '', tone: '' };
const savedKey = pk => 'qhooks:pq-backup-saved:' + pk;
const backupSaved = () => {
  try {
    return !!signer && sessionStorage.getItem(savedKey(signer.publicKeyHex)) === 'verified';
  }
  catch {
    return false;
  }
};
const chain = () => chainById(CHAIN);
const assertLaunch = l => {
  if (!networkReady || l.chainId !== CHAIN || !upgradeFactories(chain()).includes(l.factory))
    throw Error('Choose this launch again on its network.');
};
async function rpc(method, params, selected = CHAIN) {
  const r = await fetch(chainById(selected).rpc, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 1, method, params
    }), signal: AbortSignal.timeout(10000)
  });
  const j = await r.json();
  if (j.error)
    throw Error(j.error.message || 'Network read failed');
  return j.result;
}
const ethCall = (to, data) => rpc('eth_call', [{ to, data }, 'latest']);
async function launchOf(l) {
  assertLaunch(l);
  const d = await ethCall(l.factory, call('launchOf(bytes32)', ['bytes32'], [l.id]));
  assertLaunch(l);
  return decodeUpgradeLaunch(d);
}
async function roleOf(l) {
  assertLaunch(l);
  const d = await ethCall(PQ, call('roleOf(address,bytes32)', ['address', 'bytes32'], [l.factory, l.id]));
  assertLaunch(l);
  return {
    wallet: addrAt(d, 0), pk: word(d, 1), nonce: BigInt(word(d, 2)), eta: Number(BigInt(word(d, 3))), by: Number(BigInt(word(d, 4))),
    pendingWallet: addrAt(d, 5), pendingPk: word(d, 6)
  };
}
const say = (text, tone = '') => {
  note = { text, tone };
  render();
};
async function send(to, data, label, beforeSend = async () => {
}) {
  if (!networkReady)
    throw Error('Creator controls are not verified on this network.');
  let conn = hub.snapshot().current;
  if (!conn) {
    hub.open();
    throw Error('Connect your wallet first.');
  }
  if (conn.chainId !== CHAIN) {
    say('Switching your wallet to ' + chain().name + '…');
    conn = await hub.switchChain(CHAIN);
    if (conn?.chainId !== CHAIN)
      throw Error('Switch your wallet to ' + chain().name + ', then try again.');
  }
  const selected = CHAIN, from = conn.owner, provider = conn.entry.provider;
  const tx = {
    from, to, data, value: '0x0', chainId: '0x' + BigInt(selected).toString(16)
  };
  try {
    tx.gas = '0x' + (BigInt(await rpc('eth_estimateGas', [tx], selected)) * 13n / 10n).toString(16);
  }
  catch {
    throw Error('This transaction would fail right now. Nothing was sent.');
  }
  try {
    const b = await rpc('eth_getBlockByNumber', ['latest', false], selected);
    const tip = BigInt(await provider.request({ method: 'eth_maxPriorityFeePerGas' }).catch(() => '0x0'));
    if (b?.baseFeePerGas) {
      tx.maxPriorityFeePerGas = '0x' + tip.toString(16);
      tx.maxFeePerGas = '0x' + (BigInt(b.baseFeePerGas) * 2n + tip).toString(16);
    }
  }
  catch {
  }
  await beforeSend();
  const changed = () => Error('Your wallet account or network changed or could not be checked. Nothing was sent. Review the upgrade again.');
  let accounts, walletChain;
  try {
    [accounts, walletChain] = await Promise.all([
      provider.request({ method: 'eth_accounts' }), provider.request({ method: 'eth_chainId' })
    ]);
  }
  catch {
    throw changed();
  }
  const current = hub.snapshot().current;
  if (!networkReady || CHAIN !== selected || current?.entry?.provider !== provider || current?.chainId !== selected
    || current?.owner?.toLowerCase() !== from.toLowerCase() || accounts?.[0]?.toLowerCase() !== from.toLowerCase())
    throw changed();
  try {
    if (BigInt(walletChain) !== BigInt(selected))
      throw changed();
  }
  catch {
    throw changed();
  }
  say('Confirm ' + label + ' in your wallet…');
  const hash = await provider.request({ method: 'eth_sendTransaction', params: [tx] });
  say('Sent. Waiting for the network…');
  let r = null;
  for (let i = 0; i < 180 && !r; i++) {
    r = await rpc('eth_getTransactionReceipt', [hash], selected).catch(() => null);
    if (!r)
      await new Promise(res => setTimeout(res, 2000));
  }
  if (!r)
    throw Error('Still pending. Check your wallet activity, then reload.');
  if (r.status !== '0x1')
    throw Error('The network refused it. Only gas was spent.');
  return hash;
}
// Every key-protected action: rebuild and sign the exact message, then send it from the wallet.
async function pqAction(l, kind, types, values, fn, label) {
  assertLaunch(l);
  if (!signer)
    throw Error('Unlock your quantum key above first.');
  const signingKey = signer;
  await checkLaunchReview(l);
  const me = hub.snapshot().current?.owner?.toLowerCase(), r = await roleOf(l);
  if (l.role && roleIdentity(l.role) !== roleIdentity(r)) {
    l.role = r;
    render();
    throw Error('Creator key or recovery state changed. Review this launch again.');
  }
  if (r.wallet !== me)
    throw Error('This launch is protected by another wallet.');
  if (r.pk.toLowerCase() !== signer.publicKeyHex.toLowerCase())
    throw Error('This launch uses a different quantum key than the one unlocked.');
  const validUntil = BigInt(Math.floor(Date.now() / 1000) + 600);
  say('Signing with your quantum key…');
  const s = signer.signCreatorAction({
    chainId: CHAIN, contract: PQ, factory: l.factory, id: l.id, kind, values, nonce: r.nonce, validUntil, wallet: me
  });
  // The contract builds the same message; refuse to send if they ever differ.
  const onchain = await ethCall(PQ, call('message(address,bytes32,uint8,bytes,uint64)', ['address', 'bytes32', 'uint8', 'bytes', 'uint64'],
    [l.factory, l.id, kind, types.length ? abiEncode(types, values.map(dec)) : '0x', validUntil]));
  const decoded = abiDecodeBytes(onchain);
  if (decoded.toLowerCase() !== s.messageHex.toLowerCase())
    throw Error('The signed message did not match the contract. Nothing was sent.');
  return send(PQ, fn(validUntil, s.signatureHex), label, async () => {
    await checkLaunchReview(l);
    const fresh = await roleOf(l);
    if (signer !== signingKey || signer?.locked || roleIdentity(fresh) !== roleIdentity(r)
      || BigInt(Math.floor(Date.now() / 1000)) >= validUntil)
      throw Error('Creator approval changed or expired. Review this launch again.');
  });
}
const roleIdentity = r => JSON.stringify([r.wallet, r.pk, String(r.nonce), r.eta, r.by, r.pendingWallet, r.pendingPk]);
async function checkLaunchReview(l) {
  let fresh;
  try {
    fresh = await launchOf(l);
  }
  catch {
    throw Error('Payout and creator controls could not be checked. Review this launch again.');
  }
  if (fresh.payout !== l.payout || fresh.creator !== l.creator || fresh.token !== l.token) {
    Object.assign(l, fresh);
    render();
    throw Error('Payout or creator changed. Review the updated launch before approving.');
  }
  return fresh;
}
async function lockFeeRouting(l) {
  await checkLaunchReview(l);
  if (!confirm('Lock fee routing forever? Fees will always go to ' + l.payout + '. This cannot be undone.'))
    throw Error('Not locked.');
  return pqAction(l, 3, [], [], (u, sig) => call('lockForever(address,bytes32,uint64,bytes)', ['address', 'bytes32', 'uint64', 'bytes'],
    [l.factory, l.id, u, sig]), 'the lock');
}
function abiDecodeBytes(d) {
  const off = Number(BigInt(word(d, 0))) * 2, len = Number(BigInt('0x' + d.slice(2 + off, 2 + off + 64)));
  return '0x' + d.slice(2 + off + 64, 2 + off + 64 + len * 2);
}
async function upgrade(l) {
  assertLaunch(l);
  if (!backupSaved())
    throw Error('Save your backup and check the saved file above before upgrading.');
  if (!signer)
    throw Error('Unlock your quantum key above first.');
  const me = hub.snapshot().current?.owner?.toLowerCase(), pk = signer.publicKeyHex.toLowerCase();
  let r = await roleOf(l);
  if (r.wallet !== me || r.pk.toLowerCase() !== pk) {
    await send(PQ, call('register(address,bytes32,bytes32)', ['address', 'bytes32', 'bytes32'], [l.factory, l.id, pk]), 'step 1 of 2 (register your key)');
    r = await roleOf(l);
  }
  if (r.wallet !== me || r.pk.toLowerCase() !== pk)
    throw Error('Your key is not registered for this launch yet. Nothing was handed over.');
  await send(l.factory, call('setCreator(bytes32,address)', ['bytes32', 'address'], [l.id, PQ]),
    'step 2 of 2 (hand the creator role to the post-quantum contract)');
}
async function load() {
  const revision = ++generation, selected = CHAIN, me = hub.snapshot().current?.owner?.toLowerCase() || null;
  ownWallet = me;
  launches = [];
  networkReady = false;
  discoveryIncomplete = false;
  note = { text: 'Checking creator controls on ' + chain().name + '…', tone: '' };
  gnote = { text: '', tone: '' };
  render();
  const current = () => revision === generation && selected === CHAIN && me === (hub.snapshot().current?.owner?.toLowerCase() || null);
  try {
    const [verifier, creator] = await Promise.all([ethCallCode(PQ_UPGRADE_DEPLOYMENT.verifier), ethCallCode(PQ)]);
    if (!current())
      return;
    if (!upgradeRuntimeMatches(verifier, PQ_UPGRADE_DEPLOYMENT.verifierHash) || !upgradeRuntimeMatches(creator, PQ_UPGRADE_DEPLOYMENT.creatorHash))
      throw Error('Creator contracts could not be verified on ' + chain().name + '. No changes can be sent.');
    networkReady = true;
    note = { text: 'Creator controls verified on ' + chain().name + '.', tone: 'ok' };
    if (!me) {
      render();
      return;
    }
    const found = [], ids = new Set();
    let unread = 0, list = [];
    try {
      const response = await fetch('/api/v1/markets', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!response.ok)
        throw Error('Market index unread');
      list = (await response.json()).markets;
      if (!Array.isArray(list))
        throw Error('Market index unread');
    }
    catch {
      list = [];
      unread++;
    }
    for (const market of list) {
      if (!current())
        return;
      if (String(market.chainId) !== selected || !/^0x[0-9a-f]{40}$/i.test(market.controller || ''))
        continue;
      try {
        const response = await fetch('/api/v1/markets/' + selected + '/' + market.controller, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
        if (!response.ok)
          throw Error('Market unread');
        const meta = (await response.json()).meta;
        if (!meta || !Array.isArray(meta.pools))
          throw Error('Market details unread');
        for (const pool of upgradeMarketPools(chain(), meta)) {
          const key = pool.factory + ':' + pool.id;
          if (ids.has(key))
            continue;
          ids.add(key);
          const launch = await readOwnedLaunch(pool, me, { symbol: meta.symbol || market.symbol, name: meta.name || market.name });
          if (launch)
            found.push(launch);
        }
      }
      catch {
        unread++;
      }
    }
    for (const id of manualLaunchIds.get(selected + ':' + me) || []) {
      for (const pool of upgradeLookupCandidates(chain(), id)) {
        if (!current())
          return;
        const key = pool.factory + ':' + pool.id;
        if (ids.has(key))
          continue;
        ids.add(key);
        try {
          const launch = await readOwnedLaunch(pool, me, { symbol: 'Your launch' });
          if (launch)
            found.push(launch);
        }
        catch {
          unread++;
        }
      }
    }
    if (!current())
      return;
    launches = found;
    discoveryIncomplete = unread > 0;
    note = { text: unread ? 'Some launches could not be checked. Retry to complete the list.' : 'Creator controls verified on ' +
        chain().name + '.', tone: unread ? 'bad' : 'ok' };
    render();
  }
  catch (error) {
    if (!current())
      return;
    networkReady = false;
    note = { text: error.message || 'Could not read creator controls. Try again.', tone: 'bad' };
    render();
  }
}
const ethCallCode = address => rpc('eth_getCode', [address, 'latest']);
async function readOwnedLaunch(pool, me, display = {}) {
  const launch = { ...pool, ...display };
  Object.assign(launch, await launchOf(launch));
  if (/^0x0{40}$/i.test(launch.token))
    return null;
  launch.role = launch.creator === PQ ? await roleOf(launch) : null;
  return launch.creator === me || launch.role?.wallet === me ? launch : null;
}
async function lookupLaunch() {
  const me = hub.snapshot().current?.owner?.toLowerCase();
  if (!me)
    throw Error('Connect the wallet that created your launch.');
  const revision = generation, selected = CHAIN, candidates = upgradeLookupCandidates(chain(), $('lookup-id').value), found = [];
  let unread = 0;
  for (const pool of candidates) {
    if (revision !== generation || selected !== CHAIN || hub.snapshot().current?.owner?.toLowerCase() !== me)
      throw Error('Choose this launch again on its network.');
    try {
      const launch = await readOwnedLaunch(pool, me, { symbol: 'Your launch' });
      if (launch)
        found.push(launch);
    }
    catch {
      unread++;
    }
  }
  if (revision !== generation || selected !== CHAIN || hub.snapshot().current?.owner?.toLowerCase() !== me)
    throw Error('Choose this launch again on its network.');
  if (!found.length)
    throw Error(unread ? 'Could not check every launch factory. Retry this lookup.' :
      'No launch with this ID is controlled by this wallet on ' + chain().name + '.');
  const ids = manualLaunchIds.get(manualKey()) || new Set();
  ids.add(candidates[0].id);
  manualLaunchIds.set(manualKey(), ids);
  for (const launch of found) {
    const at = launches.findIndex(l => l.factory === launch.factory && l.id === launch.id);
    if (at < 0)
      launches.push(launch);
    else
      launches[at] = launch;
  }
}
function act(fn) {
  return async () => {
    if (busy)
      return;
    busy = true;
    say('');
    try {
      await fn();
      say('Done.', 'ok');
      await load();
    }
    catch (e) {
      say(/reject|denied|cancel/i.test(e?.message || '') ? 'Cancelled in your wallet. Nothing was sent.' : (e?.message || 'That did not go through.'), 'bad');
    }
    finally {
      busy = false;
      render();
    }
  };
}
// Guided one-tap path (phone first): one primary button that always shows the next step.
// Two taps on iPhone: prepare (encrypt + check, about a second) then share immediately, so Safari keeps the tap's
// permission for the share sheet.
let prepared = null;
async function prepareBackup(pass, again) {
  if (!signer)
    throw Error('Open your quantum key first.');
  if (!passphraseStrength(pass).ok)
    throw Error('Use a longer passphrase (a few words, 12+ characters). A password manager suggestion works.');
  if (pass !== again)
    throw Error('The two passphrases don’t match.');
  const text = await signer.exportBackup(pass);
  await signer.verifyBackup(text, pass);
  const name = 'qhooks-quantum-key-' + signer.publicKeyHex.slice(2, 10) + '.json';
  prepared = {
    pk: signer.publicKeyHex, file: new File([text], name, { type: 'application/json' }), name
  };
}
async function saveBackup() {
  if (!prepared || prepared.pk !== signer?.publicKeyHex)
    throw Error('Prepare the backup first.');
  const pending = prepared, { file, name } = pending;
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'QHooks quantum key backup' });
    }
    catch (e) {
      if (e?.name === 'AbortError')
        throw Error('Backup not saved. Tap again and choose Save to Files.');
      throw e;
    }
  }
  else {
    const url = URL.createObjectURL(file), a = el('a', { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  if (prepared === pending && prepared.pk === signer?.publicKeyHex)
    prepared.requested = true;
}
async function verifySavedBackup(file) {
  const pending = prepared;
  if (!pending?.requested || pending.pk !== signer?.publicKeyHex)
    throw Error('Save the prepared backup first.');
  if (!file)
    throw Error('Choose the backup file you just saved.');
  const a = new Uint8Array(await pending.file.arrayBuffer()), b = new Uint8Array(await file.arrayBuffer());
  if (a.length !== b.length || a.some((value, i) => value !== b[i]))
    throw Error('That file does not match. Choose the backup you just saved.');
  if (prepared !== pending || pending.pk !== signer?.publicKeyHex)
    throw Error('Your key changed. Prepare and save its backup again.');
  try {
    sessionStorage.setItem(savedKey(pending.pk), 'verified');
  }
  catch {
    throw Error('Could not remember the check. Keep the saved file and try again.');
  }
}
async function copyBackupAddress() {
  const url = new URL(location.href);
  url.search = '?chain=' + CHAIN;
  url.hash = '';
  if (!navigator.clipboard?.writeText)
    throw Error('Copy this page’s address from the address bar and open it in your phone’s own browser.');
  await navigator.clipboard.writeText(url.href);
}
function renderGuided() {
  const root = $('guided');
  if (!root)
    return;
  const me = hub.snapshot().current?.owner?.toLowerCase(), target = launches.find(l => !l.role);
  const done = launches.find(l => l.role && l.role.wallet === me);
  const gsay = (t, tone = '') => {
    gnote = { text: t, tone };
    renderGuided();
  };
  const step = (label, fn, extra = []) => {
    const b = el('button', {
      type: 'button', class: 'qa-btn qa-btn-primary pqu-big', disabled: busy
    }, label);
    b.addEventListener('click', async () => {
      if (busy)
        return;
      busy = true;
      gsay('');
      render();
      try {
        await fn();
        gsay('');
      }
      catch (e) {
        gsay(/reject|denied|cancel/i.test(e?.message || '') &&
          !/Backup not saved/.test(e.message) ? 'Cancelled in your wallet. Nothing was sent.' : (e?.message || 'That did not go through.'), 'bad');
      }
      finally {
        busy = false;
        render();
        renderGuided();
      }
    });
    return [...extra, b];
  };
  let head, body = [];
  if (!networkReady) {
    head = 'Check creator controls on ' + chain().name;
    body = step('Retry network check', () => load(), [el('p', { class: 'qxc-fine' }, note.text)]);
  }
  else if (!me) {
    head = 'Connect the wallet that created your launch.';
    body = step('Connect wallet', async () => hub.open());
  }
  else if (!target && done) {
    head = (done.symbol || 'Your launch') + ' is post-quantum protected.';
    body = [el('p', { class: 'qxc-fine' }, 'Changing where its LP fees go now needs your wallet and your quantum key. Manage it below.')];
  }
  else if (!target && discoveryIncomplete) {
    head = 'Some launches still need checking';
    body = step('Retry launch checks', () => load());
  }
  else if (!target) {
    head = 'No eligible launch to upgrade on ' + chain().name + '.';
  }
  else if (!signer) {
    head = 'Step 1 of 3 · Open your quantum key';
    body = step('Open my quantum key', async () => {
      let s = quantum.key.snapshot();
      if (s.canUnlockPasskey)
        s = await quantum.key.unlockWithPasskey();
      signer = s.ready && s.signer ? s.signer : null;
      quantum.render();
      if (!signer) {
        document.getElementById('pqu-key')?.scrollIntoView({ block: 'center' });
        throw Error(s.hasKey ? 'Open your key in the key panel below with Face ID / Touch ID or your passphrase.' :
          'Create your key with a passphrase in the key panel below.');
      }
    }, [el('p', { class: 'qxc-fine' }, 'Your key opens with Face ID / Touch ID or your passphrase. Your wallet alone never opens it.')]);
  }
  else if (!backupSaved()) {
    head = 'Step 2 of 3 · Save a backup of your key';
    const p1 = el('input', {
      type: 'password', autocomplete: 'new-password', placeholder: 'Backup passphrase', maxlength: '1024', 'aria-label': 'Backup passphrase'
    }), p2 = el('input', {
      type: 'password', autocomplete: 'new-password', placeholder: 'Passphrase again', maxlength: '1024', 'aria-label': 'Backup passphrase again'
    });
    if (prepared && prepared.pk === signer.publicKeyHex) {
      const file = el('input', {
        type: 'file', accept: '.json,application/json', 'aria-label': 'Saved backup file'
      });
      body = prepared.requested
        ? step('Check saved backup', () => verifySavedBackup(file.files?.[0]), [
          el('p', { class: 'qxc-fine' }, 'Pick the saved file to check it matches, because sharing or downloading alone does not prove it was saved.'), file
        ])
        : step('Save backup to Files', () => saveBackup(), [el('p', { class: 'qxc-fine' }, 'Tap below and choose “Save to Files” (or iCloud Drive).')]);
      const copy = el('button', {
        type: 'button', class: 'qtx-mini', disabled: busy
      }, 'Copy page address');
      copy.addEventListener('click', async () => {
        try {
          await copyBackupAddress();
          gsay('Page address copied.');
        }
        catch (e) {
          gsay(e.message, 'bad');
        }
      });
      body.push(el('p', { class: 'qxc-fine' }, 'If this wallet app cannot save a file, open this page in your phone’s own browser.'), copy);
      if (prepared.requested)
        body.push(...step('Save backup again', () => saveBackup()));
    }
    else
      body = step('Prepare backup', () => prepareBackup(p1.value, p2.value), [
        el('p', { class: 'qxc-fine' }, 'An encrypted file of your quantum key. Keep the passphrase in your password manager: ' +
          'the file needs it.'), p1, p2
      ]);
  }
  else {
    head = 'Step 3 of 3 · Upgrade ' + (target.symbol || 'your launch');
    body = step('Upgrade ' + (target.symbol || 'launch') + ' to post-quantum', async () => {
      await upgrade(target);
      await load();
    }, [el('p', { class: 'qxc-fine' }, 'Two confirmations in your wallet: register your key, then hand the creator role to the ' +
        'post-quantum contract. Fees keep going to ' + target.payout + '.')]);
  }
  root.replaceChildren(el('h2', {}, head), ...body, el('p', {
    class: 'qas-status', role: 'status', 'aria-live': 'polite', 'data-tone': gnote.tone || false
  }, gnote.text));
}
function render() {
  renderGuided();
  const root = $('launches');
  if (!root)
    return;
  const me = hub.snapshot().current?.owner?.toLowerCase(), ready = !!signer;
  const rows = [];
  if (!me)
    rows.push(el('p', {}, 'Connect the wallet that created your launch.'));
  else if (!launches.length)
    rows.push(el('p', {}, !networkReady ? 'Creator controls are not available until this network is verified.' : discoveryIncomplete ?
      'Could not finish checking your launches. Retry to complete the list.' : 'No eligible launch on ' + chain().name + ' has this wallet as its creator.'));
  for (const l of launches) {
    const protectedNow = !!l.role, eta = l.role?.eta || 0;
    const card = el('section', { class: 'pqu-launch' }, el('h3', {}, (l.symbol || 'Launch') + (l.name ? ' · ' + l.name : '')), el('dl', {},
      el('dt', {}, 'Creator role'), el('dd', {}, protectedNow ? 'Post-quantum: your wallet + your quantum key' : 'Your wallet only'), el('dt', {},
      'Token'), el('dd', {}, l.token), el('dt', {}, 'LP fees go to'), el('dd', {}, l.payout), el('dt', {}, 'Launch'), el('dd', {}, l.id)));
    if (eta) {
      const by = l.role.by === 1 ? 'your wallet (to set a new quantum key)' : 'your quantum key (to move the role to wallet ' + l.role.pendingWallet + ')';
      card.append(el('div', { class: 'pqu-alert', role: 'alert' }, el('strong', {}, 'Recovery pending. '), 'Started by ' + by +
        '. It completes ' + new Date(eta * 1000).toUTCString() + ' unless you cancel it. If you did not start it, cancel now.'));
      const cancel = el('button', {
        type: 'button', class: 'qtx-mini', disabled: busy || (l.role.by === 1 && !ready)
      }, 'Cancel recovery');
      cancel.addEventListener('click', act(() => l.role.by === 1
        ? pqAction(l, 6, ['address', 'bytes32', 'uint64'], [l.role.pendingWallet, l.role.pendingPk, BigInt(eta)], (u, sig) =>
          call('cancelRecovery(address,bytes32,uint64,bytes)', ['address', 'bytes32', 'uint64', 'bytes'], [l.factory, l.id, u, sig]), 'the cancellation')
        : send(PQ, call('cancelRecovery(address,bytes32,uint64,bytes)', ['address', 'bytes32', 'uint64', 'bytes'], [l.factory, l.id, 0n,
          '0x']), 'the cancellation')));
      card.append(cancel);
    }
    if (!protectedNow) {
      const b = el('button', {
        type: 'button', class: 'qtx-mini pqu-go', disabled: busy || !ready || !backupSaved()
      }, ready ? 'Upgrade to post-quantum' : 'Unlock your quantum key first');
      b.addEventListener('click', act(() => upgrade(l)));
      card.append(el('p', { class: 'qxc-fine' },
        'Two transactions: register your key, then hand the creator role over. Fees keep going to the same address.'), b);
    }
    else {
      const to = el('input', {
        type: 'text', placeholder: 'New payout address (0x…)', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'New payout address'
      });
      const pay = el('button', {
        type: 'button', class: 'qtx-mini', disabled: busy || !ready
      }, 'Change payout');
      pay.addEventListener('click', act(async () => {
        const a = to.value.trim();
        if (!/^0x[0-9a-fA-F]{40}$/.test(a))
          throw Error('Enter a 0x address.');
        await pqAction(l, 1, ['address'], [a], (u, sig) => call('setPayout(address,bytes32,address,uint64,bytes)', ['address', 'bytes32',
          'address', 'uint64', 'bytes'], [l.factory, l.id, a, u, sig]), 'the payout change');
      }));
      const back = el('button', {
        type: 'button', class: 'qtx-mini', disabled: busy || !ready
      }, 'Hand the role back to my wallet');
      back.addEventListener('click', act(() => pqAction(l, 2, ['address'], [me], (u, sig) =>
        call('handOver(address,bytes32,address,uint64,bytes)', ['address', 'bytes32', 'address', 'uint64', 'bytes'],
          [l.factory, l.id, me, u, sig]), 'the hand-back')));
      const lock = el('button', {
        type: 'button', class: 'qtx-mini', disabled: busy || !ready
      }, 'Lock fee routing forever');
      lock.addEventListener('click', act(() => lockFeeRouting(l)));
      card.append(el('div', { class: 'pqu-manage' }, el('label', {}, 'Change where LP fees go', to), pay, back, lock));
    }
    rows.push(card);
  }
  rows.push(el('p', { class: 'qxc-fine' }, 'This page cannot start or finish creator recovery. A new account key does not change an ' +
    'existing launch. Keep both keys and the checked backup.'));
  rows.push(el('p', {
    class: 'qas-status', role: 'status', 'aria-live': 'polite', 'data-tone': note.tone || false
  }, note.text));
  if (note.tone === 'bad' && launches.length) {
    const retry = el('button', {
      type: 'button', class: 'qtx-mini', disabled: busy
    }, 'Retry launch checks');
    retry.addEventListener('click', () => void load());
    rows.push(retry);
  }
  root.replaceChildren(...rows);
  const select = $('chain');
  if (select)
    select.disabled = busy;
  const lookup = $('lookup-button');
  if (lookup)
    lookup.disabled = busy || !networkReady || !me;
  const lookupId = $('lookup-id');
  if (lookupId)
    lookupId.disabled = busy;
  if ($('contracts'))
    $('contracts').textContent = 'Post-quantum creator contract ' + PQ + ' · SLH-DSA verifier ' + PQ_UPGRADE_DEPLOYMENT.verifier + ' · ' + chain().name;
}
async function main() {
  PQ = PQ_UPGRADE_DEPLOYMENT.creator;
  const select = el('select', { id: 'pqu-chain', 'aria-label': 'Launch network' });
  for (const id of UPGRADE_CHAIN_IDS) {
    const c = chainById(id);
    if (c && upgradeFactories(c).length)
      select.append(el('option', { value: id }, c.name));
  }
  select.value = CHAIN;
  select.addEventListener('change', () => {
    if (busy)
      return;
    CHAIN = select.value;
    void load();
  });
  const panel = el('div', { class: 'pqu-network' }, el('label', { for: 'pqu-chain' }, 'Launch network'), select, el('p', {
    class: 'qxc-fine'
  }, 'Choose the chain your launch is on. Upgrading changes its creator controls, not its token or holders.'));
  $('guided').before(panel);
  const input = el('input', {
    id: 'pqu-lookup-id', type: 'text', placeholder: '0x…', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Launch ID', maxlength: '66'
  });
  const lookup = el('button', {
    id: 'pqu-lookup-button', type: 'button', class: 'qtx-mini'
  }, 'Find launch');
  lookup.addEventListener('click', act(lookupLaunch));
  const details = el('details', { class: 'pqu-lookup' }, el('summary', {}, 'Can’t find your launch?'), el('p', { class: 'qxc-fine' },
    'Paste the launch ID from your launch receipt. This only reads the factory and checks that your wallet controls it.'), el('label', {
    for: 'pqu-lookup-id'
  }, 'Launch ID'), input, lookup);
  $('launches').before(details);
  quantum = mountAccountQuantum($('key'), {
    hub, id: 'pqu', mode: 'account', onChange: s => {
      const next = s.ready && s.signer ? s.signer : null;
      if (next !== signer) {
        signer = next;
        render();
      }
    }
  });
  hub.subscribe(() => {
    void quantum.refresh();
    const me = hub.snapshot().current?.owner?.toLowerCase() || null;
    if (me !== ownWallet)
      load();
  });
  void quantum.refresh();
  await load();
}
main().catch(e => {
  const r = $('launches');
  if (r)
    r.textContent = e.message;
});
