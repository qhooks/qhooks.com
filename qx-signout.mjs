// Local identity cleanup shared by classic pages, /new and the Telegram webview.
// No server calls: ending a login never signs, prepares, or sends a transaction.
const SESSION_KEYS = ['qhooks:board-session:v1', 'qhooks:trader-session:v1', 'qhooks:solana-profile-session:v1'];
const WALLET_KEYS = ['qhooks:wallet-connection:v1', 'qh-wallet'];
const INTENT = 'qhooks:google-login-intent:v1';
function stores(target) { return ['localStorage', 'sessionStorage'].flatMap(name => {try {return target[name] ? [target[name]] : [];} catch {return [];}}); }
function keys(store) { try {return Array.from({length: store.length}, (_, i) => store.key(i)).filter(Boolean);} catch {return [];} }
function read(store, key) { try {return store.getItem(key);} catch {return null;} }
export function hasPrivySession(target = globalThis) {
  return stores(target).some(store => keys(store).some(key => /^privy:/.test(key)));
}
export function hasLocalSession(target = globalThis) {
  return hasPrivySession(target) || stores(target).some(store => [...SESSION_KEYS, ...WALLET_KEYS].some(key => !!read(store, key)));
}
export function identityOwners(target = globalThis, owners = []) {
  const found = new Set(owners.filter(Boolean).map(String));
  for (const store of stores(target)) for (const key of [...SESSION_KEYS, ...WALLET_KEYS]) {
    try {const value = JSON.parse(read(store, key)); for (const owner of [value?.owner, value?.wallet, value?.address]) if (typeof owner === 'string') found.add(owner);} catch {}
  }
  return [...found].map(owner => /^0x/i.test(owner) ? owner.toLowerCase() : owner);
}
const FEATURE_KEY = 'qh-features:v1';
function featureOwner(value) {
  if (typeof value !== 'string') return null;
  const address = value.replace(/^(?:evm|solana):/i, '');
  return /^0x[0-9a-f]{40}$/i.test(address) ? address.toLowerCase() : /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address) ? address : null;
}
function clearFeatureOwners(target, store, owners) {
  const raw = read(store, FEATURE_KEY); if (raw === null) return;
  const departing = new Set(owners.map(featureOwner).filter(Boolean));
  const matches = value => {const owner = featureOwner(value); return owner !== null && departing.has(owner);};
  let next = null;
  try {
    const value = JSON.parse(raw, (key, value) => matches(key) || /^(?:owner|address)$/i.test(key) && matches(value) ? undefined : value);
    if (value && typeof value === 'object' && !Array.isArray(value)) next = JSON.stringify(value);
  } catch { /* A malformed feature store uses features.js's signed-out defaults. */ }
  try {
    const live = store === target.localStorage && target.QHFeatures;
    // Select guest before publishing the cleaned store: the storage listener
    // recreates a missing active scope, so leaving A active would restore it.
    if (live) target.QHFeatures.scope(null);
    if (next === null) store.removeItem(FEATURE_KEY); else store.setItem(FEATURE_KEY, next);
    if (live && target.dispatchEvent) {
      const event = typeof target.StorageEvent === 'function'
        ? new target.StorageEvent('storage', {key: FEATURE_KEY, newValue: next, storageArea: store})
        : Object.assign(new target.Event('storage'), {key: FEATURE_KEY, newValue: next});
      target.dispatchEvent(event);
    }
  } catch { /* Storage can be unavailable; other session cleanup still runs. */ }
}
function preparedHome(store, key) {
  // Completed deliveries and uncertain batches are recovery journals, not login
  // caches. Keep them so signing out cannot erase the way to check moved funds.
  try {
    const record = JSON.parse(read(store, key));
    return !!record && (record.stage === 'pre-sign' || record.prepared === true)
      && !record.funded && !record.landed && record.retryable !== false
      && !record.mayHaveSubmitted && !record.receipt && !record.transactionHash
      && !record.txHash && !record.requestId;
  } catch {return false;}
}
export function clearIdentity(target = globalThis, owners = []) {
  const owned = identityOwners(target, owners);
  for (const store of stores(target)) clearFeatureOwners(target, store, owned);
  for (const store of stores(target)) for (const key of keys(store)) {
    const ownerKey = owned.some(owner => {
      const match = prefix => key.toLowerCase() === (prefix + owner).toLowerCase();
      return match('qhooks:home:v1:') || match('qhooks:portfolio:last:v1:evm:')
        || match('qhooks:portfolio:last:v1:solana:')
        || key.startsWith('qhooks:wallet-pnl:v2:') && key.toLowerCase().endsWith(':' + owner.toLowerCase())
        || ['qhooks:home:buy:v1:', 'qhooks:home:transfer:v1:'].some(prefix => match(prefix) && preparedHome(store, key));
    });
    if (SESSION_KEYS.includes(key) || WALLET_KEYS.includes(key) || key === INTENT || /^privy:/.test(key) || ownerKey) {
      try {store.removeItem(key);} catch {}
    }
  }
  return owned;
}
export function createSignOut({target = globalThis, owners = () => [], loadSdk, getSdk = () => null, disconnect = () => {}, reload = () => target.location.reload()} = {}) {
  let pending = null, privyRequired = false;
  return function signOut() {
    if (pending) return pending;
    let owned = identityOwners(target, owners());
    privyRequired = privyRequired || !!getSdk() || hasPrivySession(target);
    // Capture identity before disconnecting; prevent any loader callback from retaining the old selection.
    pending = Promise.resolve().then(async () => {
      try {
        disconnect();
        const sdk = privyRequired && loadSdk ? await loadSdk() : getSdk();
        owned = identityOwners(target, [...owned, ...owners()]);
        clearIdentity(target, owned);
        if (sdk) await sdk.logout();
        clearIdentity(target, owned);
        reload();
      } finally { clearIdentity(target, owned); pending = null; }
    });
    return pending;
  };
}
