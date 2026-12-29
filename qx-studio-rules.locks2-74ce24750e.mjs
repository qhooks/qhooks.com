// Public draft rules shared by the app handoff and the module-based Studio picker.
import { BLOCKS, PRESETS, STUDIO_KITS, AUCTION_ADDRESS } from './qx-block-catalog.locks2-665a9d11db.mjs';
import {
  BLOCK_BITS,
  emptyBlocks,
  blocksText,
  normalizeBlocks,
  STAKERS_PAYEE,
} from './full-launch/packages/multichain-launch/launch-blocks.locks2-3bf9b8e193.mjs';
import { parseDecimalAmount } from './full-launch/packages/crosschain/decimal-amount.mjs';
const OWNER = '@owner';
const VALIDATION_OWNER = '0x0000000000000000000000000000000000000001';
const units = { pct: 100, supplyPct: 100, sec: 1, min: 60, hr: 3600, day: 86400 };
export function presetPayees(p) {
  if (p.payees) return p.payees.map((x) => ({ ...x }));
  return p.stakers
    ? [
        { addr: OWNER, pct: 100 - p.stakers },
        { addr: STAKERS_PAYEE, pct: p.stakers },
      ]
    : [{ addr: OWNER, pct: 100 }];
}
export function resolveStudioHook(id) {
  const aliases = { revshare: 'payees', dynfee: 'stormFee', stakers: 'flywheel', arena: 'degen', plain: 'none' };
  const key = aliases[id] || id;
  const preset = [...PRESETS, ...STUDIO_KITS].find((p) => p.id.toLowerCase() === String(key).toLowerCase());
  if (preset) return preset;
  const block = BLOCKS.find((b) => b.id.toLowerCase() === String(key).toLowerCase());
  if (!block) throw Error('This hook cannot be carried into Studio. Choose a supported pool rule before continuing.');
  return { id: block.id, on: [block.id] };
}
export function studioSelectionBlocks(ids, preset = 'custom', { quoteDecimals = 6, quoteBudget = '50' } = {}) {
  const p = preset === 'custom' ? { on: ids } : resolveStudioHook(preset);
  if (!Array.isArray(ids) || ids.some((id) => !(id in BLOCK_BITS) && id !== 'openingAuction' && id !== 'payees')) {
    throw Error('This selection contains an unsupported Studio rule.');
  }
  const active = [...ids],
    values = Object.fromEntries(BLOCKS.flatMap((b) => b.params.map((v) => [v.k, v.def])));
  Object.assign(values, p.set || {});
  const c = emptyBlocks(OWNER);
  c.mask = active
    .reduce((mask, id) => (id in BLOCK_BITS ? mask | (1n << BigInt(BLOCK_BITS[id])) : mask), 0n)
    .toString();
  c.guardSeconds = active.some((id) => BLOCKS.find((b) => b.id === id)?.guard) ? String((p.guardMin || 10) * 60) : '0';
  for (const b of BLOCKS.filter((b) => active.includes(b.id) && b.id !== 'openingAuction')) {
    for (const field of b.params) {
      const v = values[field.k];
      if (field.unit === 'addr' || field.unit === 'raw') c[field.k] = String(v);
      else if (field.unit === 'quote') {
        c[field.k] =
          v === 'auto'
            ? (
                BigInt(parseDecimalAmount(quoteBudget, quoteDecimals)) /
                BigInt(field.k === 'maxBuyPerBlock' ? 200 : field.k === 'buybackMax' ? 100 : 1000)
              ).toString()
            : parseDecimalAmount(String(v), quoteDecimals);
      } else c[field.k] = String(Math.round(Number(v) * units[field.unit]));
    }
  }
  if (active.includes('openingAuction')) {
    c.mask = (BigInt(c.mask) | (1n << BigInt(BLOCK_BITS.holderGate))).toString();
    c.gateToken = AUCTION_ADDRESS;
    c.gateMin = '1';
    c.gateSeconds = String(values.auctionMin * 60);
  }
  if (active.includes('antiSnipe') && BigInt(c.snipeDecay) > BigInt(c.guardSeconds)) c.snipeDecay = c.guardSeconds;
  c.payees = presetPayees(p).map((payee) => [payee.addr, String(Math.round(payee.pct * 100))]);
  if (!active.length && !ids.includes('payees')) return '';
  const text = blocksText(c);
  normalizeBlocks(text.replaceAll('"@owner"', JSON.stringify(VALIDATION_OWNER)));
  return text;
}
