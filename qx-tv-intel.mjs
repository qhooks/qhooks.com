// chart-intel (2026-11-28): chart layers for a TradingView chart whose page does not run the terminal's own layer system
// (the main app's #/token page). Same data (/api/terminal/layers, our own index), same legend, same per-viewer toggles
// (localStorage qhooks:chart-layers:v1:<chain>:<wallet|guest>) and the same TradingView drawing as the classic terminal.
// The page keeps drawing its own buys/sells and average entry, so the You chip is not shown here.
import {mountChartLayers} from './qx-chart-layers.mjs';

export const INTEL_LAYERS = Object.freeze(['following', 'calls', 'hooks', 'snipers', 'holders', 'dev', 'smart']);
const CSS = new URL('./qx-tv-intel.css', import.meta.url).href;
const ADDRESS = /^0x[0-9a-f]{40}$/i;
export const intelLayersFor = win => {
  const list = !win?.QHFeatures || win.QHFeatures.on('chartLayers') ? INTEL_LAYERS : ['hooks'];
  return win?.QHFeatures && !win.QHFeatures.on('hookEvents') ? list.filter(id => id !== 'hooks') : list;
};

// `only` in the shared legend does not restrict returned data or drawing. Keep
// those boundaries explicit here, including responses started before a switch.
export function intelResponse(body, allowed) {
  const layers = {};
  for (const id of allowed) if (Array.isArray(body?.layers?.[id])) layers[id] = body.layers[id];
  return {...body, layers};
}

/// Minimal element helper with the attribute shapes qx-chart-layers.mjs uses (class, ariaX, data-x, onclick, hidden).
export function hFor(doc) {
  return function h(tag, attrs = {}, ...kids) {
    const el = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'hidden') el.hidden = true;
      else if (/^aria[A-Z]/.test(k)) el.setAttribute('aria-' + k.slice(4).toLowerCase(), String(v));
      else el.setAttribute(k, String(v));
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : doc.createTextNode(String(kid)));
    return el;
  };
}

/// Tracked wallets from both apps on this origin: the main app's qh-tracked list and the terminal's tracked map.
export function trackedWallets(storage) {
  const out = {};
  try { for (const w of JSON.parse(storage?.getItem('qh-tracked') || '[]')) if (ADDRESS.test(w)) out[w.toLowerCase()] = w.slice(0, 6) + '…' + w.slice(-4); } catch {}
  try { for (const [w, label] of Object.entries(JSON.parse(storage?.getItem('qhooks:terminal:tracked') || '{}'))) if (ADDRESS.test(w)) out[w.toLowerCase()] = String(label || '') || w.slice(0, 6) + '…' + w.slice(-4); } catch {}
  return out;
}

/// view.sel from the page: {chainId, controller} for a QHooks launch, {chainId, token, outside:true} for any other token.
export function selectionOf(sel) {
  if (!sel?.chainId) return null;
  const token = String(sel.token || sel.controller || '');
  if (!token) return null;
  return {chainId: String(sel.chainId), token: sel.chainId === 'solana' ? token : token.toLowerCase(), controller: sel.controller ? String(sel.controller).toLowerCase() : undefined, kind: sel.outside ? 'external' : undefined};
}

export function createTvIntel({host, doc = globalThis.document, win = globalThis, onChange = () => {}, now = Date.now} = {}) {
  if (!host?.isConnected) return null;
  if (!doc.querySelector('link[data-qx-tv-intel]')) { const l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = CSS; l.dataset.qxTvIntel = ''; doc.head.append(l); }
  const wrap = doc.createElement('div'); wrap.className = 'qx-tv-intel'; host.before(wrap);
  const anchor = doc.createElement('div'); anchor.className = 'qx-tv-intel-anchor'; wrap.append(anchor);
  const storage = () => { try { return win.localStorage; } catch { return null; } };
  const owner = () => { if (!intelLayersFor(win).includes('following')) return null; try { const a = win.QHWallet?.address?.(); return a && ADDRESS.test(a) ? a.toLowerCase() : null; } catch { return null; } };
  const fetcher = async (path, init) => {
    const allowed = intelLayersFor(win), url = new URL(path, win.location?.href || 'https://qhooks.com');
    url.searchParams.set('layers', allowed.join(','));
    if (!allowed.includes('following')) { url.searchParams.delete('track'); url.searchParams.delete('wallet'); }
    const response = await (win.fetch || globalThis.fetch).call(win, url.pathname + url.search, init);
    if (!response.ok) return response;
    return new Response(JSON.stringify(intelResponse(await response.json(), intelLayersFor(win))), {status: response.status, headers: {'content-type': 'application/json'}});
  };
  const layers = mountChartLayers({h: hFor(doc), chartElement: anchor, getOwner: owner, onChange, storage, now, only: intelLayersFor(win), fetcher,
    viewportWidth: () => win.innerWidth ?? host.clientWidth});
  let key = '';
  return {
    /// Returns the TradingView overlay ({shapes, ticks}) for this view, and keeps the server read fresh (8 s throttle inside).
    update(view) {
      const selection = selectionOf(view?.sel), bars = view?.bars || [];
      if (!selection || !bars.length) return null;
      const allowed = intelLayersFor(win), tracked = allowed.includes('following') ? trackedWallets(storage()) : {};
      if (!allowed.length || win.QHFeatures && !win.QHFeatures.on('chartPrice')) { layers.clear(); return {shapes: [], ticks: []}; }
      // Snapped window: the read key only changes when the first bar or the minute changes, so the 8 s throttle holds.
      const from = Math.floor(bars[0].time) * 1000, to = Math.ceil(now() / 60000) * 60000;
      const next = selection.chainId + ':' + selection.token;
      if (next !== key) { key = next; layers.clear(); }
      layers.refresh({selection, from, to, tracked});
      for (const id of Object.keys(layers.enabled || {})) if (!allowed.includes(id)) layers.enabled[id] = false;
      wrap.querySelectorAll('[data-layer]').forEach(el => { el.hidden = !allowed.includes(el.dataset.layer); });
      try { return layers.render({selection, data: {meta: {symbol: view.label || ''}, trades: []}, position: null, chart: null, series: null, bars, tf: view.tf, k: view.k || 1, tracked}).tv; } catch { return null; }
    },
    openAt(time) { layers.openAt(time); },
    destroy() { try { layers.clear(); } catch {} wrap.remove(); },
    element: wrap,
  };
}
