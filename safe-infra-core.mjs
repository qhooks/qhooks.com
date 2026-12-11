import { keccak_256 } from "./graduation-client/prototypes/qpools/client/vendor/hashes/sha3.js";
const INTENT = Object.freeze({ chainId: 4663, safe: "0x2b1cf7c4071a98a59709166dfa73c7acb7e83e71", weth: "0x0bd7d308f8e1639fab988df18a8011f41eacad73", recipient: "0xfe557b21e6a5e7bed4e0dace7881429098ad3321", multi: "0x9641d764fc13c8b624c04430c7356c1c7c8102e2", multiCodeHash: "0xecd5bd14a08c5d2122379900b2f272bdf107a7e92423c10dd5fe3254386c9939", wethAmount: 770000000000000000n, ethAmount: 960000000000000000n, reserve: 190000000000000000n, nonce: 21n, owners: Object.freeze(["0x88db60586866294409e47bbbb0b436104f09c1b5", "0x9b13398df547c18e68d1cfe086ff1cb5f1a84127"]) });
const RUNTIME = Object.freeze({ "safe": { "address": "0x2b1cf7c4071a98a59709166dfa73c7acb7e83e71", "codeHash": "0x4e381985ca68b3e5d27b4425fa581c19cf33146d3f887a3cfca96f55528ea46f" }, "singleton": { "address": "0xedd160febbd92e350d4d398fb636302fccd67c7e", "codeHash": "0x180193227186ccb85316c94db1f0d156ed932b14712cfaac78901899178572dc" }, "weth": { "address": "0x0bd7d308f8e1639fab988df18a8011f41eacad73", "codeHash": "0x5706be52f64875fee65a2cec0d80e47a23d8793cbe85d214b48445e2d05f5353" } });
const START_BLOCK = 135613624;
const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef", SUCCESS_TOPIC = "0x442e715f626346e8c54381002da614f62bee8d27386535b2521ec8540898556e", NATIVE_TRACE = "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
const need = (v, m) => {
  if (!v) throw Error(m);
}, lower = (v) => String(v || "").toLowerCase(), hex = (b) => "0x" + Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const word = (v) => (typeof v === "string" && v.startsWith("0x") ? v.slice(2) : BigInt(v).toString(16)).padStart(64, "0");
const bytes = (v) => word((v.length - 2) / 2) + v.slice(2).padEnd(Math.ceil((v.length - 2) / 64) * 64, "0");
const codeHash = (code) => {
  need(/^0x(?:[0-9a-f]{2})+$/i.test(code), "Contract code is missing.");
  return hex(keccak_256(Uint8Array.from(code.slice(2).match(/../g), (x) => parseInt(x, 16))));
};
const selector = (s) => hex(keccak_256(new TextEncoder().encode(s))).slice(0, 10);
const WETH_WITHDRAW = "0x2e1a7d4d" + word(INTENT.wethAmount);
const packedCall = (to, value, data) => "00" + to.slice(2) + word(value) + word((data.length - 2) / 2) + data.slice(2);
const BATCH = "0x" + packedCall(INTENT.weth, 0, WETH_WITHDRAW) + packedCall(INTENT.recipient, INTENT.ethAmount, "0x");
const MULTISEND = "0x8d80ff0a" + word(32) + bytes(BATCH);
const signatures = "0x" + INTENT.owners.map((o) => word(o) + word(0) + "01").join("");
const head = (last) => [INTENT.multi, 0, 320, 1, 0, 0, 0, 0, 0, last].map(word).join("");
const HASH_DATA = "0xd8d11f78" + head(INTENT.nonce) + bytes(MULTISEND);
const EXEC_DATA = "0x6a761202" + head(320 + bytes(MULTISEND).length / 2) + bytes(MULTISEND) + bytes(signatures);
const approvalData = (hash) => {
  need(/^0x[0-9a-f]{64}$/i.test(hash), "Safe hash is missing.");
  return "0xd4d9bdcd" + hash.slice(2);
};
const balanceData = (a) => "0x70a08231" + word(a), quantity = (x) => {
  need(/^0x[0-9a-f]+$/i.test(x), "A live balance read is missing.");
  return BigInt(x);
};
function validateManifest(m) {
  for (const k of ["safe", "weth", "recipient", "multi", "multiCodeHash"]) need(m[k] === INTENT[k], "The fixed transfer identity does not match.");
  need(m.chainId === 4663 && m.nonce === "21" && m.wethAmount === String(INTENT.wethAmount) && m.ethAmount === String(INTENT.ethAmount) && m.reserve === String(INTENT.reserve), "The fixed amounts or nonce do not match.");
  need(m.batch === BATCH && m.multiSendData === MULTISEND && m.execData === EXEC_DATA && JSON.stringify(m.owners) === JSON.stringify(INTENT.owners), "The fixed batch does not match.");
  need(m.startBlock === START_BLOCK, "Transfer history start does not match.");
  need(JSON.stringify(m.runtime) === JSON.stringify(RUNTIME), "Pinned contract identities do not match.");
  for (const k of ["safe", "singleton", "weth"]) need(/^0x[0-9a-f]{40}$/.test(m.runtime?.[k]?.address) && /^0x[0-9a-f]{64}$/.test(m.runtime[k].codeHash), "Contract identity is missing.");
  need(m.runtime.safe.address === INTENT.safe && m.runtime.weth.address === INTENT.weth, "Contract identity does not match.");
  return m;
}
function balancesSafe(s) {
  need(s.safeEth + INTENT.wethAmount >= INTENT.ethAmount, "The Safe does not have enough ETH after unwrapping 0.77 WETH.");
  need(s.safeWeth >= INTENT.wethAmount, "The Safe does not have 0.77 WETH.");
  need(s.safeEth + s.safeWeth - INTENT.ethAmount >= INTENT.reserve, "This send would leave less than 0.19 ETH + WETH. Nothing can be sent.");
}
const matchingTransfer = (l, token, amount, from = INTENT.safe, to = INTENT.recipient) => lower(l.address) === token && lower(l.topics?.[0]) === TRANSFER_TOPIC && lower(l.topics?.[1]) === "0x" + word(from) && lower(l.topics?.[2]) === "0x" + word(to) && quantity(l.data) === amount && l.removed !== true;
const matchingBurn = l => matchingTransfer(l, INTENT.weth, INTENT.wethAmount, INTENT.safe, "0x" + "0".repeat(40));
const safeReceived = l => lower(l.address) === INTENT.safe && lower(l.topics?.[0]) === "0x3d0ce9bfc3ed7d6862dbb28b2dea94561fe714a1b4d019aa8af39730d1ad7c3d" && l.topics?.length === 2 && lower(l.topics[1]) === "0x" + word(INTENT.weth) && lower(l.data) === "0x" + word(INTENT.wethAmount) && l.removed !== true;
const success = (l, hash) => lower(l.address) === INTENT.safe && lower(l.topics?.[0]) === SUCCESS_TOPIC && l.topics?.length === 2 && lower(l.topics[1]) === lower(hash) && lower(l.data) === "0x" + word(0) && l.removed !== true;
function verifySimulation(raw, kind, hash) {
  const calls = raw?.[0]?.calls;
  need(Array.isArray(raw) && raw.length === 1 && Array.isArray(calls) && calls.length === (kind === "approve" ? 2 : 1), "The full Safe batch simulation is unavailable.");
  need(calls.every((x) => !x.error && quantity(x.status) === 1n), "The Safe batch simulation failed.");
  const execution = calls.at(-1);
  need(quantity(execution.returnData) === 1n, "The Safe execution simulation refused this transfer.");
  need((execution.logs || []).some((l) => success(l, hash)), "Simulation did not confirm Safe execution.");
  need(execution.logs.some(matchingBurn) && execution.logs.some(safeReceived) && execution.logs.some((l) => matchingTransfer(l, NATIVE_TRACE, INTENT.wethAmount, INTENT.weth, INTENT.safe)) && execution.logs.some((l) => matchingTransfer(l, NATIVE_TRACE, INTENT.ethAmount)), "Simulation did not confirm the WETH unwrap, Safe receipt and exact ETH send.");
  return true;
}
function createReader(rpc, m) {
  validateManifest(m);
  const call = (to, data, from, tag = "latest") => rpc("eth_call", [{ to, data, ...from ? { from } : {} }, tag]);
  async function snapshot({ history = true } = {}) {
    need(quantity(await rpc("eth_chainId", [])) === 4663n, "Wrong RPC network.");
    const block = await rpc("eth_getBlockByNumber", ["latest", false]);
    need(block?.number && block.hash && block.timestamp, "A live block is missing.");
    need(Math.abs(Date.now() / 1e3 - Number(quantity(block.timestamp))) <= 90, "The network block is stale.");
    const tag = block.number;
    const reads = await Promise.all([call(INTENT.safe, "0xa0e67e2b", null, tag), call(INTENT.safe, "0xe75235b8", null, tag), call(INTENT.safe, "0xaffed0e0", null, tag), call(INTENT.safe, "0xaffed0e0", null, "pending"), call(INTENT.safe, "0xffa1ad74", null, tag), rpc("eth_getStorageAt", [INTENT.safe, "0x0", tag]), call(INTENT.weth, "0x313ce567", null, tag), call(INTENT.weth, balanceData(INTENT.safe), null, tag), call(INTENT.weth, balanceData(INTENT.recipient), null, tag), rpc("eth_getBalance", [INTENT.safe, tag]), rpc("eth_getBalance", [INTENT.recipient, tag]), ...["safe", "singleton", "weth"].map((k) => rpc("eth_getCode", [m.runtime[k].address, tag])), rpc("eth_getCode", [INTENT.multi, tag])]);
    const [owners, threshold, nonce, pendingNonce, version, singleton, decimals, safeWeth, recipientWeth, safeEth, recipientEth, ...codes] = reads;
    const ownerWords = lower(owners).slice(2).match(/.{64}/g) || [];
    need(ownerWords.length === 4 && ownerWords.slice(2).every((w) => w.slice(0, 24) === "0".repeat(24)) && ownerWords[0] === word(32) && ownerWords[1] === word(2) && JSON.stringify(ownerWords.slice(2).map((w) => "0x" + w.slice(-40)).sort()) === JSON.stringify(INTENT.owners), "Safe owners changed.");
    need(quantity(threshold) === 2n, "The Safe threshold changed.");
    need(lower(version) === "0x" + word(32) + word(5) + "312e352e30".padEnd(64, "0"), "The Safe version changed or its read is malformed.");
    need(/^0x[0-9a-f]{64}$/i.test(singleton) && "0x" + singleton.slice(-40) === m.runtime.singleton.address && quantity(decimals) === 18n, "The Safe implementation or WETH decimals changed.");
    ["safe", "singleton", "weth"].forEach((k, i) => need(codeHash(codes[i]) === m.runtime[k].codeHash, "The " + k + " runtime code changed."));
    need(codeHash(codes[3]) === INTENT.multiCodeHash, "MultiSendCallOnly code does not match the canonical Safe 1.4.1 deployment.");
    const hash = await call(INTENT.safe, HASH_DATA, null, tag);
    need(/^0x[0-9a-f]{64}$/i.test(hash), "The Safe transaction hash is unavailable.");
    const approved = await Promise.all(INTENT.owners.map((owner) => call(INTENT.safe, "0x7d832974" + word(owner) + hash.slice(2), null, tag).then((v) => quantity(v) > 0n)));
    const s = { block, nonce: quantity(nonce), pendingNonce: quantity(pendingNonce), hash: lower(hash), approved, safeEth: quantity(safeEth), safeWeth: quantity(safeWeth), recipientEth: quantity(recipientEth), recipientWeth: quantity(recipientWeth), done: null };
    if (s.nonce !== INTENT.nonce && history) s.done = await completed(s);
    if (!s.done) {
      need(s.nonce === INTENT.nonce && s.pendingNonce === INTENT.nonce, "The Safe nonce moved from 21. This page is locked; request a new review.");
      balancesSafe(s);
    }
    return s;
  }
  async function completed(s) {
    let end = quantity(s.block.number), start = BigInt(m.startBlock);
    need(end >= start, "Transfer history is unavailable.");
    for (let page = 0; end >= start; page++) {
      need(page < 8, "Transfer history needs a new review.");
      const from = end - start > 24999n ? end - 24999n : start;
      const logs = await rpc("eth_getLogs", [{ address: INTENT.safe, fromBlock: "0x" + from.toString(16), toBlock: "0x" + end.toString(16), topics: [SUCCESS_TOPIC, s.hash] }]);
      need(Array.isArray(logs), "Execution history is unavailable.");
      for (const log of logs) if (success(log, s.hash)) {
        const receipt = await rpc("eth_getTransactionReceipt", [log.transactionHash]);
        return await receiptProof(receipt, s.hash);
      }
      end = from - 1n;
    }
    return null;
  }
  function role(kind, owner, s) {
    need(lower(owner) === INTENT.owners[kind === "approve" ? 0 : 1] && ["approve", "exec"].includes(kind), "Use the designated Safe owner for this step.");
    need(!s.done && s.nonce === INTENT.nonce && s.pendingNonce === INTENT.nonce, "The fixed Safe nonce is unavailable.");
    balancesSafe(s);
    if (kind === "approve") need(!s.approved[0], "Qhooks 1 already approved. Use Qhooks2 to execute.");
    else need(s.approved[0], "Qhooks 1 must approve this exact hash first.");
  }
  async function simulate(kind, owner, s) {
    role(kind, owner, s);
    const execution = { from: INTENT.owners[1], to: INTENT.safe, data: EXEC_DATA, value: "0x0", gas: "0x2dc6c0" };
    const calls = kind === "approve" ? [{ from: INTENT.owners[0], to: INTENT.safe, data: approvalData(s.hash), value: "0x0", gas: "0x493e0" }, execution] : [execution];
    const raw = await rpc("eth_simulateV1", [{ blockStateCalls: [{ calls }], traceTransfers: true, validation: false, returnFullTransactions: false }, s.block.number]);
    verifySimulation(raw, kind, s.hash);
    return raw;
  }
  async function finalCheck(s) {
    const fresh = await snapshot({ history: false });
    need(!fresh.done && fresh.hash === s.hash && fresh.nonce === s.nonce && JSON.stringify(fresh.approved) === JSON.stringify(s.approved), "The Safe changed. Review again; nothing was sent.");
    return fresh;
  }
  async function prepare(kind, owner, reviewed) {
    const s = await finalCheck(reviewed);
    await simulate(kind, owner, s);
    const data = kind === "exec" ? EXEC_DATA : approvalData(s.hash);
    const answer = await call(INTENT.safe, data, owner);
    if (kind === "exec") need(quantity(answer) === 1n, "Safe execution was refused.");
    else need(answer === "0x", "The approval simulation returned unexpected data.");
    const gas = quantity(await rpc("eth_estimateGas", [{ from: owner, to: INTENT.safe, data, value: "0x0" }]));
    need(gas > 0n && gas <= 3000000n, "Gas estimate is unavailable or unexpected.");
    const currentNonce = quantity(await call(INTENT.safe, "0xaffed0e0", null, "pending"));
    need(currentNonce === INTENT.nonce, "Safe nonce changed before the prompt.");
    return { tx: { from: owner, to: INTENT.safe, value: "0x0", data, chainId: "0x1237", gas: "0x" + (gas * 13n / 10n).toString(16) }, snapshot: s };
  }
  async function receiptProof(receipt, expectedHash, before) {
    need(receipt?.status === "0x1" && /^0x[0-9a-f]{64}$/i.test(receipt.transactionHash), "Execution receipt is unavailable.");
    const tx = await rpc("eth_getTransactionByHash", [receipt.transactionHash]);
    need(lower(tx?.to) === INTENT.safe && lower(tx.from) === INTENT.owners[1] && lower(tx.input || tx.data) === EXEC_DATA && quantity(tx.value) === 0n, "This is not the fixed Safe execution.");
    need(receipt.logs?.some((l) => success(l, expectedHash)) && receipt.logs.some(matchingBurn) && receipt.logs.some(safeReceived), "The receipt does not prove the fixed execution, WETH burn and ETH received by the Safe.");
    const tag = receipt.blockNumber;
    const [safeEth, safeWeth, recipientEth, recipientWeth, nonce] = await Promise.all([rpc("eth_getBalance", [INTENT.safe, tag]), call(INTENT.weth, balanceData(INTENT.safe), null, tag), rpc("eth_getBalance", [INTENT.recipient, tag]), call(INTENT.weth, balanceData(INTENT.recipient), null, tag), call(INTENT.safe, "0xaffed0e0", null, tag)]);
    const after = { safeEth: quantity(safeEth), safeWeth: quantity(safeWeth), recipientEth: quantity(recipientEth), recipientWeth: quantity(recipientWeth) };
    need(quantity(nonce) === 22n && after.safeEth + after.safeWeth >= INTENT.reserve, "The final Safe nonce or reserve could not be confirmed.");
    if (before) need(after.safeEth === before.safeEth + INTENT.wethAmount - INTENT.ethAmount && after.safeWeth === before.safeWeth - INTENT.wethAmount && after.recipientEth === before.recipientEth + INTENT.ethAmount && after.recipientWeth === before.recipientWeth, "The execution succeeded, but other balance changes prevent an exact read-back. Do not send again; inspect the receipt.");
    return { transactionHash: receipt.transactionHash, blockNumber: tag, hash: expectedHash, wethBurn: true, safeReceived: true, nativeCallConfirmed: true, balances: after };
  }
  return { snapshot, simulate, prepare, finalCheck, receiptProof };
}
export {
  BATCH,
  EXEC_DATA,
  HASH_DATA,
  INTENT,
  MULTISEND,
  NATIVE_TRACE,
  RUNTIME,
  START_BLOCK,
  SUCCESS_TOPIC,
  TRANSFER_TOPIC,
  WETH_WITHDRAW,
  approvalData,
  balancesSafe,
  codeHash,
  createReader,
  validateManifest,
  verifySimulation,
  word
};
