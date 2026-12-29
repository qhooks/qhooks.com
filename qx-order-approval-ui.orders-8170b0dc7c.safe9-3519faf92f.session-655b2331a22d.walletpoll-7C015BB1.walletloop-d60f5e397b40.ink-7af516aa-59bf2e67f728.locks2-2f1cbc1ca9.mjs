import {getWalletHub} from "/wallet-hub.mjs";
import {orderApprovalState, enableOrderTrading, checkOrderApproval, restoreOrderApproval} from "/qx-order-approval.locks2-114102eab7.mjs";
import {connectedAddress} from "/qx-chain.locks2-da3676d6b7.mjs";
import {tradePrefs, setTradePrefs} from './qx-trade-prefs.mjs';
import {orderErrorText} from './qx-order-errors.ink-7af516aa-ed38e6c9086d.locks2-99c867dd41.mjs';
export function orderApprovalControl({
  chainId,
  token,
  symbol,
  requiredAmount = () => 1n,
  openOrders,
  onChange = () => {},
  onStatus = () => {},
  document: doc = globalThis.document
}) {
  const box = doc.createElement('section');
  box.className = 'qpo-approval';
  box.setAttribute('aria-label', 'Trading access for ' + symbol);
  const note = doc.createElement('p'),
    button = doc.createElement('button'),
    details = doc.createElement('details'),
    summary = doc.createElement('summary'),
    label = doc.createElement('label'),
    select = doc.createElement('select');
  note.className = 'qpo-note';
  button.type = 'button';
  button.className = 'qpo-btn';
  summary.textContent = 'Trading approvals';
  label.textContent = 'Approval mode';
  select.setAttribute('aria-label', 'Order approval mode');
  for (const [value, text] of [
    ['once', 'Once per token'],
    ['bounded', 'Bounded per order']
  ]) {
    const option = doc.createElement('option');
    option.value = value;
    option.textContent = text;
    select.append(option);
  }
  label.append(select);
  details.append(summary, label);
  box.append(note, button, details);
  let state = null,
    busy = false,
    reading = false,
    disposed = false,
    revision = 0,
    problem = '';
  const read = () => ({
    ready:
      !disposed &&
      !busy &&
      !reading &&
      !state?.pending &&
      (tradePrefs(connectedAddress()).orderApproval === 'bounded' || !!state?.enabled),
    pending: state?.pending,
    busy,
    mode: tradePrefs(connectedAddress()).orderApproval
  });
  function paint() {
    if (disposed) return;
    const owner = connectedAddress(),
      mode = tradePrefs(owner).orderApproval;
    select.value = mode;
    select.disabled = busy || !owner;
    const restore = !!state?.short;
    button.hidden = !state?.pending && !restore && (mode === 'bounded' || !!state?.enabled);
    button.disabled = busy || reading || !owner;
    button.textContent = busy
      ? 'Confirming…'
      : reading
        ? 'Checking trading access…'
        : state?.pending
          ? 'Check confirmation'
          : problem
            ? 'Refresh trading access'
            : restore
              ? 'Restore permission'
              : 'Enable trading for ' + symbol;
    note.textContent =
      problem ||
      (state?.pending
        ? 'An approval is still confirming. Check its confirmation before placing another order.'
        : !owner
          ? 'Connect your wallet to check trading access.'
          : restore
            ? 'Your open orders need more spending permission than they have now, so they cannot fill.'
            : mode === 'bounded'
              ? 'Approvals stay bounded to your current open orders. Your next order replaces any existing unlimited approval.'
              : state?.enabled
                ? 'Trading enabled for ' + symbol + '. Each signed order sets its own amount and expiry.'
                : 'One-time Permit2 approval for ' +
                  symbol +
                  ' with no token limit. Each signed order sets its own amount and expiry.');
    onChange(read());
  }
  async function refresh() {
    if (disposed || busy) return;
    const mine = ++revision,
      owner = connectedAddress();
    state = null;
    problem = '';
    reading = !!owner;
    paint();
    if (!owner) return;
    try {
      const amount = await requiredAmount();
      const value = await orderApprovalState(chainId, token, owner, amount, openOrders);
      if (disposed || mine !== revision || owner !== connectedAddress()) return;
      state = value;
    } catch {
      if (!disposed && mine === revision) problem = 'Trading access is refreshing. Try again.';
    } finally {
      if (!disposed && mine === revision) {
        reading = false;
        paint();
      }
    }
  }
  button.addEventListener('click', async () => {
    if (busy || reading || disposed) return;
    if (problem) {
      await refresh();
      return;
    }
    const mine = revision,
      owner = connectedAddress(),
      pending = !!state?.pending,
      restore = !pending && !!state?.short;
    const alive = () => {
      const dialog = box.closest?.('dialog');
      if (
        disposed ||
        mine !== revision ||
        owner !== connectedAddress() ||
        box.isConnected === false ||
        (dialog && !dialog.open)
      )
        throw Error('This trading access ticket closed or changed. Reopen it to continue.');
    };
    const status = (text) => {
      if (!disposed && mine === revision && owner === connectedAddress()) onStatus(text);
    };
    busy = true;
    paint();
    try {
      alive();
      if (restore) await restoreOrderApproval(chainId, token, openOrders, status, alive);
      else if (pending) await checkOrderApproval(chainId, token, status, alive, await requiredAmount());
      else await enableOrderTrading(chainId, token, status, alive, await requiredAmount(), openOrders);
    } catch (error) {
      if (!disposed && mine === revision) status(orderErrorText(error));
    } finally {
      busy = false;
      if (!disposed) await refresh();
    }
  });
  select.addEventListener('change', () => {
    const owner = connectedAddress();
    if (owner) {
      setTradePrefs(owner, {orderApproval: select.value});
      void refresh();
    }
  });
  const changed = () => {
    void refresh();
  };
  window.addEventListener('qhooks:trade-prefs', changed);
  const unsubscribe = getWalletHub(window).subscribe(changed);
  void refresh();
  return {
    element: box,
    get disposed() {
      return disposed;
    },
    get ready() {
      return read().ready;
    },
    get pending() {
      return state?.pending;
    },
    refresh,
    dispose() {
      disposed = true;
      revision++;
      window.removeEventListener('qhooks:trade-prefs', changed);
      unsubscribe?.();
    }
  };
}
