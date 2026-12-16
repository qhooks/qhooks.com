// QCaster "Make art" card (Claude, 2026-11-28). Opens in Ask when qcaster-art-intent.mjs reads an art request; no
// /api/qcaster call and no Workers AI. Payment is the launcher's own Texel code (/new/js/texel-art.js is the eco
// app/js/texel-art.js byte for byte): Texel's 402 gives the price before any signature, the person's wallet signs one
// EIP-3009 USDG authorization per image on Robinhood Chain, and /api/texel/outputs only forwards it. QHooks never pays,
// never signs and never holds the payment. Wording matches #/launch.
import {h, button} from '/qx-a/components.mjs';
import {getWalletHub} from "/wallet-hub.safe9-80a4cfcd97.session-7cfaf673e279.walletloop-4be472de037d.ink-7af516aa-b5514b5644e3.mjs";

const SRC = '/new/js/texel-art.js', RH = 4663;
let loading = null;
export function loadTexel(w = window, d = document) {
 if (w.QHTexelArt) return Promise.resolve(w.QHTexelArt);
 return loading ||= new Promise((ok, no) => {
  const s = d.createElement('script'); s.src = SRC; s.async = true;
  s.onload = () => w.QHTexelArt ? ok(w.QHTexelArt) : no(Error('missing'));
  s.onerror = () => { loading = null; no(Error('missing')); };
  d.head.append(s);
 });
}
const stop = text => Object.assign(Error(text), {stop: true});

