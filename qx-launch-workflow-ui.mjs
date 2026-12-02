// Presentation-only entry points. Existing quick-launch handlers own all state.
const byId = id => document.getElementById(id);
const customize = byId('cr5-customize');
const kits = byId('cr5-open-kits');
const pools = byId('cr5-open-pools');
const back = byId('cr5-back-settings');
const review = byId('cr5-review-launch');
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function revealCustomize() {
  if (!customize) return;
  customize.open = true;
  const advanced = byId('qq-adv');
  if (advanced && !advanced.hidden) advanced.open = true;
  byId('cr5-pools-title')?.focus({preventScroll: true});
  customize.scrollIntoView({behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start'});
}
kits?.addEventListener('click', () => {
  const existing = byId('qq-option-anti');
  if (existing && !existing.hidden && !existing.disabled) {
    existing.click();
    const title = byId('qq-sheet-title-anti');
    if (title) title.textContent = 'Launch kits & anti-snipe';
    const sheet = byId('qq-sheet-anti');
    if (sheet?.open) {
      // The original sheet restores the chip; this entry restores its own trigger.
      sheet.addEventListener('close', () => kits.focus({preventScroll: true}), {once: true});
    }
    return;
  }
  if (existing?.disabled) return;
  revealCustomize();
});
pools?.addEventListener('click', revealCustomize);
back?.addEventListener('click', () => {
  pools?.focus({preventScroll: true});
  byId('qq-options-title')?.scrollIntoView({behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start'});
});
review?.addEventListener('click', () => {
  if (byId('qq-quick')?.hidden) return;
  const title = byId('qq-launch-title');
  title?.setAttribute('tabindex', '-1');
  title?.focus({preventScroll: true});
  title?.scrollIntoView({behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start'});
});
customize?.addEventListener('toggle', () => pools?.setAttribute('aria-expanded', String(customize.open)));
