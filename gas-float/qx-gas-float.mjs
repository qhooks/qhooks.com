import {qrMatrix} from './qr.mjs';
// This encoder is reused from app/js/pnl-card-qr.mjs in the owned crosschain source.
export function floatView(data) {
  if (!data || typeof data.address !== 'string' || !/^0x[0-9a-f]{40}$/i.test(data.address)
    || typeof data.balanceHype !== 'number' || !Number.isFinite(data.balanceHype) || data.balanceHype < 0) throw Error('Invalid float response');
  return {address: data.address, balance: `${data.balanceHype.toLocaleString('en-US', {maximumFractionDigits: 6})} HYPE`,
    low: data.balanceHype < 0.2, href: `ethereum:${data.address}@99901?value=1e18`, modules: qrMatrix(data.address).modules};
}
export function drawQr(svg, modules) {
  const ns = 'http://www.w3.org/2000/svg', size = modules.length + 8;
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  const background = svg.ownerDocument.createElementNS(ns, 'rect');
  background.setAttribute('width', size); background.setAttribute('height', size); background.setAttribute('fill', '#fff');
  const path = svg.ownerDocument.createElementNS(ns, 'path');
  path.setAttribute('fill', '#000'); path.setAttribute('shape-rendering', 'crispEdges');
  path.setAttribute('d', modules.flatMap((row, y) => row.flatMap((dark, x) => dark ? [`M${x+4} ${y+4}h1v1h-1z`] : [])).join(''));
  svg.replaceChildren(background, path); svg.hidden = false; svg.removeAttribute('hidden');
}
export function mountGasFloat(doc, {fetchImpl = fetch, clipboard = globalThis.navigator?.clipboard, setTimer = setTimeout} = {}) {
  const el = id => doc.getElementById(id);
  let address = '', busy = false;
  el('copy').addEventListener('click', async () => {
    if (!address) return;
    try { await clipboard.writeText(address); el('status').textContent = 'Address copied'; }
    catch { el('status').textContent = 'Copy unavailable. Select and copy the address above.'; }
  });
  async function refresh() {
    if (busy) return;
    busy = true;
    el('status').textContent = 'Refreshing';
    try {
      const res = await fetchImpl('/api/gas/float', {cache: 'no-store', signal: AbortSignal.timeout(8000)});
      if (!res.ok) throw Error();
      const view = floatView(await res.json());
      drawQr(el('qr'), view.modules);
      address = view.address;
      el('address').textContent = address;
      el('balance').textContent = view.balance;
      el('warning').hidden = !view.low;
      el('copy').disabled = false;
      el('send').href = view.href;
      el('send').removeAttribute('aria-disabled'); el('send').removeAttribute('tabindex');
      el('status').textContent = 'Balance updated';
    } catch {
      // Do not present an old destination as actionable after a failed refresh.
      address = ''; el('address').textContent = 'Unavailable'; el('balance').textContent = 'Unavailable';
      el('warning').hidden = true; el('qr').setAttribute('hidden', '');
      el('copy').disabled = true; el('send').removeAttribute('href');
      el('send').setAttribute('aria-disabled', 'true'); el('send').setAttribute('tabindex', '-1');
      el('status').textContent = 'Gas float unavailable. Retrying shortly.';
    } finally { busy = false; setTimer(refresh, 30000); }
  }
  void refresh();
  return {refresh};
}
if (typeof document !== 'undefined') mountGasFloat(document);
