// Safe -> main wallet send for flywheel fee tokens (RATCHET, WATT). Fixed Safe, fixed recipient, fixed token list.
// The amount is the Safe's whole balance of each listed token at the reviewed Safe nonce; one MultiSendCallOnly batch.
import { keccak_256 } from "./graduation-client/prototypes/qpools/client/vendor/hashes/sha3.js";
const SEND = Object.freeze({
  chainId: 4663n,
  safe: "0x2b1cf7c4071a98a59709166dfa73c7acb7e83e71",
  recipient: "0xaf48a5ab32ef96ee7a72ed6ed4534be1bc928c73",
  flywheel: "0xb85e67cf7728572033a9d36aee3218dadf85baa2",
  multi: "0x9641d764fc13c8b624c04430c7356c1c7c8102e2",
  multiCodeHash: "0xecd5bd14a08c5d2122379900b2f272bdf107a7e92423c10dd5fe3254386c9939",
  owners: Object.freeze(["0x88db60586866294409e47bbbb0b436104f09c1b5", "0x9b13398df547c18e68d1cfe086ff1cb5f1a84127"]),
  tokens: Object.freeze([
    Object.freeze({ address: "0x1ec194f06bbafc3e815464d2adde3647c84679e6", symbol: "RATCHET" }),
    Object.freeze({ address: "0xe7f2fd9c17ec5488358d41b44e5526f748e0063a", symbol: "WATT" })
  ])
});
const RUNTIME = Object.freeze({
  safe: Object.freeze({ address: "0x2b1cf7c4071a98a59709166dfa73c7acb7e83e71", codeHash: "0x4e381985ca68b3e5d27b4425fa581c19cf33146d3f887a3cfca96f55528ea46f" }),
  singleton: Object.freeze({ address: "0xedd160febbd92e350d4d398fb636302fccd67c7e", codeHash: "0x180193227186ccb85316c94db1f0d156ed932b14712cfaac78901899178572dc" })
});
const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef", SUCCESS_TOPIC = "0x442e715f626346e8c54381002da614f62bee8d27386535b2521ec8540898556e";
const need = (v, m) => {
  if (!v) throw Error(m);
}, lower = (v) => String(v || "").toLowerCase(), hex = (b) => "0x" + Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const word = (v) => (typeof v === "string" && v.startsWith("0x") ? v.slice(2) : BigInt(v).toString(16)).padStart(64, "0");
const bytes = (v) => word((v.length - 2) / 2) + v.slice(2).padEnd(Math.ceil((v.length - 2) / 64) * 64, "0");
const quantity = (x) => {
  need(/^0x[0-9a-f]+$/i.test(x), "A live read is missing.");
  return BigInt(x);
};
const codeHash = (code) => {
  need(/^0x(?:[0-9a-f]{2})+$/i.test(code), "Contract code is missing.");
  return hex(keccak_256(Uint8Array.from(code.slice(2).match(/../g), (x) => parseInt(x, 16))));
};
const balanceData = (a) => "0x70a08231" + word(a);
const transferData = (amount) => "0xa9059cbb" + word(SEND.recipient) + word(amount);
const packedCall = (to, value, data) => "00" + to.slice(2) + word(value) + word((data.length - 2) / 2) + data.slice(2);
const signatures = "0x" + SEND.owners.map((o) => word(o) + word(0) + "01").join("");
const head = (last) => [SEND.multi, 0, 320, 1, 0, 0, 0, 0, 0, last].map(word).join("");
// amounts: array of bigint, same order as SEND.tokens; zero amounts are left out of the batch.
function plan(amounts, nonce) {
  need(Array.isArray(amounts) && amounts.length === SEND.tokens.length && amounts.every((a) => typeof a === "bigint" && a >= 0n), "Send amounts are malformed.");
  const parts = SEND.tokens.map((t, i) => [t, amounts[i]]).filter(([, a]) => a > 0n);
  need(parts.length > 0, "Nothing in the Safe to send.");
  const batch = "0x" + parts.map(([t, a]) => packedCall(t.address, 0, transferData(a))).join("");
  const multiSend = "0x8d80ff0a" + word(32) + bytes(batch);
  return {
    amounts: amounts.slice(),
    nonce,
    hashData: "0xd8d11f78" + head(nonce) + bytes(multiSend),
    execData: "0x6a761202" + head(320 + bytes(multiSend).length / 2) + bytes(multiSend) + bytes(signatures)
  };
}
const approvalData = (hash) => {
  need(/^0x[0-9a-f]{64}$/i.test(hash), "Safe hash is missing.");
  return "0xd4d9bdcd" + hash.slice(2);
};
const isTransfer = (l, token, amount) => lower(l.address) === token && lower(l.topics?.[0]) === TRANSFER_TOPIC && lower(l.topics?.[1]) === "0x" + word(SEND.safe) && lower(l.topics?.[2]) === "0x" + word(SEND.recipient) && quantity(l.data) === amount && l.removed !== true;
const isSuccess = (l, hash) => lower(l.address) === SEND.safe && lower(l.topics?.[0]) === SUCCESS_TOPIC && l.topics?.length === 2 && lower(l.topics[1]) === lower(hash) && lower(l.data) === "0x" + word(0) && l.removed !== true;
function proves(logs, p, hash) {
  return Array.isArray(logs) && logs.some((l) => isSuccess(l, hash)) && SEND.tokens.every((t, i) => p.amounts[i] === 0n || logs.some((l) => isTransfer(l, t.address, p.amounts[i])));
}
function verifySimulation(raw, kind, p, hash) {
  const calls = raw?.[0]?.calls;
  need(Array.isArray(raw) && raw.length === 1 && Array.isArray(calls) && calls.length === (kind === "approve" ? 2 : 1), "The full Safe simulation is unavailable.");
  need(calls.every((x) => !x.error && quantity(x.status) === 1n), "The Safe simulation failed.");
  const execution = calls.at(-1);
  need(quantity(execution.returnData) === 1n, "The Safe execution simulation refused this send.");
  need(proves(execution.logs || [], p, hash), "Simulation did not confirm the Safe execution and the exact token sends to your wallet.");
  return true;
}
function createReader(rpc) {
  const call = (to, data, from, tag = "latest") => rpc("eth_call", [{ to, data, ...from ? { from } : {} }, tag]);
  const hashOf = async (p, tag) => {
    const h = await call(SEND.safe, p.hashData, null, tag);
    need(/^0x[0-9a-f]{64}$/i.test(h), "The Safe transaction hash is unavailable.");
    return lower(h);
  };
  const approvalsOf = (hash, tag) => Promise.all(SEND.owners.map((o) => call(SEND.safe, "0x7d832974" + word(o) + hash.slice(2), null, tag).then((v) => quantity(v) > 0n)));
  // stored: {nonce: string, amounts: string[]} from a previous approval on this device, or null.
  async function snapshot(stored = null) {
    need(quantity(await rpc("eth_chainId", [])) === SEND.chainId, "Wrong RPC network.");
    const block = await rpc("eth_getBlockByNumber", ["latest", false]);
    need(block?.number && block.hash && block.timestamp, "A live block is missing.");
    need(Math.abs(Date.now() / 1e3 - Number(quantity(block.timestamp))) <= 90, "The network block is not current. Refresh in a moment.");
    const tag = block.number, n = SEND.tokens.length;
    const reads = await Promise.all([
      call(SEND.safe, "0xa0e67e2b", null, tag), call(SEND.safe, "0xe75235b8", null, tag), call(SEND.safe, "0xaffed0e0", null, tag), call(SEND.safe, "0xaffed0e0", null, "pending"), call(SEND.safe, "0xffa1ad74", null, tag), rpc("eth_getStorageAt", [SEND.safe, "0x0", tag]),
      rpc("eth_getCode", [SEND.safe, tag]), rpc("eth_getCode", [RUNTIME.singleton.address, tag]), rpc("eth_getCode", [SEND.multi, tag]),
      ...SEND.tokens.map((t) => call(t.address, balanceData(SEND.safe), null, tag)),
      ...SEND.tokens.map((t) => call(t.address, balanceData(SEND.flywheel), null, tag)),
      ...SEND.tokens.map((t) => call(t.address, "0x313ce567", null, tag))
    ]);
    const [owners, threshold, nonce, pendingNonce, version, singleton, safeCode, singletonCode, multiCode] = reads;
    const safeBal = reads.slice(9, 9 + n).map(quantity), flyBal = reads.slice(9 + n, 9 + 2 * n).map(quantity), decimals = reads.slice(9 + 2 * n).map((d) => Number(quantity(d)));
    const ownerWords = lower(owners).slice(2).match(/.{64}/g) || [];
    need(ownerWords.length === 4 && ownerWords[0] === word(32) && ownerWords[1] === word(2) && ownerWords.slice(2).every((w) => w.slice(0, 24) === "0".repeat(24)) && JSON.stringify(ownerWords.slice(2).map((w) => "0x" + w.slice(-40)).sort()) === JSON.stringify(SEND.owners), "Safe owners changed. This page is locked.");
    need(quantity(threshold) === 2n, "The Safe threshold changed. This page is locked.");
    need(lower(version) === "0x" + word(32) + word(5) + "312e352e30".padEnd(64, "0"), "The Safe version changed. This page is locked.");
    need(/^0x[0-9a-f]{64}$/i.test(singleton) && "0x" + singleton.slice(-40) === RUNTIME.singleton.address, "The Safe implementation changed. This page is locked.");
    need(codeHash(safeCode) === RUNTIME.safe.codeHash && codeHash(singletonCode) === RUNTIME.singleton.codeHash, "The Safe code changed. This page is locked.");
    need(codeHash(multiCode) === SEND.multiCodeHash, "MultiSendCallOnly code does not match the canonical Safe deployment.");
    need(decimals.every((d) => Number.isInteger(d) && d >= 0 && d <= 36), "Token decimals are invalid.");
    const s = { block, nonce: quantity(nonce), pendingNonce: quantity(pendingNonce), safeBal, flyBal, decimals, plan: null, hash: null, approved: [false, false], empty: safeBal.every((b) => b === 0n) };
    if (s.empty) return s;
    let chosen = plan(safeBal, s.nonce);
    let hash = await hashOf(chosen, tag), approved = await approvalsOf(hash, tag);
    // An owner approved a batch on this device at this nonce, and fee tokens arrived since: keep the approved batch.
    if (!approved.some(Boolean) && stored && stored.nonce === String(s.nonce) && Array.isArray(stored.amounts) && stored.amounts.length === SEND.tokens.length) {
      try {
        const amounts = stored.amounts.map((a) => BigInt(a));
        if (amounts.every((a, i) => a <= safeBal[i]) && amounts.some((a) => a > 0n)) {
          const alt = plan(amounts, s.nonce), altHash = await hashOf(alt, tag), altApproved = await approvalsOf(altHash, tag);
          if (altApproved.some(Boolean)) [chosen, hash, approved] = [alt, altHash, altApproved];
        }
      } catch {
      }
    }
    Object.assign(s, { plan: chosen, hash, approved });
    return s;
  }
  function role(kind, owner, s) {
    const i = SEND.owners.indexOf(lower(owner));
    need(i >= 0 && ["approve", "exec"].includes(kind), "Use one of the two Safe owner accounts.");
    need(!s.empty && s.plan && s.nonce === s.pendingNonce, "The Safe has a pending transaction or nothing to send. Refresh.");
    if (kind === "approve") need(!s.approved[0] && !s.approved[1], "One owner already approved. The other owner sends it.");
    else need(s.approved[1 - i], "The other owner must approve this exact send first.");
    return i;
  }
  async function simulate(kind, owner, s) {
    const i = role(kind, owner, s);
    const executor = kind === "approve" ? SEND.owners[1 - i] : SEND.owners[i];
    const execution = { from: executor, to: SEND.safe, data: s.plan.execData, value: "0x0", gas: "0x2dc6c0" };
    const calls = kind === "approve" ? [{ from: SEND.owners[i], to: SEND.safe, data: approvalData(s.hash), value: "0x0", gas: "0x493e0" }, execution] : [execution];
    const raw = await rpc("eth_simulateV1", [{ blockStateCalls: [{ calls }], traceTransfers: true, validation: false, returnFullTransactions: false }, s.block.number]);
    verifySimulation(raw, kind, s.plan, s.hash);
    return raw;
  }
  async function prepare(kind, owner, reviewed, stored) {
    const s = await snapshot(stored);
    need(!s.empty && s.hash === reviewed.hash && s.nonce === reviewed.nonce && JSON.stringify(s.approved) === JSON.stringify(reviewed.approved), "The Safe changed. Review again; nothing was sent.");
    await simulate(kind, owner, s);
    const data = kind === "exec" ? s.plan.execData : approvalData(s.hash);
    const answer = await call(SEND.safe, data, owner);
    if (kind === "exec") need(quantity(answer) === 1n, "Safe execution was refused.");
    else need(answer === "0x", "The approval simulation returned unexpected data.");
    const gas = quantity(await rpc("eth_estimateGas", [{ from: owner, to: SEND.safe, data, value: "0x0" }]));
    need(gas > 0n && gas <= 3000000n, "Gas estimate is unavailable or unexpected.");
    need(quantity(await call(SEND.safe, "0xaffed0e0", null, "pending")) === s.nonce, "Safe nonce changed before the prompt.");
    return { tx: { from: owner, to: SEND.safe, value: "0x0", data, chainId: "0x1237", gas: "0x" + (gas * 13n / 10n).toString(16) }, snapshot: s };
  }
  // Proves an owner's wallet transaction: an approval of `hash`, or the execution of plan `p`.
  async function receiptProof(receipt, kind, p, hash) {
    need(receipt?.status === "0x1" && /^0x[0-9a-f]{64}$/i.test(receipt.transactionHash), "The transaction receipt is unavailable.");
    const tx = await rpc("eth_getTransactionByHash", [receipt.transactionHash]);
    need(lower(tx?.to) === SEND.safe && SEND.owners.includes(lower(tx.from)) && quantity(tx.value) === 0n, "This is not a Safe owner transaction.");
    if (kind === "approve") {
      need(lower(tx.input || tx.data) === approvalData(hash), "This is not the owner approval.");
      const ok = await call(SEND.safe, "0x7d832974" + word(tx.from) + hash.slice(2), null, receipt.blockNumber);
      need(quantity(ok) > 0n, "The Safe approval could not be read back.");
      return { transactionHash: receipt.transactionHash, approved: true };
    }
    need(lower(tx.input || tx.data) === p.execData, "This is not the reviewed Safe send.");
    need(proves(receipt.logs, p, hash), "The receipt does not prove the Safe execution and the exact token sends.");
    return { transactionHash: receipt.transactionHash, sent: true };
  }
  return { snapshot, simulate, prepare, receiptProof };
}
export {
  SEND,
  RUNTIME,
  SUCCESS_TOPIC,
  TRANSFER_TOPIC,
  approvalData,
  createReader,
  plan,
  proves,
  verifySimulation,
  word
};