export function texelCard(intent, {hub = getWalletHub(window), go = href => location.assign(href)} = {}) {
 const a = {style: intent.style || 'logo', count: intent.count || 1, prompt: '', edited: false, micros: 0, priceErr: '', short: false, step: '', err: '', images: [], A: null};
 const prompt = h('textarea', {class: 'qc-tx__in', rows: '2', maxlength: '600', placeholder: 'What should the image show?', 'aria-label': 'What should the image show?'});
 prompt.addEventListener('input', () => { a.prompt = prompt.value; a.edited = true; draw(); });
 const styles = h('div', {class: 'qc-tx__pills', role: 'group', 'aria-label': 'Art style'});
 const counts = h('div', {class: 'qc-tx__pills', role: 'group', 'aria-label': 'Images'});
 const price = h('p', {class: 'qc-tx__price'}), need = h('p', {class: 'qc-tx__need', hidden: true}, 'Needs a little USDG on Robinhood Chain');
 const make = button('Make 1 image', {onclick: () => void run()}); make.classList.add('qc-tx__go');
 const err = h('p', {class: 'qc-tx__err', role: 'alert', hidden: true});
 const shots = h('div', {class: 'qc-tx__shots', 'aria-live': 'polite'});
 const el = h('div', {class: 'qc-tx', role: 'group', 'aria-label': 'Make art'},
  h('p', {class: 'qc-tx__h'}, 'Make art'), prompt, styles,
  h('div', {class: 'qc-tx__row'}, h('span', {class: 'qc-tx__lab'}, 'Images'), counts),
  price, need, make, err, shots,
  h('p', {class: 'qc-tx__note'}, 'Made by Texel. Your wallet pays Texel directly; QHooks never holds the payment.'));

 function fill() { if (!a.edited && a.A) { a.prompt = a.A.prompt(intent.prompt, a.style); prompt.value = a.prompt; } }
 function pill(label, on, onclick, extra = '') { const b = h('button', {type: 'button', class: 'qc-chip qc-tx__pill' + extra + (on ? ' is-on' : ''), 'aria-pressed': String(on), onclick}, label); return b; }
 function draw() {
  const A = a.A;
  styles.replaceChildren(...(A ? A.STYLES : []).map(([id, label]) => pill(label, a.style === id, () => { a.style = id; fill(); draw(); }, '')));
  counts.replaceChildren(...[1, 2, 3, 4].map(n => pill(String(n), a.count === n, () => { a.count = n; a.short = false; draw(); balance(); }, ' qc-tx__n')));
  price.className = 'qc-tx__price' + (a.priceErr ? ' is-bad' : a.micros ? '' : ' is-ph');
  price.replaceChildren(...(a.micros ? [A.priceLine(a.micros, a.count)] : a.priceErr ? [a.priceErr + ' ', h('button', {type: 'button', class: 'qc-tx__link', onclick: () => void quote()}, 'Retry')] : ['Reading the price']));
  need.hidden = !a.short;
  make.textContent = a.step || ('Make ' + a.count + (a.count > 1 ? ' images' : ' image'));
  make.disabled = !!a.step || !a.micros || !String(a.prompt).trim();
  make.classList.toggle('is-busy', !!a.step);
  err.hidden = !a.err; err.textContent = a.err;
 }
 async function quote() {
  if (!a.A) { try { a.A = await loadTexel(); fill(); } catch { a.priceErr = 'Texel\'s price is unavailable right now.'; draw(); return; } }
  a.priceErr = ''; a.micros = 0; draw();
  try { const p = await a.A.quote(a.prompt || a.A.prompt(intent.prompt, a.style)); a.micros = p.micros; draw(); balance(); }
  catch (e) { a.priceErr = (e && e.stop && e.message) || 'Texel\'s price is unavailable right now.'; draw(); }
 }
 async function balance() {
  const c = hub.snapshot?.().current; if (!c || !a.micros) return;
  try { const b = await a.A.usdg(c.owner); a.short = b < BigInt(a.micros * a.count); draw(); } catch {}
 }
 // Same steps and words as artGo on #/launch.
 async function run() {
  const A = a.A; if (a.step || !a.micros) return;
  const n = a.count, shown = a.micros;
  a.err = ''; a.step = 'Connect your wallet'; draw();
  try {
   let c = hub.snapshot?.().current;
   if (!c) { hub.open?.(); throw stop('Connect a wallet to make art.'); }
   a.step = 'Checking'; draw();
   if (c.chainId !== RH && hub.switchChain) c = await hub.switchChain(RH) || c;
   const fresh = await A.quote(a.prompt); a.micros = fresh.micros;
   if (fresh.micros > shown) throw stop('Texel\'s price is now ' + A.priceLine(fresh.micros, n).replace(/^About /, 'about ') + '. Check it, then tap again.');
   const bal = await A.usdg(c.owner).catch(() => null);
   if (bal !== null && bal < BigInt(fresh.micros * n)) { a.short = true; throw stop(''); }
   a.short = false; a.images = []; shots.replaceChildren();
   const r = await A.make({prompt: a.prompt, provider: c.entry.provider, from: c.owner, count: n, quote: fresh, on: (st, d) => {
    if (st === 'sign') a.step = d.n > 1 ? 'Sign ' + d.i + ' of ' + d.n + ' in your wallet' : 'Sign in your wallet';
    else if (st === 'sent') a.step = 'Making your art';
    else if (st === 'image') { a.images.push(d); shots.append(shot(d, a.images.length)); }
    draw();
   }});
   a.step = ''; if (r.failed) a.err = r.failed + (r.failed > 1 ? ' images' : ' image') + ' did not come back.';
  } catch (e) { a.step = ''; a.err = e && e.stop ? e.message : A.reason(e); }
  draw();
 }
 function shot(im, i) {
  const status = h('p', {class: 'qc-tx__s', role: 'status'});
  const use = button('Use for a launch', {size: 'sm', onclick: () => {
   if (!a.A.handoff(im.src)) { status.textContent = 'This image could not be handed over. Save it, then add it on the launch page.'; return; }
   go('/#/launch');
  }});
  const save = button('Save image', {kind: 'secondary', size: 'sm', onclick: () => {
   const url = URL.createObjectURL(a.A.blob(im.src)), ext = (/^data:image\/(\w+)/.exec(im.src) || [])[1] || 'png';
   const link = h('a', {href: url, download: 'qhooks-art-' + i + '.' + (ext === 'jpeg' ? 'jpg' : ext), hidden: true}); document.body.append(link); link.click(); link.remove();
   setTimeout(() => URL.revokeObjectURL(url), 30000);
  }});
  return h('figure', {class: 'qc-tx__shot'}, h('img', {src: im.src, alt: 'Image ' + i + ' from Texel'}), h('figcaption', {class: 'qc-tx__acts'}, use, save), status);
 }
 let seen = false; const off = hub.subscribe?.(() => { if (el.isConnected) seen = true; else if (seen) { off?.(); return; } if (a.A && a.micros) balance(); });
 const ready = quote();
 draw();
 return {el, ready, state: a};
}
