// Robinhood Chain public RPC first, then the second public endpoint the site already uses (same chain, read-only).
const URLS = ["https://rpc.mainnet.chain.robinhood.com", "https://robinhood.rpc.pinax.network"];
const allowed = /* @__PURE__ */ new Set(["eth_chainId", "eth_getBlockByNumber", "eth_getBalance", "eth_getCode", "eth_getStorageAt", "eth_call", "eth_getLogs", "eth_getTransactionReceipt", "eth_getTransactionByHash", "eth_estimateGas", "eth_simulateV1"]);
function makeRpc(fetcher = fetch, pause = (ms) => new Promise((r) => setTimeout(r, ms))) {
  let queue = [], scheduled = false, id = 0;
  // The public RPC rate-limits (429) and intermittently answers with a duplicated CORS header, which browsers report as a failed fetch.
  // Reads are safe to retry: try the batch, then each request on its own, each with a few short retries.
  async function once(body) {
    let last;
    for (let attempt = 0; attempt < 5; attempt++) {
      if (attempt) await pause(250 * attempt);
      let response;
      try {
        response = await fetcher(URLS[attempt % URLS.length], {
          qhooksReadPurpose: 'transaction', method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify(body), signal: AbortSignal.timeout(15e3) });
      } catch (e) {
        last = e;
        continue;
      }
      if (response.status === 429 || response.status >= 500) {
        last = Error("busy");
        await pause(700 * (attempt + 1));
        continue;
      }
      if (!response.ok) throw Error("Live Robinhood Chain reads are unavailable. Nothing new was sent.");
      return response.json();
    }
    throw last?.name === "TimeoutError" || !last ? Error("Live Robinhood Chain reads are unavailable. Nothing new was sent.") : Error("Live Robinhood Chain reads are unavailable. Nothing new was sent.");
  }
  async function post(requests) {
    try {
      return await once(requests);
    } catch (e) {
      if (requests.length < 2) throw e;
    }
    const out = [];
    for (const r of requests) {
      const one = await once([r]);
      if (!Array.isArray(one) || one.length !== 1) throw Error("The network response is incomplete. Nothing new was sent.");
      out.push(one[0]);
    }
    return out;
  }
  async function flush() {
    scheduled = false;
    const jobs = queue;
    queue = [];
    try {
      const raw = await post(jobs.map((j) => j.request));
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
