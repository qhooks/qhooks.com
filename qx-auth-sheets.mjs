// Shared layout for sign-in/account sheets. Keep the app's fixed navigation
// underneath them and reserve its measured height in the scrollable content.
export const AUTH_NAV_SELECTOR = '.q-bottom-nav, .qa-tabbar, .qxt-mnav';
export const AUTH_SHEET_CSS = `
:root { --qh-auth-safe-bottom: env(safe-area-inset-bottom, 0px); }
.wc-scrim, #qhc-dialog { z-index: 1000000 !important; }
#privy-dialog, #headlessui-portal-root:has(#privy-dialog), [data-qhooks-auth-layer="privy"] { z-index: 1000001 !important; }
#headlessui-portal-root:has(#privy-dialog), [data-qhooks-auth-layer="privy"] { position: relative; }
#privy-modal-content[data-qhooks-standalone-auth] {
  position: fixed; inset: auto 0 0; z-index: 1000001 !important;
  box-sizing: border-box; max-height: calc(100dvh - 16px); overflow-y: auto;
  background: var(--privy-color-background, var(--s1, var(--qa-slab-a, #151b18)));
  color: var(--privy-color-foreground, var(--tx, var(--qa-tx, #f1eee3)));
  padding: 16px; border-radius: 12px 12px 0 0;
}
@media (max-width: 767px) {
  .wc-sheet, #qhc-dialog, #qhc-dialog > .qx-overlay-content,
  #privy-modal-content > div:first-child, #privy-modal-content[data-qhooks-standalone-auth] {
    padding-bottom: calc(16px + var(--qh-auth-nav-height, 60px) + env(safe-area-inset-bottom, 0px)) !important;
    scroll-padding-bottom: calc(16px + var(--qh-auth-nav-height, 60px) + env(safe-area-inset-bottom, 0px));
    box-sizing: border-box;
  }
  #qhc-dialog:has(> .qx-overlay-content) { padding-bottom: 0 !important; }
  .wc-sheet, #privy-modal-content {
    max-height: calc(var(--tg-height, 100dvh) - var(--tg-top, 0px) - 16px) !important;
    overflow-y: auto;
  }
}
`;
const installed = new WeakMap();
export function bottomNavHeight(target) {
  const viewport = target.innerHeight || target.document.documentElement.clientHeight || 0;
  let height = 0;
  for (const nav of target.document.querySelectorAll(AUTH_NAV_SELECTOR)) {
    if (!nav.getBoundingClientRect || !target.getComputedStyle) continue;
    const style = target.getComputedStyle(nav), rect = nav.getBoundingClientRect();
    if (style.display === 'none' || style.visibility === 'hidden' || !['fixed', 'sticky'].includes(style.position)) continue;
    if (rect.width > 0 && rect.height > 0 && rect.top >= viewport / 2 && rect.top < viewport) height = Math.max(height, Math.ceil(viewport - rect.top));
  }
  return height;
}
export function installAuthSheets(target = globalThis) {
  const d = target.document;
  if (installed.has(d)) return installed.get(d);
  const style = d.createElement('style'); style.id = 'qhooks-auth-sheet-layout'; style.textContent = AUTH_SHEET_CSS; d.head.appendChild(style);
  let previous = -1;
  const refresh = () => {
    const height = bottomNavHeight(target);
    if (height !== previous) {previous = height; d.documentElement.style.setProperty('--qh-auth-nav-height', height + 'px');}
    const modal = d.getElementById('privy-modal-content');
    if (!modal) return;
    const dialog = modal.closest('#privy-dialog');
    if (!dialog && !modal.hasAttribute('data-qhooks-standalone-auth')) modal.setAttribute('data-qhooks-standalone-auth', '');
    const portal = modal.closest('#headlessui-portal-root') || modal.closest('[data-headlessui-portal]');
    if (portal && !portal.hasAttribute('data-qhooks-auth-layer')) portal.setAttribute('data-qhooks-auth-layer', 'privy');
  };
  // Nav mounts after the app boot; Telegram/rotation can change its safe area.
  // Compare before writes so our own style updates cannot trigger a loop.
  const observer = target.MutationObserver ? new target.MutationObserver(refresh) : null;
  observer?.observe(d.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style']});
  target.addEventListener('resize', refresh); target.addEventListener('orientationchange', refresh);
  target.visualViewport?.addEventListener('resize', refresh);
  d.addEventListener('click', refresh, true);
  installed.set(d, refresh); refresh();
  return refresh;
}
