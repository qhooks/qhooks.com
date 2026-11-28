/* texel-art.js: "Make art with AI" for the one-screen launcher (Claude, 2026-11-28). Token art from Texel
   (texel.run, Robinhood Chain), paid per image by the creator's own wallet with x402: an EIP-3009 USDG authorization
   on Robinhood Chain (eip155:4663), signed in the wallet with eth_signTypedData_v4. QHooks never pays, never signs
   and never holds the payment; /api/texel/outputs only forwards the request and the signed retry to Texel, because
   Texel's API sends no CORS headers (probe 2026-11-28).
   Flow per image: POST unpaid -> 402 + PAYMENT-REQUIRED (the price, shown before any signature) -> the wallet signs
   -> the same POST with PAYMENT-SIGNATURE -> 200 ready, or 202 + id -> GET /api/texel/outputs/<id> until ready.
   The terms are pinned: only USDG on Robinhood Chain, to Texel's payTo, up to MAX_MICROS per image. A 402 that asks
   for anything else is refused before the wallet opens. No template literals. */
(function (root) {
  "use strict";
  var TERMS = { network: "eip155:4663", chainId: 4663, chainHex: "0x1237", asset: "0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168",
    payTo: "0x0F9Ca8534Fe3E2282d3E483861319381219445f0", name: "Global Dollar", version: "1", decimals: 6, maxLife: 120 };
  /* 0.05 USDG per image at most (the 402 on 2026-11-28 asked 0.002936 for one 1024x1024 flux-schnell image). */
  var MAX_MICROS = 50000;
  var MODEL = "flux-schnell", SIDE = 1024, MAX_IMAGES = 4, POLL_MS = 3000, POLL_FOR = 120000;
  var RPC = ["https://rpc.mainnet.chain.robinhood.com", "/api/rpc/4663"];
  var STYLES = [["logo", "Clean logo", "bold flat vector token logo, centered emblem, plain background"],
    ["noir", "Noir", "noir poster, high contrast, deep shadows, single light"],
    ["pixel", "Pixel", "pixel art icon, crisp 32-bit sprite, centered"],
    ["render", "3D", "3D rendered emblem, studio light, centered object"]];
  var TYPES = {
    EIP712Domain: [{ name: "name", type: "string" }, { name: "version", type: "string" }, { name: "chainId", type: "uint256" }, { name: "verifyingContract", type: "address" }],
    TransferWithAuthorization: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "value", type: "uint256" },
      { name: "validAfter", type: "uint256" }, { name: "validBefore", type: "uint256" }, { name: "nonce", type: "bytes32" }]
  };
  function api() { return (root.QH_API || "") + "/api/texel/outputs"; }
  function lc(v) { return String(v == null ? "" : v).toLowerCase(); }
  function b64json(s) { var bin = root.atob(s), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return JSON.parse(new TextDecoder().decode(b)); }
  function tob64json(v) { var b = new TextEncoder().encode(JSON.stringify(v)), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return root.btoa(s); }
  function err(text, code) { var e = new Error(text); e.stop = true; if (code) e.code = code; return e; }

  function prompt(name, style) {
    var st = STYLES.filter(function (x) { return x[0] === style; })[0] || STYLES[0], n = String(name || "").trim();
    return (n ? n + ", " : "") + st[2];
  }
  /* PAYMENT-REQUIRED header -> x402 v2 object. Throws a sentence. */
  function parseRequired(header) {
    if (typeof header !== "string" || !header || header.length > 16384) throw err("Texel did not send a price. Try again.");
    var v; try { v = b64json(header); } catch (e) { throw err("Texel's price was unreadable. Try again."); }
    if (!v || v.x402Version !== 2 || !Array.isArray(v.accepts)) throw err("Texel's price was unreadable. Try again.");
    return v;
  }
  /* The one accepted entry that matches the pinned terms exactly, or a refusal before any signature. */
  function choose(required) {
    var a = required.accepts.filter(function (x) { return x && x.scheme === "exact" && x.network === TERMS.network && lc(x.asset) === lc(TERMS.asset); })[0];
    if (!a) throw err("Texel asked for a payment other than USDG on Robinhood Chain. Nothing was signed.");
    if (lc(a.payTo) !== lc(TERMS.payTo)) throw err("Texel's payment address changed. Nothing was signed.");
    if (typeof a.amount !== "string" || !/^[1-9][0-9]{0,12}$/.test(a.amount) || Number(a.amount) > MAX_MICROS) throw err("That price is higher than expected. Nothing was signed.");
    if (!a.extra || a.extra.name !== TERMS.name || a.extra.version !== TERMS.version || (a.extra.assetTransferMethod && a.extra.assetTransferMethod !== "eip3009")) throw err("Texel's USDG terms changed. Nothing was signed.");
    return a;
  }
  function usd(micros) { var v = Number(micros) / 1e6; return "$" + (v < 0.01 ? v.toFixed(3) : v.toFixed(2)); }
  /* Money wording (new, for Randall's OK): shown from the 402 answer before the wallet opens. */
  function priceLine(micros, n) {
    n = n || 1;
    return n > 1 ? "About " + usd(micros) + " each in USDG on Robinhood Chain · one signature per image" : "About " + usd(micros) + " in USDG on Robinhood Chain";
  }
  function nonce() { var b = new Uint8Array(32); root.crypto.getRandomValues(b); var s = "0x"; for (var i = 0; i < 32; i++) s += b[i].toString(16).padStart(2, "0"); return s; }
  /* EIP-3009 TransferWithAuthorization exactly as the 402 asks: domain {name, version} from extra, chainId 4663, USDG. */
  function authorization(accepted, from, nowSec, n) {
    var life = Math.min(Number(accepted.maxTimeoutSeconds) || TERMS.maxLife, TERMS.maxLife);
    return { from: from, to: accepted.payTo, value: accepted.amount, validAfter: "0", validBefore: String(Math.floor(nowSec) + life), nonce: n || nonce() };
  }
  function typedData(accepted, auth) {
    return { types: TYPES, primaryType: "TransferWithAuthorization",
      domain: { name: accepted.extra.name, version: accepted.extra.version, chainId: TERMS.chainId, verifyingContract: accepted.asset },
      message: { from: auth.from, to: auth.to, value: auth.value, validAfter: auth.validAfter, validBefore: auth.validBefore, nonce: auth.nonce } };
  }
  function paymentHeader(required, accepted, auth, signature) {
    var v = { x402Version: 2 }; if (required.resource && typeof required.resource === "object") v.resource = required.resource;
    v.accepted = accepted; v.payload = { authorization: auth, signature: signature };
    return tob64json(v);
  }
  function body(text) { return JSON.stringify({ model: MODEL, prompt: String(text || "").slice(0, 600), width: SIDE, height: SIDE }); }
  function post(text, sig) {
    var h = { "content-type": "application/json" }; if (sig) h["payment-signature"] = sig;
    return root.fetch(api(), { method: "POST", headers: h, body: body(text), credentials: "omit", cache: "no-store" });
  }
  function readJson(r) { return r.json().catch(function () { return {}; }); }
  function failText(r, j) {
    var m = j && j.error && (j.error.message || j.message) || (j && j.message);
    if (r.status === 429) return "Too many art requests right now. Try again in a few minutes.";
    if (r.status === 409) return "Texel is already making 4 images for this wallet. Wait a moment.";
    if (r.status === 503) return "Texel cannot make images right now. Try again later.";
    return m ? String(m).slice(0, 160) : "Texel did not make the image (" + r.status + ").";
  }
  /* The price for one image, from Texel's own 402 (no signature, nothing paid). */
  function quote(text) {
    return post(text).then(function (r) {
      if (r.status !== 402) return readJson(r).then(function (j) { throw err(failText(r, j)); });
      var required = parseRequired(r.headers.get("payment-required")), accepted = choose(required);
      return { required: required, accepted: accepted, micros: Number(accepted.amount), line: priceLine(accepted.amount, 1) };
    });
  }
  /* USDG balance (base units) of a wallet on Robinhood Chain, from the free public RPC first. */
  function usdg(address) {
    var data = "0x70a08231" + String(address).replace(/^0x/, "").toLowerCase().padStart(64, "0"), i = 0;
    function one() {
      var u = RPC[i++]; if (!u) return Promise.reject(new Error("balance unavailable"));
      return root.fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: TERMS.asset, data: data }, "latest"] }) })
        .then(function (r) { if (!r.ok) throw new Error("rpc " + r.status); return r.json(); })
        .then(function (j) { if (!j || j.error || typeof j.result !== "string") throw new Error("rpc"); return BigInt(j.result === "0x" ? 0 : j.result); })
        .catch(function () { return one(); });
    }
    return one();
  }
  function switchChain(provider) {
    return provider.request({ method: "eth_chainId" }).then(function (c) {
      if (lc(c) === TERMS.chainHex) return null;
      return provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: TERMS.chainHex }] });
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function asImage(job) {
    var o = job && job.output; if (!o || !o.base64 || !/^image\/(png|jpeg|webp)$/.test(o.mimeType || "")) return null;
    return { id: job.id, src: "data:" + o.mimeType + ";base64," + o.base64, mimeType: o.mimeType };
  }
  function poll(id, t0) {
    return root.fetch(api() + "/" + encodeURIComponent(id), { credentials: "omit", cache: "no-store" }).then(function (r) {
      return readJson(r).then(function (j) {
        if (!r.ok) throw err(failText(r, j));
        if (j.status === "failed") throw err("Texel could not make this image; its credits went back to your wallet's Texel balance.");
        var img = j.status === "ready" ? asImage(j) : null; if (img) return img;
        if (Date.now() - t0 > POLL_FOR) throw err("The image is still being made. Try again in a minute.");
        return wait(POLL_MS).then(function () { return poll(id, t0); });
      });
    });
  }
  /* One authorization for one image, signed in the creator's wallet. */
  function sign(o, q) {
    var auth = authorization(q.accepted, o.from, Date.now() / 1000), td = typedData(q.accepted, auth);
    return o.provider.request({ method: "eth_signTypedData_v4", params: [o.from, JSON.stringify(td)] }).then(function (sig) {
      if (typeof sig !== "string" || !/^0x[0-9a-fA-F]{130}$/.test(sig)) throw err("The wallet did not return a signature. Nothing was paid.");
      return { auth: auth, sig: sig };
    });
  }
  /* The signed retry, then the image (same answer, or 202 + id and status reads). */
  function send(o, q, s) {
    return post(o.prompt, paymentHeader(q.required, q.accepted, s.auth, s.sig)).then(function (r) {
      return readJson(r).then(function (j) {
        if (r.status === 402) throw err("Texel did not take the payment (it lasts 120 seconds). Nothing was charged; try again.");
        if (!r.ok) throw err(failText(r, j));
        var img = j.status === "ready" ? asImage(j) : null; if (img) return img;
        if (!j.id) throw err("Texel did not return the image.");
        return poll(j.id, Date.now());
      });
    });
  }
  /* o: {prompt, provider, from, count, quote?, on(state, info)}. One authorization per image, signed in turn; each
     image is sent as soon as it is signed. A refusal on the first signature fails the run; a later one keeps the
     images already paid for. Resolves {images, failed}. */
  function make(o) {
    var on = o.on || function () {}, n = Math.max(1, Math.min(MAX_IMAGES, o.count || 1)), jobs = [], i = 0;
    return switchChain(o.provider).then(function () { return o.quote ? o.quote : quote(o.prompt); }).then(function (q) {
      return (function next() {
        if (i >= n) return null;
        i++; on("sign", { i: i, n: n });
        return sign(o, q).then(function (s) {
          on("sent", { i: i, n: n });
          jobs.push(send(o, q, s).then(function (img) { on("image", img); return img; }));
          return next();
        }, function (e) { if (!jobs.length) throw e; return null; });
      })();
    }).then(function () {
      return Promise.all(jobs.map(function (p) { return p.then(function (v) { return { ok: v }; }, function (e) { return { e: e }; }); }));
    }).then(function (r) {
      var images = r.filter(function (x) { return x.ok; }).map(function (x) { return x.ok; }), bad = r.filter(function (x) { return x.e; });
      if (!images.length && bad.length) throw bad[0].e;
      return { images: images, failed: bad.length };
    });
  }
  function isRefusal(e) { var m = String((e && (e.message || e.shortMessage)) || ""); return (e && e.code === 4001) || /user (rejected|denied)|rejected the request|cancel/i.test(m); }
  /* The wallet's words, or ours when a step above already wrote a sentence. */
  function reason(e) {
    if (isRefusal(e)) return "Cancelled in your wallet. Nothing was paid.";
    if (e && e.stop) return e.message;
    return root.QHSign ? root.QHSign.reason(e) : String(e && e.message || "The wallet did not answer.");
  }
  /* data: URL -> Blob, for the launcher's image path (thumbnail + banner). */
  function blob(src) {
    var p = src.split(","), bin = root.atob(p[1]), b = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return new Blob([b], { type: p[0].slice(5).split(";")[0] });
  }
  /* Hand-off from QCaster ("Use for a launch", Claude 2026-11-28): one image waits in this tab's sessionStorage for
     ten minutes; #/launch takes it once (then it is removed) and runs it through its own image path. */
  var HANDOFF = "qhooks:texel:launch-art:v1", HANDOFF_MS = 600000, HANDOFF_MAX = 12000000;
  var DATA_IMG = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/]+={0,2}$/;
  function store() { try { return root.sessionStorage || null; } catch (e) { return null; } }
  function handoff(src, now) {
    var st = store(); if (!st || typeof src !== "string" || src.length > HANDOFF_MAX || !DATA_IMG.test(src)) return false;
    try { st.setItem(HANDOFF, JSON.stringify({ src: src, at: now || Date.now() })); return true; } catch (e) { return false; }
  }
  function takeHandoff(now) {
    var st = store(), v = null; if (!st) return null;
    try { v = JSON.parse(st.getItem(HANDOFF) || "null"); st.removeItem(HANDOFF); } catch (e) { return null; }
    var t = now || Date.now();
    if (!v || typeof v.src !== "string" || v.src.length > HANDOFF_MAX || !DATA_IMG.test(v.src) || !(t - v.at < HANDOFF_MS) || t < v.at) return null;
    return v.src;
  }
  root.QHTexelArt = { TERMS: TERMS, MAX_MICROS: MAX_MICROS, MODEL: MODEL, SIDE: SIDE, MAX_IMAGES: MAX_IMAGES, STYLES: STYLES, TYPES: TYPES,
    prompt: prompt, parseRequired: parseRequired, choose: choose, priceLine: priceLine, usd: usd, authorization: authorization, typedData: typedData,
    paymentHeader: paymentHeader, quote: quote, usdg: usdg, make: make, reason: reason, isRefusal: isRefusal, blob: blob, body: body,
    handoff: handoff, takeHandoff: takeHandoff, HANDOFF: HANDOFF };
})(typeof window !== "undefined" ? window : globalThis);
