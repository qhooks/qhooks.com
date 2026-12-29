export function callEligibilityNote(result, requested = false) {
  if (result?.reason === 'unsupported_chain') return 'Calls are not available on this chain.';
  if (result?.holds !== true && result?.holds !== false) return 'Holding unavailable. Try again.';
  return result.holds === false && requested ? 'Calls are for tokens you hold. Buy first, then call it.' : '';
}

export function callDayPresentation(result) {
  const at = Number(result?.computedAt);
  const stamp = Number.isFinite(at) && at > 0 ? new Date(at).toISOString() : '';
  const refreshing = !!result?.refreshing || result?.totalPoints == null;
  return {
    status: refreshing
      ? stamp && result?.totalPoints != null ? 'Refreshing. Last complete calculation: ' + stamp : 'Points are refreshing. Try again.'
      : stamp ? 'Calculated ' + stamp : '',
    empty: refreshing ? 'Points are refreshing. Try again.'
      : 'No points yet for this day. Points appear once followers buy a called token.',
  };
}
