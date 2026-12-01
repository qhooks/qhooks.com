// Set only after the deployed setup manifest has been reviewed.
export const LAUNCH_SUITE_ADDRESS = null;
export const LAUNCH_SUITE_FLAG = false;
export const launchSuiteOn = () => LAUNCH_SUITE_FLAG && !!LAUNCH_SUITE_ADDRESS;
export const SUITE_COPY = Object.freeze({
 vault: 'launch rewards vault', seat: 'launch seat', linked: 'creator-linked',
 attribution: (sender, creator) => `launched by ${sender} for ${creator}`,
 purposes: ['team', 'marketing', 'treasury', 'rewards', 'other'],
 line: (n, x, y, date, purposes) => `Creator-linked: ${n} wallets hold ${x}% unlocked; ${y}% locked${date ? ' until ' + date : ''}${purposes ? ' (declared purpose: ' + purposes + ')' : ''}.`,
 details: 'Creator-linked wallets', bought: 'bought at launch', allocated: 'allocated', unlocked: 'unlocked',
 locked: date => `locked until ${date}`, purpose: text => `declared purpose: ${text}`,
 snapshot: 'Launch disclosure amounts; transfers, vesting and withdrawals after launch may change holdings.',
});
export function suiteAttribution(s) {
 const own = s.creator === s.sender;
 return {creator:s.creator, sender:s.sender, profileCreator:own?s.creator:null, verifiedCreator:own, attribution:own?null:SUITE_COPY.attribution(s.sender,s.creator)};
}
export function suiteHolder(wallet, s, enabled=launchSuiteOn()) {
 if (!enabled || !s) return null;
 const w=String(wallet).toLowerCase();
 if(w===s.holder && !/^0x0{40}$/.test(w))return {label:s.shareBps?SUITE_COPY.vault:SUITE_COPY.seat,kind:'contract',excluded:true,excludedFromHolderCount:true,clustered:false};
 if(s.bundle?.some(r=>r.wallet===w)||s.allocations?.some(r=>r.beneficiary===w))return {label:SUITE_COPY.linked,creatorLinked:true};
 return null;
}
