const allowed = /* @__PURE__ */ new Set(["eth_chainId", "eth_getBlockByNumber", "eth_getBalance", "eth_getCode", "eth_getStorageAt", "eth_call", "eth_getLogs", "eth_getTransactionReceipt", "eth_getTransactionByHash", "eth_estimateGas", "eth_simulateV1"]);
function makeRpc(fetcher = fetch) {
  let queue = [], scheduled = false, id = 0;
  async function flush() {
    scheduled = false;
    const jobs = queue;
    queue = [];
    try {
      const response = await fetcher("https://rpc.mainnet.chain.robinhood.com", {
        qhooksReadPurpose: 'transaction', method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(jobs.map((j) => j.request)), signal: AbortSignal.timeout(15e3) });
      if (!response.ok) throw Error("Live Robinhood Chain reads are unavailable. Nothing new was sent.");
      const raw = await response.json();
      if (!Array.isArray(raw) || raw.length !== jobs.length) throw Error("The network response is incomplete. Nothing new was sent.");
      const ids = new Set(raw.map((x) => x.id));
      if (ids.size !== jobs.length || jobs.some((j) => !ids.has(j.request.id)) || raw.some((x) => x.error || x.result === void 0 || x.result === null && jobs.find((j) => j.request.id === x.id)?.request.method !== "eth_getTransactionReceipt")) throw Error("A live network read failed. Refresh before continuing.");
      for (const job of jobs) job.resolve(raw.find((x) => x.id === job.request.id).result);
    } catch (error) {
      for (const job of jobs) job.reject(error);
    }
  }
  return (method, params) => new Promise((resolve, reject) => {
    if (!allowed.has(method)) {
      reject(Error("Only read-only RPC methods are allowed."));
      return;
    }
    queue.push({ request: { jsonrpc: "2.0", id: ++id, method, params }, resolve, reject });
    if (!scheduled) {
      scheduled = true;
      setTimeout(flush, 0);
    }
  });
}
export {
  makeRpc
};
