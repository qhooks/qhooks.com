// A missing reverse quote cannot authorize a copied purchase.
export async function copySaleCheck({spend, out, read}) {
  try {
    const input = BigInt(spend), tokens = BigInt(out);
    if (input <= 0n || tokens <= 0n) return 'unknown';
    const answer = await read(tokens);
    if (answer == null || !/^[0-9]+$/.test(String(answer))) return 'unknown';
    const returned = BigInt(answer);
    return returned > 0n && returned * 2n >= input ? 'pass' : 'fail';
  } catch {
    return 'unknown';
  }
}
export const COPY_SALE_WAIT = 'Could not confirm this token can be sold. Refresh the copy review before buying.';
