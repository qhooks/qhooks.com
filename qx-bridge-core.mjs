// /bridge: pure logic. No DOM, no imports, no network. Browser and Node (qa/bridge-core.test.mjs).
// The page moves a chain's native coin to the SAME wallet on another chain through the worker's Relay proxy
// (/api/relay/quote, /api/relay/status). Nothing here signs or sends; qx-bridge.mjs hands the checked quote to
// qx-relay.execute with the site wallet (qx-relay-wallet), and the user signs in their own wallet.

export const NATIVE = '0x0000000000000000000000000000000000000000';
// Same order and set as Move funds (qx-move-funds MOVE_CHAINS). 43114 and 57073 are hidden chains: the page lists them
// only while the hidden-chain preview is on (?chains=all), and the quote route refuses them without it.
export const BRIDGE_CHAIN_IDS = Object.freeze([8453, 1, 42161, 56, 4663, 99901, 143, 43114, 57073]);

const ADDRESS = /^0x[0-9a-f]{40}$/i;
const lower = v => String(v ?? '').toLowerCase();
export const same = (a, b) => ADDRESS.test(a ?? '') && lower(a) === lower(b);
export const fail = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
export const shortAddress = a => ADDRESS.test(a ?? '') ? a.slice(0, 6) + '…' + a.slice(-4) : '';

/// Chains the page offers: the fixed list, narrowed to what the registry shows this visitor and Relay's wallet supports.
export function bridgeChains(visible, supported = BRIDGE_CHAIN_IDS) {
  const allowed = new Set(supported.map(Number));
  return BRIDGE_CHAIN_IDS.filter(id => allowed.has(id)).map(id => visible.find(c => Number(c.id) === id)).filter(Boolean);
}

/// "0.01" -> 10000000000000000n. Exact; throws a plain message on anything that is not a positive decimal.
export function parseAmount(text, decimals = 18) {
  const s = String(text ?? '').trim().replace(',', '.');
  if (!s) throw fail('empty_amount', 'Enter an amount.');
  if (s.length > 60 || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) throw fail('invalid_amount', 'Enter an amount using numbers and a decimal point.');
  const [whole, fraction = ''] = s.split('.');
  if (fraction.length > decimals) throw fail('invalid_amount', 'Use no more than ' + decimals + ' decimal places.');
  const units = BigInt(whole || '0') * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, '0') || '0');
  if (units <= 0n) throw fail('empty_amount', 'Enter an amount.');
  return units;
}

/// Exact decimal string for an input box.
export function formatUnits(units, decimals = 18) {
  const n = BigInt(units), scale = 10n ** BigInt(decimals);
  return (n / scale).toString() + (decimals ? ('.' + (n % scale).toString().padStart(decimals, '0')).replace(/\.?0+$/, '') : '');
}

/// For display: grouped, at most `places` decimals, never rounded up (amounts sent stay exact).
export function displayUnits(units, decimals = 18, places = 6) {
  const [whole, fraction = ''] = formatUnits(units, decimals).split('.');
  const cut = fraction.slice(0, places).replace(/0+$/, '');
  if (whole === '0' && !cut && BigInt(units) > 0n) return '<0.' + '0'.repeat(places - 1) + '1';
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (cut ? '.' + cut : '');
}

/// Most that can be sent while keeping `reserveWei` of the native coin for the source-chain network fee.
export function maxSend(balanceWei, reserveWei) {
  const balance = BigInt(balanceWei), reserve = BigInt(reserveWei);
  return balance > reserve ? balance - reserve : 0n;
}

/// Body for POST /api/relay/quote. Recipient is always the sender; the worker refuses anything else.
export function quoteRequest({ owner, from, to, amountWei }) {
  if (!ADDRESS.test(owner ?? '')) throw fail('wallet_disconnected', 'Connect your wallet.');
  if (Number(from) === Number(to)) throw fail('same_chain', 'Choose two different chains.');
  if (BigInt(amountWei) <= 0n) throw fail('empty_amount', 'Enter an amount.');
  return { user: owner.toLowerCase(), recipient: owner.toLowerCase(), originChainId: Number(from), destinationChainId: Number(to),
    originCurrency: NATIVE, destinationCurrency: NATIVE, amount: BigInt(amountWei).toString(), tradeType: 'EXACT_INPUT' };
}

