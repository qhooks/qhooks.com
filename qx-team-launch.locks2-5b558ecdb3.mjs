// The transaction that launched a coin, from our own record of it. Team shares are worked out from that launch, so a plan saved
// before its launch was written down with it can still find what the first buy delivered.
const NOT_READ = 'Your launch could not be read yet. Nothing was sent. Try again in a minute.';
export async function launchOfCoin(chain, token, fetcher = fetch) {
  try {
    const r = await fetcher('/api/team-buy/launch?' + new URLSearchParams({chain: String(chain), token})), body = await r.json();
    if (r.ok && typeof body?.tx === 'string' && body.tx) return body.tx;
  } catch { /* the same sentence */ }
  throw Object.assign(Error(NOT_READ), {teamMessage: NOT_READ});
}
