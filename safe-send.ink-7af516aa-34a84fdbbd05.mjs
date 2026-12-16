import { getWalletHub } from "/wallet-hub-fresh.safe9-195abb319b.session-474a9853ae08.walletloop-b80e46034cb3.ink-7af516aa-2738cba09389.mjs";
import { SEND, createReader } from "./safe-send-core.mjs";
import { makeRpc } from "./safe-send-rpc.mjs";
import { isMetaMaskEntry, requireMetaMask } from "./messier-safe-wallet-v1.mjs";
const hub = getWalletHub(window), root = document.getElementById("safe-state"), dialog = document.getElementById("send-review"), confirm = document.getElementById("review-confirm"), rpc = makeRpc();
const names = ["Qhooks 1", "Qhooks2"], journal = "qhooks-safe-send-4663", memory = "qhooks-safe-send-approved-4663";
const short = (a) => a.slice(0, 6) + "…" + a.slice(-4);
const units = (v, d) => {
  const base = 10n ** BigInt(d), whole = (v / base).toLocaleString("en-US"), frac = d ? (v % base).toString().padStart(d, "0").slice(0, 2).replace(/0+$/, "") : "";
  return whole + (frac ? "." + frac : "");
};
let reader, state, readError = "", status = "", busy = false, refreshing = false, selecting = false, choices = [], reviewKind = null, revision = 0, promptStarted = false, pending = null;
const load = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch {
    return null;
  }
};
const save = (k, v) => {
  try {
    if (v) localStorage.setItem(k, JSON.stringify(v));
    else localStorage.removeItem(k);
  } catch {
  }
};
{
  const p = load(journal);
  if (p && ["approve", "exec"].includes(p.kind) && /^0x[0-9a-f]{64}$/i.test(p.hash) && /^0x[0-9a-f]{64}$/i.test(p.safeHash) && Array.isArray(p.amounts) && p.amounts.length === SEND.tokens.length) pending = p;
}
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
  n.append(...kids);
  return n;
};
const amountLines = (amounts) => SEND.tokens.map((t, i) => [t, amounts[i], state?.decimals?.[i] ?? 18]).filter(([, a]) => a > 0n).map(([t, a, d]) => el("p", { class: "amount" }, units(a, d) + " ", el("span", {}, t.symbol)));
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
    state = await reader.snapshot(load(memory));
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
  if (!state?.plan || busy || refreshing || pending) return;
  reviewKind = kind;
  document.getElementById("review-title").textContent = kind === "approve" ? "Approve this send" : "Send to your wallet";
  document.getElementById("review-step").textContent = kind === "approve" ? "Step 1 \xB7 This owner approves this exact send. The other owner sends it next. Approving moves nothing." : "Step 2 \xB7 This owner sends it. The tokens leave the Safe in one transaction.";
  document.getElementById("review-amounts").replaceChildren(...amountLines(state.plan.amounts));
  document.getElementById("review-status").textContent = "";
  confirm.textContent = kind === "approve" ? "Approve in MetaMask" : "Send in MetaMask";
  dialog.showModal();
}
function closeReview() {
  revision++;
  dialog.close();
  if (busy && !promptStarted) say("Preparation cancelled. Nothing was sent.");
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
async function confirmPending() {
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
    save(journal, null);
    throw Error("The wallet transaction failed. Refresh to check the Safe before retrying.");
  }
  const plan = { amounts: p.amounts.map((a) => BigInt(a)), execData: p.execData };
  await reader.receiptProof(receipt, p.kind, plan, p.safeHash);
  pending = null;
  save(journal, null);
  if (p.kind === "exec") {
    save(memory, null);
    say("Sent. The tokens are in your main wallet " + short(SEND.recipient) + ". The Safe execution and each transfer are verified on-chain.");
  } else say("Approved. Now switch MetaMask to the other owner account and open this page again to send.");
}
confirm.addEventListener("click", async () => {
  if (busy || !reviewKind || !dialog.open || !state?.plan || pending) return;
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
    say("Checking the Safe and simulating the full send…");
    const prepared = await reader.prepare(kind, conn.owner, reviewed, load(memory)), tx = prepared.tx;
    state = prepared.snapshot;
    if (token !== revision || !dialog.open) throw Error("Preparation cancelled. Nothing was sent.");
    await ownerCheck(conn);
    if (token !== revision || !dialog.open) throw Error("Preparation cancelled. Nothing was sent.");
    say("Simulation passed. Confirm in MetaMask.");
    promptStarted = true;
    const hash = await conn.entry.provider.request({ method: "eth_sendTransaction", params: [tx] });
    if (!/^0x[0-9a-f]{64}$/i.test(hash)) throw Error("The wallet did not return a transaction hash. Check wallet activity before trying again.");
    const amounts = state.plan.amounts.map(String);
    pending = { hash, kind, safeHash: state.hash, amounts, execData: state.plan.execData };
    save(journal, pending);
    if (kind === "approve") save(memory, { nonce: String(state.nonce), amounts });
    say("Submitted. Checking the receipt…");
    await confirmPending();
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
  const conn = current(), mm = isMetaMaskEntry(conn?.entry), i = SEND.owners.indexOf(String(conn?.owner).toLowerCase());
  const header = document.getElementById("safe-metamask-switch");
  header.textContent = mm ? "MetaMask \xB7 " + short(conn.owner) : "Use MetaMask";
  header.disabled = busy || selecting;
  confirm.disabled = busy;
  confirm.setAttribute("aria-busy", String(busy));
  document.getElementById("send-amounts").replaceChildren(...state?.plan ? amountLines(state.plan.amounts) : [el("p", { class: "amount" }, state?.empty ? "Nothing yet" : "…")]);
  let label = "Connect MetaMask owner", action = connect, note = "Use one of the two MetaMask Safe owner accounts. Connecting moves nothing.", disabled = busy || refreshing || selecting;
  if (!state) {
    disabled = true;
    label = readError ? "Safe check stopped" : "Checking the live Safe…";
    note = readError || "Reading the Safe owners, nonce and token balances.";
  } else if (pending) {
    label = "Check pending transaction";
    action = checkPending;
    note = "A transaction was submitted. Check it before doing anything else.";
  } else if (state.empty) {
    disabled = true;
    label = "Nothing in the Safe to send";
    note = state.flyBal.some((b) => b > 0n) ? "The fees are still in the flywheel. Send them to the Safe first, then come back." : "No RATCHET or WATT in the Safe or the flywheel right now.";
  } else if (state.nonce !== state.pendingNonce) {
    disabled = true;
    label = "Safe transaction pending";
    note = "Another Safe transaction is in flight. Refresh in a minute.";
  } else if (mm && i < 0) {
    label = "Choose a Safe owner";
    action = () => (direct ? void useMetaMask(true) : hub.open());
    note = "This MetaMask account is not one of the two Safe owners. Switch accounts in MetaMask.";
  } else if (mm && state.approved[1 - i]) {
    label = "Step 2 \xB7 Review and send";
    action = () => review("exec");
    note = names[1 - i] + " approved. This sends the amounts above to " + short(SEND.recipient) + ".";
  } else if (mm && state.approved[i]) {
    disabled = true;
    label = "Waiting for " + names[1 - i];
    note = "You approved. Switch MetaMask to " + names[1 - i] + " and open this page again to send.";
  } else if (mm) {
    label = "Step 1 \xB7 Review approval";
    action = () => review("approve");
    note = "Approves only this exact send. The approval itself moves nothing.";
  }
  if (busy) label = "Checking transaction…";
  else if (selecting) label = "Connecting MetaMask…";
  const button = el("button", { class: "go", type: "button", disabled, "data-send-action": true }, label);
  button.addEventListener("click", action);
  const refreshButton = el("button", { class: "refresh", type: "button", disabled: busy || refreshing }, refreshing ? "Checking…" : "Refresh");
  refreshButton.addEventListener("click", refresh);
  const rows = [
    el("div", { class: "meta" }, el("span", {}, state ? "Safe nonce " + state.nonce : "Safe"), refreshButton),
    el("p", { class: "safe-wallet-current" }, conn ? (mm ? "MetaMask" : "Other wallet") + " \xB7 " + conn.owner : "No MetaMask owner connected"),
    el("div", { class: "owners" }, ...SEND.owners.map((a, j) => el("div", { class: "owner" }, el("div", {}, names[j], el("small", {}, a.slice(0, 8) + "…" + a.slice(-4))), el("span", { class: "badge" }, state?.approved[j] ? "Approved" : "Not approved")))),
    button,
    el("p", { class: "notice" }, note),
    el("p", { class: "status", role: "status", "aria-live": "polite" }, status)
  ];
  if (state) rows.push(el("div", { class: "balance-readback" }, ...SEND.tokens.map((t, j) => el("div", {}, el("small", {}, t.symbol), el("strong", {}, "Safe " + units(state.safeBal[j], state.decimals[j])), el("strong", {}, "Flywheel " + units(state.flyBal[j], state.decimals[j]))))));
  if (state?.flyBal?.some((b) => b > 0n)) rows.push(el("a", { class: "text-link", href: "/flywheel" }, "Send flywheel fees to the Safe"));
  for (const entry of choices) {
    const b = el("button", { class: "secondary", type: "button", disabled: busy || selecting }, entry.name || "MetaMask");
    b.addEventListener("click", () => select(entry));
    rows.push(b);
  }
  if (!mm) rows.push(el("a", { class: "safe-phone-link", href: "https://metamask.app.link/dapp/qhooks.com/safe-send.html" }, "Open this page in MetaMask"));
  if (pending?.hash) rows.push(el("a", { class: "text-link", href: "https://robinhoodchain.blockscout.com/tx/" + pending.hash, target: "_blank", rel: "noopener noreferrer" }, "View transaction on-chain"));
  root.replaceChildren(...rows);
  root.setAttribute("aria-busy", String(busy || refreshing));
}
render();
reader = createReader(rpc);
void refresh();
(async () => {
  const provider = metaMaskProvider();
  if (!provider || direct) return;
  try {
    const accounts = await provider.request({ method: "eth_accounts" });
    if (accounts?.[0] && !direct && !selecting) {
      await directConnect(provider);
      render();
    }
  } catch {
  }
})();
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
