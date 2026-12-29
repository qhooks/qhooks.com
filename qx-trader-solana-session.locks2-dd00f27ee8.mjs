import { memberWallet } from './qx-member-wallet.mjs';
const key = (value) => memberWallet(value, { allowBareSolana: true })?.key || null;
const SESSION_KEY = 'qhooks:trader-session:v1';
const messages = {
  sign_in: 'Sign in with this wallet to continue.',
  wrong_origin: 'Open QHooks directly to change your settings.',
  slow_down: 'Too many changes. Try again shortly.',
  own_wallet: 'This is your own wallet.',
  invalid_follow: 'Choose a full wallet address.',
  push_off: 'Web push is off. The site owner must configure push keys.',
  no_subscription: 'Enable web push in this browser, then try again.',
  alerts_unavailable: 'Alert settings are refreshing. Try again shortly.',
  traders_unavailable: 'Trading records are refreshing. Try Refresh.',
  invalid_thesis: 'Keep your thesis to one line, without other addresses or contact details.',
};
export function traderSignInMessage({ wallet, id, origin, issuedAt, expiresAt }) {
  return [
    'QHooks public trading sign-in v1',
    'Domain: ' + new URL(origin).host,
    'Wallet: ' + wallet,
    'Scope: public trading profile, follows and buy alerts',
    'Nonce: ' + id,
    'Issued: ' + new Date(issuedAt).toISOString(),
    'Expires: ' + new Date(expiresAt).toISOString(),
    'Signing allows this browser to manage public trade visibility, follows and alerts for 7 days. It does not ' +
      'authorize trades, transfers or rewards.',
  ].join('\n');
}
export function createTraderSolanaSession({
  getConnection,
  capture,
  fetcher = (...args) => globalThis.fetch(...args),
  storage = () => localStorage,
  now = Date.now,
  origin = () => globalThis.location?.origin || 'https://qhooks.com',
  // Moves follows saved in this browser to the account. The older pages pass it; the app leaves it to them.
  migrate = async () => {},
} = {}) {
  let memory = null;
  const owner = () => key(getConnection()?.owner);
  const valid = (value) =>
    value &&
    value.wallet === owner() &&
    value.wallet?.startsWith('solana:') &&
    /^tp1_[0-9a-f]{64}$/.test(value.token || '') &&
    Number.isFinite(value.expiresAt) &&
    value.expiresAt > now();
  function boardSession() {
    try {
      const saved = JSON.parse(storage().getItem(SESSION_KEY) || 'null');
      if (valid(saved)) return saved;
    } catch {}
    return valid(memory) ? memory : null;
  }
  const authHeaders = () => {
    const session = boardSession();
    return session ? { authorization: 'Bearer ' + session.token } : {};
  };
  async function signIn() {
    const connection = capture();
    await connection.check();
    const wallet = key(connection.owner);
    if (!wallet?.startsWith('solana:')) throw Error('Connect a Solana wallet with message signing.');
    const post = async (path, body) => {
      connection.assertCurrent();
      const response = await fetcher('/api/traders/session' + path, {
          method: 'POST',
          credentials: 'omit',
          redirect: 'error',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
        value = await response.json().catch(() => null);
      await connection.check();
      if (!response.ok) throw Error(messages[value?.error] || 'Trading sign-in did not answer. Try again.');
      return value;
    };
    const challenge = await post('/message', { wallet });
    if (
      challenge?.wallet !== wallet ||
      !/^([0-9a-f]{48})$/.test(challenge?.id || '') ||
      !Number.isFinite(challenge.issuedAt) ||
      Math.abs(challenge.issuedAt - now()) > 300000 ||
      challenge.expiresAt !== challenge.issuedAt + 300000 ||
      challenge.expiresAt <= now() ||
      challenge.message !== traderSignInMessage({ ...challenge, origin: origin() })
    )
      throw Error('The sign-in message did not match this trading profile.');
    const signature = await connection.sign(challenge.message);
    await connection.check();
    const session = await post('', { message: challenge.message, signature });
    if (!valid(session) || session.expiresAt > now() + 7 * 86400000 + 300000)
      throw Error('The sign-in response did not match this wallet.');
    connection.assertCurrent();
    memory = session;
    try {
      storage().setItem(SESSION_KEY, JSON.stringify(session));
    } catch {}
    await migrate(session, {
      storage,
      fetcher,
      now,
      current: () => owner() === wallet,
    }).catch(() => {});
    return session;
  }
  return { boardSession, authHeaders, signIn };
}
