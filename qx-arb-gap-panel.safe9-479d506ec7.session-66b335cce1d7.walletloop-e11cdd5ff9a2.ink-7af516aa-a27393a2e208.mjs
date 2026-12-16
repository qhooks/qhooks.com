// "Arb this gap" panel (QHooks Arb): on a Robinhood token with reviewed routes, checks them in the browser and offers one
// button per gap. Runs through the open executor from the person's own wallet (wallet hub). Approved copy only.
import {getWalletHub} from "/wallet-hub-fresh.safe9-195abb319b.session-474a9853ae08.walletloop-b80e46034cb3.ink-7af516aa-2738cba09389.mjs";
import {loadArbRoutes, createArbClient, fmtEth} from '/qx-arb-open.ink-7af516aa-3819be722564.mjs';
export const ARB_COPY = ['You keep 85% of the gap; 15% buys QHOOKS and burns it.', 'Gaps close fast; the trade cancels itself if the gap is gone.'];
export const ARB_COPY_LIQ = ['You keep 85% of the gap; 15% goes to the QHOOKS floor as liquidity.', 'Gaps close fast; the trade cancels itself if the gap is gone.'];
const mounts = new WeakMap();
export function renderArbList(host, gaps, onRun, busy) {
  const doc = host.ownerDocument, kids = [];
  if (!gaps.length) { const p = doc.createElement('p'); p.className = 'qxa-none'; p.textContent = 'No gaps at this time'; kids.push(p); }
  for (const g of gaps) {
    const row = doc.createElement('div'); row.className = 'qxa-row';
    const t = doc.createElement('span'); t.textContent = 'Gap ' + fmtEth(g.gap) + ' ETH at ' + fmtEth(g.size) + ' ETH in';
    const b = doc.createElement('button'); b.type = 'button'; b.className = 'qtx-mini qa-btn qa-btn--sm qa-btn--primary'; b.textContent = 'Arb this gap'; b.disabled = !!busy; b.addEventListener('click', () => onRun(g));
    row.append(t, b); kids.push(row);
  }
  host.replaceChildren(...kids);
}
export function mountArbGapPanel(anchor, meta, {fetchImpl = globalThis.fetch} = {}) {
  if (!anchor) return;
  const key = meta?.chainId === '4663' && meta?.token ? String(meta.token).toLowerCase() : null, prev = mounts.get(anchor);
  if (prev?.key === key) return;
  prev?.root.remove(); mounts.delete(anchor); if (!key) return;
  const doc = anchor.ownerDocument, root = doc.createElement('section'); root.className = 'qxa-panel'; root.hidden = true; anchor.after(root);
  const rec = {key, root}; mounts.set(anchor, rec);
  loadArbRoutes(fetchImpl).then(async d => {
    const routes = d.routes.filter(r => r.token.toLowerCase() === key);
    if (mounts.get(anchor) !== rec || !routes.length) return;
    const client = createArbClient({chainId: '4663', fetchImpl}), hub = getWalletHub(window);
    const h = doc.createElement('span'); h.className = 'qxa-label'; h.textContent = 'Arb';
    const list = doc.createElement('div'), status = doc.createElement('p'); status.setAttribute('role', 'status'); status.className = 'qxa-status';
    const again = doc.createElement('button'); again.type = 'button'; again.className = 'qa-btn qa-btn--sm qa-btn--secondary qxa-refresh'; again.textContent = 'Refresh';
    let busy = false, gaps = [];
    const say = t => { status.textContent = t; };
    // keep: leave the last result message (after a run) in place instead of the progress text.
    const check = async (keep = false) => { if (busy) return; busy = true; if (!keep) say('Checking…');
      try { gaps = await client.scan(routes, d.executor, {from: hub.snapshot().current?.owner}); if (!keep) say(''); } catch (e) { if (!keep) say(e.message); } busy = false; renderArbList(list, gaps, runOne, busy); };
    const runOne = async g => { const conn = hub.snapshot().current; if (!conn) { hub.open(); return; } if (busy) return; busy = true; renderArbList(list, gaps, runOne, busy);
      try { if (conn.chainId !== '4663') { const c2 = await hub.switchChain('4663'); if (c2?.chainId !== '4663') throw Error('Switch your wallet to Robinhood Chain, then try again.'); }
        const r = await client.run(hub.snapshot().current, d.executor, g, {say});
        say(r.ok ? 'Done: the gap is closed.' : r.ok === false ? 'The gap was gone before it landed; the trade cancelled itself (only gas was spent).' : 'Still pending. Check your wallet activity.');
      } catch (e) { say(/reject|denied|cancel/i.test(e?.message || '') ? 'Cancelled in your wallet. Nothing was sent.' : e.message); }
      busy = false; await check(true); };
    again.addEventListener('click', () => check());
    const more = doc.createElement('a'); more.href = '/arb'; more.className = 'qxa-info'; more.setAttribute('aria-label', 'How QHooks Arb works'); more.textContent = '?';
    const bar = doc.createElement('div'); bar.className = 'qxa-bar'; list.className = 'qxa-list';
    bar.append(h, list, again, more);
    root.append(bar, status); root.hidden = false;
    if (!doc.getElementById('qxa-style')) { const st = doc.createElement('style'); st.id = 'qxa-style'; st.textContent = '.qxa-panel{margin:10px 0;padding:10px 0;border-top:1px solid var(--qa-line,var(--qx-line,#33362f));border-bottom:1px solid var(--qa-line,var(--qx-line,#33362f))}.qxa-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;min-height:40px}.qxa-list:has(.qxa-row){order:5;flex-basis:100%}.qxa-list:has(.qxa-row)~.qxa-refresh{margin-left:auto}.qxa-label{font-weight:760;font-size:14px;letter-spacing:.02em}.qxa-list{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.qxa-none{margin:0;font-size:13.5px;color:var(--qa-tx-2,#9a9c92)}.qxa-row{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:13.5px}.qxa-row>span{flex:1;min-width:0}.qxa-row .qa-btn--primary{flex:none;color:var(--qa-tx-on-gold,#1b1408)}.qxa-refresh{flex:none}.qxa-info{flex:none;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;border:1px solid var(--qa-line,#33362f);color:var(--qa-tx-2,#9a9c92);font-size:13px;font-weight:700;text-decoration:none}.qxa-status{margin:6px 0 0;font-size:13px;overflow-wrap:anywhere}.qxa-status:empty{display:none}'; doc.head.append(st); }
    check();
  }).catch(() => {});
}
