// Page-scoped compatibility export for the tree-shaken SDK authorization hook.
// Uses the SAME vendored SDK context, user signer and wallet proxy as the site.
import {React} from './sdk-bridge.mjs';
import {b as useSignWithUserSigner} from '/privy/chunk-OCMYB3HU.js';
import {userSignerMessage} from './q1.mjs';
export function useAuthorizationSignature() {
  const {signWithUserSigner} = useSignWithUserSigner();
  return React.useMemo(() => ({async generateAuthorizationSignature(payload) {
    const {signature} = await signWithUserSigner({message: userSignerMessage(payload)});
    return {signature};
  }}), [signWithUserSigner]);
}
