export const FIXED_DESTINATION = '9o2x8Nibm1BfFV8VzigqWL4QoSHZrTJyFWqmjSendifQ';
export function solanaWallet(user) {
  return user?.linkedAccounts?.find(a => a.type === 'wallet' && a.chainType === 'solana' && a.walletClientType === 'privy')?.address || null;
}
export function authorizationPayload({csId, appId}, address) {
  if (!/^[a-z0-9]{24}$/.test(csId || '') || typeof appId !== 'string' || !appId || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address || '')) throw Error('Test details or Solana wallet are unavailable. Refresh and try again.');
  return {version: 1, method: 'PUT', url: `https://api.privy.io/v1/condition_sets/${csId}/condition_set_items`, body: [{value: FIXED_DESTINATION}, {value: address}], headers: {'privy-app-id': appId}};
}
// The vendored SDK's generateAuthorizationSignature helper signs canonical JSON
// encoded as UTF-8/base64 with signWithUserSigner. Its export was tree-shaken.
export function canonicalPayload(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalPayload).join(',') + ']';
  return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonicalPayload(value[k])).join(',') + '}';
}
export function userSignerMessage(payload) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(canonicalPayload(payload))));
}
export async function runQ1({info, address, generateAuthorizationSignature, fetchImpl = fetch, now = () => performance.now(), onSigned = () => {}}) {
  const payload = authorizationPayload(info, address), started = now();
  const {signature} = await generateAuthorizationSignature(payload);
  const elapsed = Math.max(0, Math.round(now() - started));
  onSigned(elapsed);
  if (typeof signature !== 'string' || !signature) throw Error('No authorization signature was returned. Try again.');
  const response = await fetchImpl('/api/privy-sol-test/q1', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({items: payload.body, signature})});
  const result = await response.json();
  return {elapsed, result, status: result.status ?? response.status, ok: response.ok && result.ok === true};
}
