// Engine-owned tax state; display copy is fixed and never taken from a provider.
export const QPROOF_TAX_NOTE = 'Tax: measured after the first sell';
export function awaitingFirstSell(numbers) {
 return numbers?.taxBasis === 'awaiting_first_sell' || numbers?.taxNote === QPROOF_TAX_NOTE;
}
// A tax-specific finding is another tax display; retain its severity and raw engine evidence.
export function taxCheckDisplay(check,numbers) {
 if(!awaitingFirstSell(numbers)||!check||!(/(?:^|[-_])tax(?:es)?(?:$|[-_])/i.test(check.id||'')||/\b(?:buy|sell|token)\s+(?:tax|charge)\b|\btax\b[^.]*\d/i.test(check.title||'')))return check;
 return {...check,title:QPROOF_TAX_NOTE,detail:QPROOF_TAX_NOTE,why:QPROOF_TAX_NOTE,...(check.notCheckedReason?{notCheckedReason:QPROOF_TAX_NOTE}:{})};
}
