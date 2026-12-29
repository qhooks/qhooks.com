// Only a control whose value changed may write its saved field.
export function profileEdits(draft, record) {
  const saved = { ...record.profile, handle: record.handle || '', publicTrades: record.publicTrades === true };
  return Object.fromEntries(Object.entries(draft).filter(([key, value]) => {
    if (key === 'accountVisibility') return value.length > 0;
    return JSON.stringify(value) !== JSON.stringify(saved[key]);
  }));
}
