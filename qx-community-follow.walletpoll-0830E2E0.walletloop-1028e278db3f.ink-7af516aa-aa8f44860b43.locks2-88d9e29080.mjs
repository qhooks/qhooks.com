// The follow list for the separate pages. The app loads qx-community-following.mjs and brings its own session.
import {communityFollowing} from './qx-community-following.locks2-c8b53aebc6.mjs';
export * from './qx-community-following.locks2-c8b53aebc6.mjs';
// The canonical session reader checks the currently selected wallet. Loading a
// public page never signs or changes a follow; migration runs only with sign-in.
const session = () => import('./qx-board-session.walletpoll-70A45ED7.walletloop-a11d6fe11b23.ink-7af516aa-95344b8a64d9.locks2-88d9e29080.mjs');
if (globalThis.window && globalThis.document && !communityFollowing.configured()) {
 communityFollowing.configure(() => null, {fallback: true, signIn: async () => (await session()).signIn()});
 queueMicrotask(() => void session().then(auth => {
  communityFollowing.configure(() => auth.boardSession(), {fallback: true, signIn: () => auth.signIn()});
  return communityFollowing.refresh();
 }).catch(() => {}));
}
