import { getWalletHub } from "/wallet-hub-fresh.safe9-195abb319b.session-474a9853ae08.mjs";
import { INTENT, createReader, validateManifest, approvalData } from "./safe-infra-core.mjs";
import { makeRpc } from "./safe-infra-rpc.mjs";
import { isMetaMaskEntry, requireMetaMask } from "./messier-safe-wallet-v1.mjs";
const hub = getWalletHub(window), root = document.getElementById("safe-state"), dialog = document.getElementById("infra-review"), confirm = document.getElementById("review-confirm"), rpc = makeRpc();
const names = ["Qhooks 1", "Qhooks2"], fmt = (n) => (Number(n) / 1e18).toLocaleString("en", { maximumFractionDigits: 6 }), journal = "qhooks-safe-infra-4663-n21";
let reader, state, readError = "", status = "", busy = false, refreshing = false, selecting = false, choices = [], reviewKind = null, revision = 0, promptStarted = false, pending = null;
try {
  const p = JSON.parse(localStorage.getItem(journal) || "null");
  if (p && ["approve", "exec"].includes(p.kind) && /^0x[0-9a-f]{64}$/i.test(p.hash) && /^0x[0-9a-f]{64}$/i.test(p.safeHash)) pending = p;
} catch {
}
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
  n.append(...kids);
  return n;
};
// Direct MetaMask: the owner accounts connect to the page itself, never through QHooks sign-in.
let direct = null;
const current = () => direct || hub.snapshot().current;
const isMetaMaskProvider = (p) => !!p && typeof p.request === "function" && p.isMetaMask === true && !p.isRabby && !p.isBraveWallet && !p.isPhantom && !p.isCoinbaseWallet && !p.isOkxWallet && !p.isTrust;
function metaMaskProvider() {
  const announced = hub.snapshot().wallets.find((w) => /^io\.metamask(\.mobile|\.flask)?$/.test(String(w?.rdns)) && w.provider);
  if (announced) return announced.provider;
  const e = window.ethereum;
  return (Array.isArray(e?.providers) ? e.providers : [e]).find(isMetaMaskProvider) || null;
}
const watched = new WeakSet();
async function directConnect(provider, pick = false) {
  if (pick) await provider.request({ method: "wallet_requestPermissions", params: [{ eth_accounts: {} }] });
  const accounts = await provider.request({ method: pick ? "eth_accounts" : "eth_requestAccounts" });
  const chain = await provider.request({ method: "eth_chainId" });
  if (!accounts?.[0]) throw Error("MetaMask did not share an account.");
  direct = { entry: { provider, rdns: "io.metamask", name: "MetaMask" }, owner: String(accounts[0]).toLowerCase(), chainId: Number(BigInt(chain)) };
  if (!watched.has(provider) && typeof provider.on === "function") {
    watched.add(provider);
    const changed = () => {
      if (busy && !promptStarted) {
        revision++;
        dialog.close();
        say("The owner wallet changed. Review again.");
      }
      render();
    };
    provider.on("accountsChanged", (a) => {
      if (direct?.entry.provider !== provider) return;
      direct = a?.[0] ? { ...direct, owner: String(a[0]).toLowerCase() } : null;
      changed();
    });
    provider.on("chainChanged", (c) => {
      if (direct?.entry.provider !== provider) return;
      direct = { ...direct, chainId: Number(BigInt(c)) };
      // Arriving on Robinhood Chain is the switch this page asked for; the owner check re-reads it before any prompt.
      if (direct.chainId === 4663) render();
      else changed();
    });
  }
}
async function directSwitch() {
  const provider = direct.entry.provider;
  try {
    await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x1237" }] });
  } catch (e) {
    if (e?.code === 4902 || /unrecognized|not added|4902/i.test(e?.message || "")) throw Error("Add Robinhood Chain to MetaMask, then review again.");
    throw e;
  }
  direct = { ...direct, chainId: Number(BigInt(await provider.request({ method: "eth_chainId" }))) };
  return direct;
}
async function useMetaMask(pick = false) {
  if (busy || selecting) return false;
  const provider = metaMaskProvider();
  if (!provider) return false;
  selecting = true;
  choices = [];
  render();
  try {
    await directConnect(provider, pick);
    status = "";
  } catch (e) {
    say(/reject|denied|cancel|4001/i.test(e?.message || "") ? "MetaMask connection cancelled." : e?.message || "MetaMask did not connect.");
  } finally {
    selecting = false;
    render();
    if (!busy) refresh();
  }
  return true;
}
function say(s) {
  status = s;
  document.getElementById("review-status").textContent = s;
  render();
}
function store() {
  try {
    if (pending) localStorage.setItem(journal, JSON.stringify(pending));
    else localStorage.removeItem(journal);
  } catch {
  }
}
async function select(entry) {
  if (busy || selecting) return;
  selecting = true;
  choices = [];
  render();
  try {
    await hub.connect(entry.uuid);
    requireMetaMask(hub.snapshot().current);
  } catch (e) {
    say(e.message || "MetaMask did not connect.");
  } finally {
    selecting = false;
    render();
  }
}
async function connect() {
  if (busy || selecting) return;
  hub.scan();
  if (await useMetaMask()) return;
  choices = hub.snapshot().wallets.filter(isMetaMaskEntry);
  if (choices.length === 1) {
    void select(choices[0]);
    return;
  }
  if (choices.length > 1) {
    render();
    return;
  }
  hub.open();
  const chain = document.getElementById("qhc-mobile-chain");
  if (chain?.querySelector('option[value="4663"]')) chain.value = "4663";
  document.getElementById("qhc-mobile-login")?.focus();
}
document.getElementById("safe-metamask-switch").addEventListener("click", () => {
  if (!busy && !selecting) {
    if (direct) void useMetaMask(true);
    else if (isMetaMaskEntry(hub.snapshot().current?.entry)) hub.open();
    else void connect();
  }
});
async function refresh() {
  if (!reader || refreshing || busy) return;
  refreshing = true;
  render();
  try {
    state = await reader.snapshot();
    readError = "";
  } catch (e) {
    state = null;
    readError = e.message || "The Safe could not be verified.";
  } finally {
    refreshing = false;
    render();
  }
}
function review(kind) {
  if (!state || busy || refreshing || pending) return;
  reviewKind = kind;
  document.getElementById("review-title").textContent = kind === "approve" ? "Approve fixed send" : "Execute fixed send";
  document.getElementById("review-step").textContent = kind === "approve" ? "Step 1 \xB7 Qhooks 1 approves this exact batch. Qhooks2 sends it next." : "Step 2 \xB7 Qhooks2 unwraps 0.77 WETH and sends 0.96 ETH in one Safe transaction.";
  document.getElementById("review-reserve").textContent = "After send: " + fmt(state.safeEth + INTENT.wethAmount - INTENT.ethAmount) + " ETH + " + fmt(state.safeWeth - INTENT.wethAmount) + " WETH in the Safe.";
  document.getElementById("review-status").textContent = "";
  confirm.textContent = kind === "approve" ? "Approve fixed send in MetaMask" : "Send 0.96 ETH";
  dialog.showModal();
}
function closeReview() {
  revision++;
  dialog.close();
  if (busy && !promptStarted) {
    say("Preparation cancelled. Nothing was sent.");
  }
  render();
}
document.getElementById("review-close").addEventListener("click", closeReview);
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeReview();
});
async function ownerCheck(conn) {
  requireMetaMask(conn, current());
  const [chain, accounts] = await Promise.all([conn.entry.provider.request({ method: "eth_chainId" }), conn.entry.provider.request({ method: "eth_accounts" })]);
  if (BigInt(chain) !== 4663n || String(accounts?.[0]).toLowerCase() !== String(conn.owner).toLowerCase()) throw Error("Your wallet account or network changed. Review again.");
}
async function confirmPending(before) {
  if (!pending) return;
  const p = pending;
  let receipt = null;
  for (let i = 0; i < 45; i++) {
    receipt = await rpc("eth_getTransactionReceipt", [p.hash]);
    if (receipt) break;
    await new Promise((r) => setTimeout(r, 2e3));
  }
  if (!receipt) throw Error("Still pending. Do not send again. Use Check pending transaction.");
  if (receipt.status !== "0x1") {
    pending = null;
    store();
    throw Error("The wallet transaction failed. Refresh to check the Safe before retrying.");
  }
  if (p.kind === "exec") {
    const proof = await reader.receiptProof(receipt, p.safeHash, before);
    pending = null;
    store();
    state = await reader.snapshot();
    say("Confirmed: 0.77 WETH unwrapped and 0.96 ETH sent to the infra wallet. The burn, Safe receipt and balances are verified.");
    return proof;
  }
  const tx = await rpc("eth_getTransactionByHash", [p.hash]);
  if (String(tx?.to).toLowerCase() !== INTENT.safe || String(tx.from).toLowerCase() !== INTENT.owners[0] || String(tx.input || tx.data).toLowerCase() !== approvalData(p.safeHash) || BigInt(tx.value) !== 0n) throw Error("This receipt is not the fixed owner approval.");
  state = await reader.snapshot();
  if (state.hash !== p.safeHash || !state.approved[0]) throw Error("The Safe approval could not be read back.");
  pending = null;
  store();
  say("Approved by Qhooks 1. Open this same link with Qhooks2 to send.");
}
confirm.addEventListener("click", async () => {
  if (busy || !reviewKind || !dialog.open || !state || pending) return;
  const kind = reviewKind, token = ++revision, reviewed = state;
  let conn = current();
  busy = true;
  promptStarted = false;
  render();
  try {
    requireMetaMask(conn);
    if (String(conn.chainId) !== "4663") {
      conn = direct ? await directSwitch() : await hub.switchChain("4663");
      if (!conn) throw Error("Switch to Robinhood Chain, then review again.");
    }
    await ownerCheck(conn);
    say("Verifying the Safe, reserve and full batch simulation\u2026");
    const plan = await reader.prepare(kind, conn.owner, reviewed), tx = plan.tx;
    state = plan.snapshot;
    document.getElementById("review-reserve").textContent = "After send: " + fmt(state.safeEth + INTENT.wethAmount - INTENT.ethAmount) + " ETH + " + fmt(state.safeWeth - INTENT.wethAmount) + " WETH in the Safe.";
    if (token !== revision || !dialog.open) throw Error("Preparation cancelled. Nothing was sent.");
    await ownerCheck(conn);
    if (token !== revision || !dialog.open) throw Error("Preparation cancelled. Nothing was sent.");
    say("Simulation passed. This fixed send cannot be undone. Confirm in MetaMask.");
    promptStarted = true;
    const hash = await conn.entry.provider.request({ method: "eth_sendTransaction", params: [tx] });
    if (!/^0x[0-9a-f]{64}$/i.test(hash)) throw Error("The wallet did not return a transaction hash. Check wallet activity before trying again.");
    pending = { hash, kind, safeHash: reviewed.hash };
    store();
    say("Submitted. Checking the receipt and balances\u2026");
    await confirmPending(kind === "exec" ? plan.snapshot : void 0);
    dialog.close();
  } catch (e) {
    say(!pending && /reject|denied|cancel|4001/i.test(e?.message || "") ? "Cancelled. Nothing was sent." : e.message || "The send could not be verified.");
  } finally {
    busy = false;
    promptStarted = false;
    await refresh();
    render();
  }
});
async function checkPending() {
  if (busy || !pending) return;
  busy = true;
  render();
  try {
    await confirmPending();
  } catch (e) {
    say(e.message);
  } finally {
    busy = false;
    await refresh();
    render();
  }
}
function render() {
  const conn = current(), mm = isMetaMaskEntry(conn?.entry), i = INTENT.owners.indexOf(String(conn?.owner).toLowerCase());
  const header = document.getElementById("safe-metamask-switch");
  header.textContent = mm ? "MetaMask \xB7 " + conn.owner.slice(0, 6) + "\u2026" + conn.owner.slice(-4) : "Use MetaMask";
  header.disabled = busy || selecting;
  confirm.disabled = busy;
  confirm.setAttribute("aria-busy", String(busy));
  let label = "Connect MetaMask owner", action = connect, note = "Use the MetaMask Safe owner accounts. Connecting does not send funds.", disabled = busy || refreshing || selecting;
  if (!state) {
    disabled = true;
    label = readError ? "Safe verification stopped" : "Checking the live Safe\u2026";
    note = readError || "Reading contract identities, fixed nonce, owners and balances.";
  } else if (state.done) {
    disabled = true;
    label = "Transfer complete";
    note = "ExecutionSuccess, WETH burn and the fixed ETH send are confirmed. This page cannot send again.";
  } else if (pending) {
    label = "Check pending transaction";
    action = checkPending;
    note = "A transaction was submitted. Check it before making any new request.";
  } else if (mm && i < 0) {
    label = "Choose a Safe owner";
    action = () => (direct ? void useMetaMask(true) : hub.open());
    note = "This account is not one of the two designated Safe owners. Switch accounts in MetaMask.";
  } else if (mm && i === 0) {
    if (state.approved[0]) {
      disabled = true;
      label = "Waiting for Qhooks2";
      note = "Qhooks 1 approved. Open this same link with Qhooks2 to execute.";
    } else {
      label = "Step 1 \xB7 Review approval";
      action = () => review("approve");
      note = "Approves only nonce 21 and this fixed batch. The approval itself moves no funds.";
    }
  } else if (mm && i === 1) {
    if (!state.approved[0]) {
      disabled = true;
      label = "Waiting for Qhooks 1";
      note = "Qhooks 1 must approve the exact fixed hash first.";
    } else {
      label = "Step 2 \xB7 Review and send";
      action = () => review("exec");
      note = "Unwraps 0.77 WETH, then sends 0.96 ETH. No allowance or gas refund.";
    }
  }
  if (busy) label = "Checking transaction\u2026";
  else if (selecting) label = "Connecting MetaMask\u2026";
  const button = el("button", { class: "go", type: "button", disabled, "data-infra-action": true }, label);
  button.addEventListener("click", action);
  const refreshButton = el("button", { class: "refresh", type: "button", disabled: busy || refreshing }, refreshing ? "Checking\u2026" : "Refresh");
  refreshButton.addEventListener("click", refresh);
  const rows = [el("div", { class: "meta" }, el("span", {}, "Fixed Safe nonce 21"), refreshButton), el("p", { class: "safe-wallet-current" }, conn ? (mm ? "MetaMask" : "Other wallet") + " \xB7 " + conn.owner : "No MetaMask owner connected"), el("div", { class: "owners" }, ...INTENT.owners.map((a, j) => el("div", { class: "owner" }, el("div", {}, names[j], el("small", {}, a.slice(0, 8) + "\u2026" + a.slice(-4))), el("span", { class: "badge" }, state?.done ? "Complete" : state?.approved[j] ? "Approved" : "Not approved")))), button, el("p", { class: "notice" }, note), el("p", { class: "status", role: "status", "aria-live": "polite" }, status)];
  if (state) rows.push(el("div", { class: "balance-readback" }, el("div", {}, el("small", {}, "SAFE NOW"), el("strong", {}, fmt(state.safeEth) + " ETH"), el("strong", {}, fmt(state.safeWeth) + " WETH")), el("div", {}, el("small", {}, state.done ? "RECEIVING WALLET" : "SAFE AFTER SEND"), el("strong", {}, fmt(state.done ? state.recipientEth : state.safeEth + INTENT.wethAmount - INTENT.ethAmount) + " ETH"), el("strong", {}, fmt(state.done ? state.recipientWeth : state.safeWeth - INTENT.wethAmount) + " WETH"))));
  for (const entry of choices) {
    const b = el("button", { class: "secondary", type: "button", disabled: busy || selecting }, entry.name || "MetaMask");
    b.addEventListener("click", () => select(entry));
    rows.push(b);
  }
  if (!mm) rows.push(el("a", { class: "safe-phone-link", href: "https://metamask.app.link/dapp/qhooks.com/safe-infra-send.html" }, "Open this page in MetaMask"));
  const hash = pending?.hash || state?.done?.transactionHash;
  if (hash) rows.push(el("a", { class: "text-link", href: "https://robinhoodchain.blockscout.com/tx/" + hash, target: "_blank", rel: "noopener noreferrer" }, "View transaction on-chain"));
  root.replaceChildren(...rows);
  root.setAttribute("aria-busy", String(busy || refreshing));
}
render();
if (location.search) {
  readError = "Open the fixed /safe-infra-send.html link without extra parameters.";
  render();
} else fetch("/safe-infra-send.json", { cache: "no-store" }).then((r) => {
  if (!r.ok) throw Error("The fixed transfer manifest is unavailable.");
  return r.json();
}).then((m) => {
  reader = createReader(rpc, validateManifest(m));
  return refresh();
}).catch((e) => {
  readError = e.message;
  render();
});
hub.subscribe(() => {
  if (busy && !promptStarted) {
    revision++;
    dialog.close();
    say("The owner wallet changed. Review again.");
  }
  render();
  if (!busy) refresh();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
