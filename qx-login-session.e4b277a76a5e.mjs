// app/src/wallet/live-provider.ts
var same = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
function liveLoginProvider({ userId, owner, read, getProvider }) {
  const current = () => {
    const c = read();
    if (c.userId !== userId || !same(c.owner, owner) || !c.wallet || !same(c.wallet.address, owner)) throw Error("Your QHooks login changed. Review this action again.");
    return c.wallet;
  };
  const provider = async () => {
    const wallet = current(), p = await (getProvider ? getProvider(wallet) : wallet.getEthereumProvider());
    current();
    return p;
  };
  return Object.freeze({ async request(args) {
    const wallet = current();
    if (args.method === "wallet_switchEthereumChain" && wallet.switchChain) {
      const value = args.params?.[0]?.chainId;
      if (!/^0x[0-9a-f]+$/i.test(value ?? "")) throw Error("Choose a supported network.");
      const id = Number(BigInt(value));
      if (!Number.isSafeInteger(id) || id <= 0) throw Error("Choose a supported network.");
      await wallet.switchChain(id);
      current();
      const deadline = Date.now() + 2e4;
      while (true) {
        const chain = current().chainId?.replace(/^eip155:/, "");
        if (!chain || Number(chain) === id) break;
        if (Date.now() >= deadline) throw Error("The network switch did not finish. Your QHooks login is kept.");
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      current();
      return null;
    }
    const p = await provider(), result = await p.request(args);
    if (args.method === "eth_sendTransaction" && typeof result === "string" && /^0x[0-9a-f]{64}$/i.test(result)) return result;
    current();
    return result;
  } });
}

// app/src/wallet/login-pair.ts
var key = (id) => "qhooks:session:wallet-pair:" + id;
var same2 = (a, b) => !!a && !!b && (a.startsWith("0x") ? a.toLowerCase() === b.toLowerCase() : a === b);
function readLoginPair(id) {
  try {
    const p = JSON.parse(localStorage.getItem(key(id)) ?? "null");
    if (p?.userId === id && ["qhooks", "phantom", "injected"].includes(p.kind) && (p.evm == null || typeof p.evm === "string" && /^0x[0-9a-f]{40}$/i.test(p.evm)) && (p.solana == null || typeof p.solana === "string" && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(p.solana))) return p;
  } catch {
  }
}
function saveLoginPair(p) {
  const previous = readLoginPair(p.userId);
  const saved = previous?.kind === p.kind ? previous : void 0;
  try {
    localStorage.setItem(key(p.userId), JSON.stringify({ ...p, evm: p.evm ?? saved?.evm, solana: p.solana ?? saved?.solana }));
  } catch {
  }
}
function planLoginPair(userId, accounts, saved, login) {
  const wallets = accounts.filter((a) => a.type === "wallet" && a.address);
  const family = (w) => w.chainType === "solana" ? "solana" : "evm";
  const embedded = (f) => wallets.find((w) => family(w) === f && w.walletClientType === "privy");
  const incoming = login?.type === "wallet" && wallets.find((w) => same2(w.address, login.address));
  const kind = incoming && incoming.walletClientType !== "privy" ? family(incoming) === "solana" && ["phantom", "solflare"].includes(incoming.walletClientType ?? "") ? "phantom" : family(incoming) === "evm" ? "injected" : "qhooks" : saved?.userId === userId ? saved.kind : "qhooks";
  const select = (f) => {
    const external = f === "evm" ? kind === "injected" : kind === "phantom";
    const expected = incoming && family(incoming) === f && external ? incoming.address : saved?.userId === userId && saved.kind === kind ? saved[f] : void 0;
    const valid = (w) => family(w) === f && (external ? w.walletClientType !== "privy" && (f !== "solana" || ["phantom", "solflare"].includes(w.walletClientType ?? "")) : w.walletClientType === "privy");
    if (expected) return wallets.find((w) => same2(w.address, expected) && valid(w))?.address;
    return external ? void 0 : embedded(f)?.address;
  };
  return { userId, kind, evm: select("evm"), solana: select("solana") };
}

// legacy/session-pair.ts
var same3 = (a, b) => !!a && !!b && (a.startsWith("0x") ? a.toLowerCase() === b.toLowerCase() : a === b);
var fail = () => Object.assign(Error("Your QHooks login changed. Review this action again."), { code: 4900 });
function createClassicLoginPairSession({ publish = (_state) => {
} } = {}) {
  let input = null, pair, evm, solana;
  let intent;
  let evmGeneration = 0, solGeneration = 0, evmIdentity = "", solIdentity = "", dead = false, waitingForLoginWallet = false, blockedUser = null;
  let injected = null;
  const snapshot = () => ({
    ready: input?.ready === true,
    authenticated: input?.authenticated === true && input?.user?.id !== blockedUser,
    userId: input?.user?.id,
    pair,
    hasWallet: !!evm,
    evmRevision: evmGeneration,
    evmChainId: evm?.chainId,
    awaitingLoginWallet: waitingForLoginWallet,
    sessionReady: !!(input?.ready && input.authenticated && !waitingForLoginWallet && evm && solana && solAccount()),
    solanaWallet: solana ? { address: solana.address, name: solana.standardWallet?.name || "QHooks Solana" } : null
  });
  function solAccount() {
    return solana?.standardWallet?.accounts?.find((a) => a.address === pair?.solana);
  }
  function active() {
    return !!(!dead && input?.ready && input.authenticated && !waitingForLoginWallet && pair && pair.userId === input.user?.id);
  }
  function notify() {
    publish(snapshot());
  }
  function clearInjected() {
    injected?.stop();
    injected = null;
  }
  function invalidate() {
    blockedUser = input?.user?.id ?? blockedUser;
    clearInjected();
    evmGeneration++;
    solGeneration++;
    evmIdentity = "";
    solIdentity = "";
    pair = void 0;
    evm = void 0;
    solana = void 0;
    input = null;
    notify();
  }
  return Object.freeze({
    chooseLogin(choice) {
      intent = choice;
    },
    observe(next) {
      if (dead) return snapshot();
      input = next;
      if (next.ready && !next.authenticated) blockedUser = null;
      if (next.authenticated && next.user?.id === blockedUser) return snapshot();
      if (!next.authenticated || !next.user?.id) {
        clearInjected();
        evmGeneration++;
        solGeneration++;
        evmIdentity = "";
        solIdentity = "";
        pair = void 0;
        evm = void 0;
        solana = void 0;
        return snapshot();
      }
      const accounts = next.user.linkedAccounts || next.user.linked_accounts || [];
      let incoming;
      if (intent?.address && !intent.qhooks) incoming = accounts.find((a) => a.type === "wallet" && a.walletClientType !== "privy" && (intent.family === "solana" ? a.chainType === "solana" && ["phantom", "solflare"].includes(a.walletClientType ?? "") : a.chainType !== "solana") && (intent.address ? same3(a.address, intent.address) : (a.chainType === "solana" ? next.solanaWallets : next.evmWallets).some((w) => same3(w.address, a.address))));
      waitingForLoginWallet = !!(intent?.family && !incoming);
      const saved = intent?.qhooks ? { userId: next.user.id, kind: "qhooks" } : readLoginPair(next.user.id);
      pair = planLoginPair(next.user.id, accounts, saved, incoming);
      const evmKey = JSON.stringify([next.user.id, pair.kind, pair.evm]), solKey = JSON.stringify([next.user.id, pair.kind, pair.solana]);
      if (evmKey !== evmIdentity) {
        clearInjected();
        evmGeneration++;
        evmIdentity = evmKey;
        evm = void 0;
      }
      if (solKey !== solIdentity) {
        solGeneration++;
        solIdentity = solKey;
        solana = void 0;
      }
      evm = injected?.userId === pair.userId && same3(injected.address, pair.evm) ? injected.wallet : next.evmWallets.find((w) => same3(w.address, pair.evm)) || (same3(evm?.address, pair.evm) ? evm : void 0);
      solana = next.solanaWallets.find((w) => w.address === pair.solana) || (solana?.address === pair.solana ? solana : void 0);
      if (!intent || intent.qhooks || incoming) {
        saveLoginPair(pair);
        if (pair.evm && pair.solana) intent = void 0;
      }
      return snapshot();
    },
    missingEmbeddedFamilies() {
      if (!active() || !pair || !input?.user) return [];
      const accounts = input.user.linkedAccounts || input.user.linked_accounts || [];
      return ["evm", "solana"].filter((f) => (f === "evm" ? pair.kind !== "injected" : pair.kind !== "phantom") && !accounts.some((a) => a.type === "wallet" && a.walletClientType === "privy" && (f === "solana" ? a.chainType === "solana" : a.chainType !== "solana")));
    },
    publish: notify,
    snapshot,
    async attachInjected({ address, provider }) {
      if (!active() || pair?.kind !== "injected" || !same3(address, pair.evm)) throw fail();
      if (injected?.provider === provider && injected.userId === pair.userId && same3(injected.address, address)) return;
      const expected = evmGeneration, userId = pair.userId;
      const accounts = await provider.request({ method: "eth_accounts" }), chain = await provider.request({ method: "eth_chainId" });
      if (!active() || evmGeneration !== expected || pair?.userId !== userId || !Array.isArray(accounts) || !accounts.some((a) => same3(a, address)) || !/^0x[0-9a-f]+$/i.test(chain || "") || BigInt(chain) <= 0n) throw fail();
      clearInjected();
      const wallet = { address, chainId: "eip155:" + BigInt(chain), walletClientType: "injected", connectorType: "injected", getEthereumProvider: async () => provider, switchChain: async (id) => {
        await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x" + Number(id).toString(16) }] });
      } };
      const changed = (id) => {
        if (/^0x[0-9a-f]+$/i.test(id || "") && injected?.provider === provider) {
          wallet.chainId = "eip155:" + BigInt(id);
          notify();
        }
      };
      provider.on?.("chainChanged", changed);
      injected = { userId, address, provider, wallet, stop: () => provider.removeListener?.("chainChanged", changed) };
      evm = wallet;
      notify();
    },
    evmWallet() {
      if (!active() || !evm || !same3(evm.address, pair?.evm)) throw fail();
      return evm;
    },
    solanaSession() {
      const account = solAccount();
      if (!active() || !solana?.standardWallet || !account) return null;
      const expected = solGeneration, userId = pair.userId, address = pair.solana, wallet = solana.standardWallet;
      return { wallet: solana.standardWallet, account, isCurrent: () => active() && solGeneration === expected && pair?.userId === userId && pair?.solana === address && solana?.standardWallet === wallet && !!solAccount() };
    },
    guardEvmProvider(provider, options = {}) {
      if (!active() || !evm || !pair?.evm) throw fail();
      const expected = evmGeneration, owner = pair.evm, userId = pair.userId;
      const live = liveLoginProvider({ userId, owner, read: () => ({ userId: active() ? pair?.userId : void 0, owner: pair?.evm, wallet: evm }), getProvider: options.getProvider });
      const check = () => {
        if (!active() || evmGeneration !== expected || !same3(pair?.evm, owner)) throw fail();
      };
      return Object.freeze({
        async request(args) {
          check();
          if (args?.method === "eth_accounts" || args?.method === "eth_requestAccounts") {
            const accounts = await live.request({ method: "eth_accounts" });
            check();
            return Array.isArray(accounts) && accounts.some((a) => same3(a, owner)) ? [owner] : [];
          }
          const signing = ["eth_sendTransaction", "eth_signTypedData_v4", "personal_sign"].includes(args?.method);
          if (signing) {
            const from = args.method === "eth_sendTransaction" ? args.params?.[0]?.from : args.method === "eth_signTypedData_v4" ? args.params?.[0] : args.params?.[1];
            if (from && !same3(from, owner)) throw fail();
            const accounts = await live.request({ method: "eth_accounts" });
            check();
            if (!Array.isArray(accounts) || !accounts.some((a) => same3(a, owner))) throw fail();
          }
          const result = await live.request(args);
          if (args?.method === "eth_sendTransaction" && /^0x[0-9a-f]{64}$/i.test(result || "")) return result;
          check();
          return result;
        },
        on: (event, listener) => provider.on(event, listener),
        removeListener: (event, listener) => provider.removeListener(event, listener)
      });
    },
    invalidate,
    dispose() {
      if (dead) return;
      invalidate();
      dead = true;
      intent = void 0;
    }
  });
}

// legacy/provision.ts
function createClassicPairProvisioner({ read, missing, create, changed = (_state) => {
} }) {
  const tried = /* @__PURE__ */ new Set();
  let pending = null, dead = false;
  const current = (id) => !dead && read().ready && read().authenticated && read().userId === id;
  async function ensure({ retry = false } = {}) {
    const state = read(), id = state.userId;
    if (dead || !state.ready || !state.authenticated || !id) throw Error("Sign in to QHooks to finish wallet setup.");
    if (pending?.userId === id) return pending.promise;
    if (pending) {
      await pending.promise.catch(() => {
      });
      if (!current(id)) throw Error("Your QHooks login changed.");
      return ensure({ retry });
    }
    if (!retry && tried.has(id)) return;
    tried.add(id);
    const required = missing();
    if (!required.length) return;
    changed({ busy: true, error: null });
    let setupError = null;
    const promise = Promise.resolve().then(async () => {
      for (const family of required) {
        if (!current(id)) throw Error("Your QHooks login changed.");
        if (missing().includes(family)) await create(family);
      }
      if (!current(id)) throw Error("Your QHooks login changed.");
    }).catch((error) => {
      setupError = "QHooks wallet setup could not finish. Continue setup from this login.";
      throw error;
    }).finally(() => {
      if (pending?.promise === promise) {
        pending = null;
        if (current(id)) changed({ busy: false, error: setupError });
      }
    });
    pending = { userId: id, promise };
    return promise;
  }
  return Object.freeze({ ensure, dispose() {
    dead = true;
  } });
}
export {
  createClassicLoginPairSession,
  createClassicPairProvisioner
};