const money = v => (typeof v === 'string' || typeof v === 'number') && /^-?\d+(?:\.\d+)?$/.test(String(v)) ? String(v) : null;
const units = v => typeof v === 'string' && /^\d+$/.test(v) ? BigInt(v) : null;

function feeRow(label, fee) {
  const amount = units(fee?.amount), decimals = Number(fee?.currency?.decimals), symbol = fee?.currency?.symbol;
  if (amount === null || !Number.isInteger(decimals) || typeof symbol !== 'string') return null;
  return { label, amount, decimals, symbol: symbol.slice(0, 12), usd: money(fee.amountUsd) };
}

/// What the page shows from a Relay quote: numbers as Relay returned them, nothing derived beyond formatting.
export function quoteView(q) {
  const out = q?.details?.currencyOut, input = q?.details?.currencyIn;
  const outAmount = units(out?.amount), outDecimals = Number(out?.currency?.decimals);
  if (outAmount === null || !Number.isInteger(outDecimals)) throw fail('invalid_quote', 'Relay returned a quote without an amount. Try again.');
  const fees = [feeRow('Relay fee', q?.fees?.relayer), feeRow('Network fee', q?.fees?.gas), feeRow('App fee', q?.fees?.app)]
    .filter((row, i) => row && (i < 2 || row.amount > 0n));
  const seconds = Number(q?.details?.timeEstimate);
  return {
    outAmount, outDecimals, outSymbol: String(out.currency.symbol ?? '').slice(0, 12), outUsd: money(out.amountUsd),
    minAmount: units(out.minimumAmount), inAmount: units(input?.amount), inUsd: money(input?.amountUsd),
    seconds: Number.isFinite(seconds) && seconds >= 0 ? seconds : null, fees,
  };
}

export function timeText(seconds) {
  if (seconds === null || seconds === undefined) return '—';
  if (seconds < 60) return '~' + Math.max(1, Math.round(seconds)) + ' sec';
  return '~' + Math.round(seconds / 60) + ' min';
}

export const usdText = v => { const n = Number(v); return v === null || !Number.isFinite(n) ? '' : n > 0 && n < 0.01 ? '<$0.01' : '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

/// A quote is executed only if it is exactly what the page asked for: this wallet, these chains, native coin in and
/// out, this amount, and nothing but transactions from this wallet on the source chain. Anything else stops here.
export function checkQuote(q, { owner, from, to, amountWei }) {
  const d = q?.details, bad = why => fail('quote_mismatch', 'The quote does not match this bridge (' + why + '). Nothing was sent. Get a new quote.');
  if (!Array.isArray(q?.steps) || !q.steps.length) throw bad('no steps');
  if (!same(d?.sender, owner) || !same(d?.recipient, owner)) throw bad('recipient is not your wallet');
  if (Number(d?.currencyIn?.currency?.chainId) !== Number(from) || Number(d?.currencyOut?.currency?.chainId) !== Number(to)) throw bad('chains differ');
  if (lower(d?.currencyIn?.currency?.address) !== NATIVE || lower(d?.currencyOut?.currency?.address) !== NATIVE) throw bad('not the native coin');
  if (units(d?.currencyIn?.amount) !== BigInt(amountWei)) throw bad('amount differs');
  let transactions = 0;
  for (const step of q.steps) {
    if (step?.kind !== 'transaction') throw fail('unsupported_step', 'This route needs a signature step this page does not handle. Nothing was sent.');
    for (const item of Array.isArray(step.items) ? step.items : []) {
      const data = item?.data;
      if (!data) continue;
      if (Number(data.chainId) !== Number(from)) throw bad('a step is on another chain');
      if (data.from != null && !same(data.from, owner)) throw bad('a step is from another wallet');
      if (units(String(data.value ?? '0')) === null || BigInt(data.value ?? 0) > BigInt(amountWei)) throw bad('a step sends more than the amount');
      transactions++;
    }
  }
  if (transactions !== 1) throw fail('unsupported_step', 'This route needs ' + transactions + ' transactions; this page sends exactly one. Nothing was sent.');
  return q;
}

/// True when a fresh quote pays out less than the one on screen by more than `bps` (default 1%).
export function quoteWorse(shownOut, freshOut, bps = 100n) {
  const shown = BigInt(shownOut), fresh = BigInt(freshOut);
  return fresh < shown && (shown - fresh) * 10000n > shown * BigInt(bps);
}

function causes(error) {
  const out = [], seen = new Set();
  for (let n = error; n && typeof n === 'object' && !seen.has(n) && out.length < 12; n = n.cause || n.error || n.data?.originalError) { seen.add(n); out.push(n); }
  return out;
}

// Wallet answers that mean the request was turned down before anything was broadcast: the user declined (4001), the
// account or method is not authorized for this site (4100, 4200), or the wallet rejected the request itself
// (-32601 unknown method, -32602 invalid parameters, which is how MetaMask Mobile reports a missing permitted account).
const NOT_SENT_CODES = new Set([4001, 4100, 4200, -32601, -32602]);

/// The wallet's own words. `headline` is the site's reading of the failure; `raw` is the original text from the
/// wallet or network at the bottom of the cause chain, with its code, for the page to show as-is.
export function errorLines(error) {
  const list = causes(error);
  const text = n => [n?.shortMessage, n?.message, n?.details].find(v => typeof v === 'string' && v.trim()) ?? '';
  const headline = (text(list[0]) || 'The request did not complete.').trim().slice(0, 400);
  const origin = [...list].reverse().find(n => text(n));
  const codes = list.map(n => n?.code).filter(c => typeof c === 'number' || (typeof c === 'string' && /^-?\d+$/.test(c))).map(Number);
  const code = codes.length ? codes[codes.length - 1] : null;
  const raw = origin ? text(origin).trim().slice(0, 400) : '';
  return { headline, raw, code, rejected: codes.includes(4001), notSent: codes.some(c => NOT_SENT_CODES.has(c)) };
}

function withTimeout(promise, ms, message) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(fail('wallet_timeout', message)), ms); })]).finally(() => clearTimeout(timer));
}

