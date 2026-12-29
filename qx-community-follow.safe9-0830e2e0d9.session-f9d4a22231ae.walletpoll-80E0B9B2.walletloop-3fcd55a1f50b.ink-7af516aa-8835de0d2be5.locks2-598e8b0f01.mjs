// The follow list for the separate pages. The app loads qx-community-following.mjs and brings its own session.
import {communityFollowing} from './qx-community-following.locks2-c8b53aebc6.mjs';
export * from './qx-community-following.locks2-c8b53aebc6.mjs';
// The canonical session reader checks the currently selected wallet. Loading a
// public page never signs or changes a follow; migration runs only with sign-in.
const session = () => import("/qx-board-session.safe9-70a45ed72d.session-5214ef30ec28.walletpoll-6D43182F.walletloop-daecff36e8ff.ink-7af516aa-a9654deb7867.locks2-598e8b0f01.mjs");
if (globalThis.window && globalThis.document && !communityFollowing.configured()) {
 communityFollowing.configure(() => null, {fallback: true, signIn: async () => (await session()).signIn()});
 queueMicrotask(() => void session().then(auth => {
  communityFollowing.configure(() => auth.boardSession(), {fallback: true, signIn: () => auth.signIn()});
  return communityFollowing.refresh();
 }).catch(() => {}));
}
