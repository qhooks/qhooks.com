// Evidence time belongs to the check, never to the cache that serves it.
export const PROOF_DAY_MS = 24 * 60 * 60 * 1000;
export function proofTime(body) {
  const value = body?.report?.retrievedAt ?? body?.retrievedAt ?? body?.freshness?.checkedAt ?? body?.checkedAt;
  const at = typeof value === 'number' ? value : Date.parse(value ?? '');
  return Number.isFinite(at) && at > 0 ? at : null;
}
export function proofLevel(body) {
  return body?.verdict?.level ?? body?.level ?? body?.report?.verdict?.level ?? 'not_checked';
}
export function ageProof(body, now = Date.now()) {
  if (!body || typeof body !== 'object') return body;
  const at = proofTime(body);
  const ageMs = at === null ? null : now - at;
  const expired = ageMs === null || ageMs < -10000 || ageMs > PROOF_DAY_MS;
  const level = proofLevel(body);
  const freshness = { ...body.freshness, checkedAt: at === null ? null : new Date(at).toISOString(),
    ageMs, ageSec: ageMs === null ? null : Math.max(0, Math.floor(ageMs / 1000)),
    stale: expired || body.freshness?.stale === true || ageMs > 15 * 60 * 1000 };
  if (level !== 'clear' || !expired) return { ...body, freshness };
  const verdict = { ...body.verdict, level: 'not_checked', label: 'Not checked', headline: 'A new check is needed' };
  const report = body.report ? { ...body.report, level: 'not_checked', label: 'Not checked', verdict } : body.report;
  return { ...body, report, verdict, level: 'not_checked', label: 'Not checked', headline: verdict.headline, freshness };
}
export function proofWords(value) {
  return typeof value === 'string' ? value.replace(/\brepoproof\b/gi, 'QProof') : value;
}