/// Before any send: make sure the wallet shares THIS account with the site on the source chain.
/// MetaMask Mobile keeps permissions per network; a site with no permitted account on the chain it just switched to
/// gets "Invalid parameters: must provide an Ethereum address" on eth_sendTransaction. Asking for accounts on that
/// chain first opens the wallet's own permission prompt instead (it answers at once, silently, when already allowed).
/// Errors from the wallet pass through untouched so the page can show its text.
export async function permitSourceChain(provider, { owner, chainId, chainName = 'this chain', onStatus = () => {}, timeoutMs = 90_000 } = {}) {
  if (!provider?.request) throw fail('wallet_disconnected', 'Connect your wallet.');
  const has = list => Array.isArray(list) && list.some(a => same(a, owner));
  const read = () => provider.request({ method: 'eth_accounts' }).catch(() => []);
  const late = 'Your wallet did not answer the account request for ' + chainName + '. Open your wallet, approve QHooks there, then tap Bridge again.';
  onStatus('Checking your wallet’s permission for ' + chainName + '…');
  let accounts = await withTimeout(provider.request({ method: 'eth_requestAccounts' }), timeoutMs, late);
  if (!has(accounts)) {
    // Some wallets answer with the accounts already shared; the explicit permission request lets the user add this one.
    try { await withTimeout(provider.request({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] }), timeoutMs, late); }
    catch (error) { if (Number(error?.code) === 4001 || error?.code === 'wallet_timeout') throw error; /* Unsupported method: fall through to the read. */ }
    accounts = await read();
  }
  if (!has(accounts)) throw fail('account_not_permitted', 'Your wallet has not shared ' + shortAddress(owner) + ' with QHooks on ' + chainName + '. In your wallet, open this site’s permissions, allow this account on ' + chainName + ', then tap Bridge again.');
  const actual = await provider.request({ method: 'eth_chainId' });
  let on; try { on = BigInt(actual); } catch { on = -1n; }
  if (on !== BigInt(chainId)) throw fail('wrong_chain', 'Your wallet is not on ' + chainName + '. Switch to ' + chainName + ' in your wallet, then tap Bridge again.');
  return accounts;
}
