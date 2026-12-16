// Wrapper owned by QHooks. public/privy/entry.js remains generated SDK output.
import {clearIdentity, identityOwners} from './qx-signout.mjs';
import {installAuthSheets} from './qx-auth-sheets.mjs';
export async function loadPrivySession(load = () => import('/privy/entry.ink-7af516aa-a75b10f2a4d5.js'), target = globalThis) {
  const module = await load();
  return {mountPrivy: options => mountSession(module.mountPrivy, options, target)};
}
export function mountSession(mount, options, target = globalThis) {
  const d = target.document, refreshLayout = installAuthSheets(target);
  let sdk, disposed = false, generation = 0, state = {}, switching = false;
  function start() {
    state = {};
    const epoch = ++generation;
    sdk = mount({...options, onState(next) {if (!disposed && epoch === generation) {state = next; options.onState(next);}},
      onWallet(wallet) {if (!disposed && epoch === generation) options.onWallet(wallet);},
      onPhone(wallet) {if (!disposed && epoch === generation) options.onPhone?.(wallet);}});
  }
  async function differentEmail() {
    if (switching || disposed) return;
    switching = true;
    const owned = identityOwners(target, state.wallets || []);
    try {
      if (state.authenticated) {await sdk.logout(); clearIdentity(target, owned); target.dispatchEvent(new target.Event('qhooks:session-ended'));}
      // Remount resets Privy's email/code draft through its public lifecycle API.
      generation++; sdk.dispose(); start();
      if (!state.ready) await new Promise((resolve, reject) => {
        let stop, timer;
        timer = target.setTimeout(() => {stop?.(); reject(Error('Sign-in took too long. Try again.'));}, 30000);
        stop = sdk.subscribe(next => {if (next?.ready) {target.clearTimeout(timer); resolve(); queueMicrotask(() => stop?.());}});
      });
      sdk.login(['email']);
    } catch (error) {options.onError?.(error?.message || 'Could not switch email. Try again.');}
    finally {switching = false;}
  }
  function emailControl() {
    if (disposed) return;
    refreshLayout();
    // Privy portals render outside our container. Limit the addition to its own dialog.
    const modal = d.querySelector('#privy-modal-content, #privy-dialog, [data-privy-dialog]');
    if (!modal || !modal.querySelector('input[type="email"], input[autocomplete="one-time-code"], input[inputmode="numeric"]') || modal.querySelector('[data-qhooks-different-email]')) return;
    const button = d.createElement('button'); button.type = 'button'; button.textContent = 'Use a different email';
    button.dataset.qhooksDifferentEmail = '1'; button.style.cssText = 'display:block;min-height:44px;margin:8px auto;padding:8px 16px;background:transparent;color:inherit;border:1px solid currentColor;border-radius:6px;font:inherit;font-style:normal;cursor:pointer';
    button.addEventListener('click', () => {void differentEmail();}); (/^(DIV|FORM|SECTION)$/.test(modal.firstElementChild?.tagName || '') ? modal.firstElementChild : modal).append(button);
  }
  start();
  const observer = target.MutationObserver ? new target.MutationObserver(emailControl) : null;
  observer?.observe(d.body, {childList: true, subtree: true}); emailControl();
  return new Proxy({}, {get(_, key) {
    if (key === 'differentEmail') return differentEmail;
    if (key === 'dispose') return () => {disposed = true; generation++; observer?.disconnect(); sdk.dispose();};
    const value = sdk[key]; return typeof value === 'function' ? value.bind(sdk) : value;
  }});
}
