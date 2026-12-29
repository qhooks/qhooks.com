// The follow list for the separate pages. The app loads qx-community-following.mjs and brings its own session.
import {communityFollowing} from './qx-community-following.locks2-c8b53aebc6.mjs';
export * from './qx-community-following.locks2-c8b53aebc6.mjs';
// The canonical session reader checks the currently selected wallet. Loading a
// public page never signs or changes a follow; migration runs only with sign-in.
const session = () => import("/qx-board-session.session-7a5aa99ae00f.walletpoll-B361E14E.walletloop-c559fb7fb0e2.ink-7af516aa-f2453d3a8c9e.locks2-598e8b0f01.mjs");
if (globalThis.window && globalThis.document && !communityFollowing.configured()) {
 communityFollowing.configure(() => null, {fallback: true, signIn: async () => (await session()).signIn()});
 queueMicrotask(() => void session().then(auth => {
  communityFollowing.configure(() => auth.boardSession(), {fallback: true, signIn: () => auth.signIn()});
  return communityFollowing.refresh();
 }).catch(() => {}));
}
