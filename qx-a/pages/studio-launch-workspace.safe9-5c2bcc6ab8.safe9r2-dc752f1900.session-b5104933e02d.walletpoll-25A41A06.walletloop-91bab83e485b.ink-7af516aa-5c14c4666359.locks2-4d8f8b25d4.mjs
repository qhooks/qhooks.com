// Launch workspace on System A. crypto-product-ui.mjs builds the step strip and the draft preview; this lays them out
// like the Expert Studio and marks finished steps on the strip as the person moves through it.
import { bootStudio } from "/qx-a/pages/studio-common.safe9-96c1bc3c44.safe9r2-5951b8866d.session-a7b1fcb335e1.walletpoll-9A0583D7.walletloop-7b8d511a2719.ink-7af516aa-44c2ba74d375.locks2-da28bb8cef.mjs";
bootStudio({ active: 'launch' });
const paint = () => {
  const steps = [...document.querySelectorAll('.studio-steps .studio-step')];
  const cur = steps.findIndex((b) => b.getAttribute('aria-current') === 'step');
  steps.forEach((b, i) => b.classList.toggle('is-done', cur > -1 && i < cur));
};
new MutationObserver(paint).observe(document.getElementById('launch-workspace'), { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
paint();
