// Display the immutable funding plan and the same fee used by deployment.
import {launchFeeWei} from '../../../full-launch/packages/multichain-launch/creation-fees.locks2-4736346659.mjs';
import {chainById} from '../../../chains.mjs';
const fail = message => { throw new TypeError(message); };
function ppm(raw, label) {
  const match = typeof raw === 'string' ? raw.match(/^(?:0|[1-9][0-9]*)$/) : null;
  if (match?.[0] !== raw || raw.length > 7) fail('Canonical ' + label + ' required');
  const value = BigInt(raw);
  if (value > 1000000n) fail(label + ' exceeds one million ppm');
  return value;
}
function text(raw, label, max = 100) {
  if (typeof raw !== 'string' || raw.length < 1 || raw.length > max || /[\u0000-\u001f\u007f]/.test(raw)) fail('Bounded ' + label + ' required');
  return raw;
}
export function formatLaunchUnits(raw, decimals) {
  const value = BigInt(raw), base = 10n ** BigInt(decimals);
  const fraction = (value % base).toString().padStart(decimals, '0').replace(/0+$/, '');
  return (value / base).toString() + (fraction ? '.' + fraction : '');
}
function percent(value) { return formatLaunchUnits(value, 4) + '%'; }
export function launchPlatformFee(snapshot) {
  return snapshot.fields.blocks ? launchFeeWei(snapshot.chainId, 'blocks') : 0n;
}
export function launchPricingSummary(snapshot) {
  if (!snapshot || !Object.isFrozen(snapshot) || !Object.isFrozen(snapshot.fields) || !Object.isFrozen(snapshot.quote)) {
    fail('Immutable launch snapshot required');
  }
  const f = snapshot.fields, q = snapshot.quote, chain = chainById(snapshot.chainId);
  const creator = ppm(f.lpFeePpm, 'source creator fee'), protocol = creator / 5n;
  const symbol = text(f.symbol, 'token symbol', 12), quoteSymbol = text(q.symbol, 'quote symbol', 16);
  const fee = launchPlatformFee(snapshot);
  let result = 'Launch costs — upfront platform fee: ' + formatLaunchUnits(fee, 18) + ' ' + (chain?.native || 'native units') + '; ';
  const plan = snapshot.funding;
  if (plan && ['fundedTokenRaw', 'fundedQuoteRaw', 'unusedTokenRaw', 'unusedQuoteRaw'].every(k => /^(0|[1-9][0-9]*)$/.test(plan[k]))) {
    result += 'planned initial liquidity: ' + formatLaunchUnits(plan.fundedTokenRaw, Number(f.decimals)) + ' ' + symbol
      + ' + ' + formatLaunchUnits(plan.fundedQuoteRaw, q.decimals) + ' ' + quoteSymbol + '; unused funding stays in your wallet: '
      + formatLaunchUnits(plan.unusedTokenRaw, Number(f.decimals)) + ' ' + symbol + ' + '
      + formatLaunchUnits(plan.unusedQuoteRaw, q.decimals) + ' ' + quoteSymbol + '. ';
  } else result += 'Planned funded and unused amounts are not known until the liquidity plan is ready. ';
  if (!['0', '1', '2'].includes(f.graduationMode)) fail('Supported graduation mode required');
  result += 'Source nominal rates: ' + percent(creator) + ' creator LP + ' + percent(protocol) + ' protocol = '
    + percent(creator + protocol) + ' total.';
  if (f.graduationMode !== '2') {
    const destination = ppm(f.destinationFeePpm, 'destination creator fee'), destinationProtocol = destination / 5n;
    result += ' Destination after migration: ' + percent(destination) + ' creator LP + ' + percent(destinationProtocol)
      + ' protocol = ' + percent(destination + destinationProtocol) + ' total.';
  }
  return result + ' Network fee: reviewed above. Rates are not a swap quote.';
}
