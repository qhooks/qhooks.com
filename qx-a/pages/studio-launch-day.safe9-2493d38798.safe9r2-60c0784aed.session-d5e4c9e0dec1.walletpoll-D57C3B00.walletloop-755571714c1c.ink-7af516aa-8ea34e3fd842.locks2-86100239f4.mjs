// QHOOKS launch record on System A: the QHOOKS art opens the page (banner, coin, chain), then the record.
import { bootStudio, QHOOKS_ART } from "/qx-a/pages/studio-common.safe9-96c1bc3c44.safe9r2-5951b8866d.session-a7b1fcb335e1.walletpoll-9A0583D7.walletloop-7b8d511a2719.ink-7af516aa-44c2ba74d375.locks2-da28bb8cef.mjs";
import { h, artStage } from '/qx-a/components.mjs';

bootStudio({ active: 'launch' });
const main = document.getElementById('main');
const stage = artStage({
  banner: QHOOKS_ART.banner, icon: QHOOKS_ART.icon, name: 'QHOOKS', official: true, wide: true,
  meta: [h('span', null, h('span', { class: 'qa-chain-dot', 'aria-hidden': 'true' }), 'Robinhood Chain'), h('span', null, 'Launched Nov 7, 2026')],
});
// the page title stays the record's own heading; the stage name is a label, not a second h1
const sym = stage.el.querySelector('h1.qa-sym');
if (sym) { const p = h('p', { class: 'qa-sym' }); p.append(...sym.childNodes); sym.replaceWith(p); }
main.prepend(h('div', { class: 'qa-bleed qst-day__stage' }, stage.el));
