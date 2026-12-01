/* orders.js (Fable): Limit, Stop and TP/SL orders on the token page, and the Orders tab.
   Contract: ORDERS-ROUTES.md (backend-core, 2026-11-21). Orders are pre-signed and non-custodial: nothing moves
   until an order fills. This file follows four rules.
   1. Nothing shows unless GET /api/orders/capabilities says that order type is true for this token, and never
     while the fee lines are marked draft. Capabilities are read when the panel opens, including before connect. A failed read can be retried without a reload, and never suppresses another token.
   2. The server builds every order, the data to sign and every sentence. This file writes field labels only
      (Trigger, Amount, Slippage, Expires in, Take profit, Stop loss): no fee or safety wording of its own.
   3. Before any signature the order is checked against what was asked: right chain, the Permit2 contract and
      spender the capabilities named, the connected wallet as trader, this page's token, and the order shown is
      exactly the one inside the data to sign. Any mismatch stops with nothing signed.
   4. Several legs (TP/SL) are only sent once every leg is signed, through the all-or-nothing batch route.
   No template literals. */
window.QHOrders = (function () {
  "use strict";
  var F = window.QHFmt, MISS = "qh-orders-miss", SKEY = "qhooks:board-session:v1";
  var PREVIEW = { sell: "Sell", buy: "Buy", spend: "Spend", receive: "Receive", atOrBelow: "At or below", atOrAbove: "At or above", minReceive: "Minimum received", maxPay: "Most you pay", expires: "Expires" };
  function e(s) { return F.esc(s); }
  function lc(s) { return String(s == null ? "" : s).toLowerCase(); }
  function missed() { try { return Date.now() - Number(localStorage.getItem(MISS) || 0) < 30 * 60000; } catch (x) { return false; } }
  function call(path, method, body, auth) {
    var h = { accept: "application/json" }, init = { method: method || "GET", cache: "no-store", headers: h };
    if (body) { h["content-type"] = "application/json"; init.body = JSON.stringify(body); }
    if (auth) { try { var s = JSON.parse(localStorage.getItem(SKEY) || "null"); if (s && s.token) h.authorization = "Bearer " + s.token; } catch (x) {} }
    return fetch((window.QH_API || "") + path, init).then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { return { ok: r.ok, status: r.status, body: b || {} }; }); })
      .catch(function () { return { ok: false, status: 0, body: {} }; });
  }
  /* OFF until the order routes are live (ORDERS2 was held for the home-page switch, 2026-11-21). While off, this
     file asks for nothing, so no page can log a "not found" for a route that is not there yet. To turn it on for
     everyone, set LIVE to true in one small release. A tester can turn it on in one browser with
     localStorage "qh-orders" = "1". */
  var LIVE = true;   /* Randall, 2026-11-21: "Orders live now" for every wallet. */
  /* Phone testers cannot reach localStorage: a link with "orders=1" (in the query or after the route) turns the
     tester flag on in that browser, "orders=0" turns it off. Orders still only open for wallets the server lists. */
  try { var om = /[?&]orders=([01])\b/.exec(location.search + "&" + location.hash); if (om) { if (om[1] === "1") localStorage.setItem("qh-orders", "1"); else localStorage.removeItem("qh-orders"); } } catch (x) {}
  function enabled() { if (LIVE) return true; try { return localStorage.getItem("qh-orders") === "1"; } catch (x) { return false; } }
  function caps(t, walletAddr) {
    if (!enabled()) return Promise.resolve(null);
    if (!/^\d+$/.test(String(t.chainId)) || !/^0x[0-9a-fA-F]{40}$/.test(String(t.address))) return Promise.resolve(null);
    /* The connected wallet is sent along: the server can open order types for some wallets before others. */
    return call("/api/orders/capabilities?chain=" + t.chainId + "&token=" + lc(t.address) + (walletAddr ? "&wallet=" + lc(walletAddr) : "")).then(function (r) {
      if (r.status === 404) return null;
      var c = r.ok ? r.body : null;
      if (!c || !c.orderTypes || (c.fees && c.fees.draft === true)) return null;   /* rule 1 */
      return c;
    });
  }
  /* Rule 3. Returns "" when the order may be signed, else what did not match (for the log only). */
  function mismatch(c, t, wallet, o) {
    var td = o && o.typedData, v = (c && c.verify) || {}, m = td && td.message, w = m && m.witness;
    if (!td || !m || !w || !o.order) return "shape";
    if (String(td.domain && td.domain.chainId) !== String(t.chainId)) return "chain";
    if (v.permit2 && lc(td.domain.verifyingContract) !== lc(v.permit2)) return "permit2";
    var sp = v.spender || v.executor || c.executor;
    if (!sp || lc(m.spender) !== lc(sp)) return "spender";
    if (lc(o.order.trader) !== lc(wallet) || lc(w.trader) !== lc(wallet)) return "trader";
    if (lc(o.order.tokenIn) !== lc(t.address) && lc(o.order.tokenOut) !== lc(t.address)) return "token";
    var keys = Object.keys(w);
    if (keys.length !== Object.keys(o.order).length || !keys.every(function (k) { return lc(JSON.stringify(w[k])) === lc(JSON.stringify(o.order[k])); })) return "witness";
    return "";
  }
  var RH_ORDER_SELL_LINE = '';
  function feesHtml(f, open, chainId, orderSide) {
    if (!f || f.draft === true || !Array.isArray(f.lines) || !f.lines.length) return "";
    var lines = f.lines.map(function (l) { return "<div>" + e(l) + "</div>"; }).join("");
    // RH order-sell cashback line waits for Randall's OK on the wording (main, 2026-12-01). Empty = no line.
    var cb = !chainId ? '' : orderSide === 'sell' ? (String(chainId) === '4663' ? RH_ORDER_SELL_LINE : '30% back on EVM trades') : '30% back on EVM trades · 40% on Robinhood Chain if you hold 100K QHOOKS';
    if (cb) lines += '<div>' + e(cb) + '</div>';
    if (open || !f.summary) return '<div class="od-fees od-fees-open">' + lines + "</div>";
    return '<details class="od-fees"><summary>' + e(f.summary) + "</summary>" + lines + "</details>";
  }
  function num(v) { v = parseFloat(v); return isFinite(v) ? v : NaN; }

  function attach(wrap, t0, options) {
    if(window.QHFeatures&&!window.QHFeatures.on('advancedOrders'))return null;
    var panel = wrap.querySelector(".token-side .tp-tabs") ? wrap.querySelector(".token-side") : null, tabs = panel && panel.querySelector(".tp-tabs");
    if (!panel || !tabs || panel.dataset.orders) return;
    panel.dataset.orders = "1";
    var t = t0, c = null, kind = "market", asked = false, form = null, tiers = null,buySeen=new Set(),askJob=null,askRevision=0,reviewing=false,requestedTab=options&&options.tab;
    var execution=window.QHOrderExecution.create({wallet:function(){return window.QHWallet.current();},storage:(function(){try{return localStorage;}catch(e){return null;}})(),call:call,send:function(o){return window.QHSign.evm(o);},policy:function(){return window.QHPanelPrefs.policy();},mode:function(){return window.QHPanelPrefs.orderMode();},press:function(w,fn,options){return window.QHPanelPrefs.press(w,fn,options);}});
    var fundingHost=document.createElement('div');fundingHost.className='od-funding-host';fundingHost.hidden=true;var funding=null,fundingTimer=null,quoteSpec=null,fundingIntent=null;panel.querySelector('.token-trade-panel').appendChild(fundingHost);
    var support=document.createElement('div');support.className='od-support';support.hidden=true;support.setAttribute('role','status');panel.querySelector('.token-trade-panel').appendChild(support);
    function side() { return panel.querySelector(".tp-sell.active") ? "sell" : "buy"; }
    function wallet() { var w = window.QHWallet && window.QHWallet.current(); return w && w.family === "evm" && w.provider ? w : null; }
    function discoveryWallet(){var w=window.QHWallet&&window.QHWallet.current();return w&&w.family==='evm'&&/^0x[0-9a-f]{40}$/i.test(w.address||'')?w.address:null;}
    function selectionKey(){return String(t.chainId)+':'+lc(t.address)+':'+lc(discoveryWallet()||'-');}
    function ask(force) {
      if(window.QHFeatures&&!window.QHFeatures.on('advancedOrders'))return Promise.resolve(null);
      var owner=discoveryWallet(),key=selectionKey();
      if(asked===key&&askJob)return askJob;if(asked===key&&!force)return Promise.resolve(c);asked=key;
      support.hidden=false;support.textContent="Refreshing";
      var mine=++askRevision,target={chainId:t.chainId,address:t.address};
      askJob=window.QHPanelPrefs.ready().then(function(){return caps(target,owner);}).then(function (r) {
        if (!panel.isConnected || mine!==askRevision || asked !== key || selectionKey()!==key) return null;
        if (!r) { support.textContent=t.chainId==='solana'?'Limit, stop and TP/SL orders are not available for Solana yet.':'Orders could not be read right now. ';if(t.chainId!=='solana'){var retry=document.createElement('button');retry.type='button';retry.className='od-chip';retry.textContent='Retry orders';retry.onclick=function(){void ask(true);};support.appendChild(retry);}asked=false;if (c) { c = null; kind = "market"; resetTabs(); drawForm(); } return null; }
        c = r;support.hidden=!!r.orderTypes.limit;support.textContent=r.orderTypes.limit?'':r.reasons&&r.reasons.orders||'Orders are not available for this token yet.';
        /* An order type that is no longer offered for this wallet falls back to Market. */
        if (kind !== "market" && !(c.orderTypes && c.orderTypes[kind])) { kind = "market"; drawForm(); }
        drawTabs(); orderTab();support.hidden=!!r.orderTypes.limit&&kind==="market";return r;
      }).catch(function(e){if(mine===askRevision){asked=false;support.textContent=e.message;}return null;}).finally(function(){if(mine===askRevision)askJob=null;});return askJob;
    }
    function resetTabs() { tabs.classList.remove("od-tabs"); tabs.onclick = null; tabs.innerHTML = "<button type='button' class='active'>Market</button>"; }
    /* Discovery is public. A wallet change rechecks its actual capabilities without asking it to sign. */
    var offW = window.QHWallet && window.QHWallet.on ? window.QHWallet.on(function () { if (!panel.isConnected) { if (offW) offW(); return; } void ask(); }) : null;

    function drawTabs() {
      var ot = c.orderTypes, list = [["market", "Market"]];
      if (ot.limit) list.push(["limit", "Limit"]);
      if (ot.stop) list.push(["stop", "Stop"]);
      if (ot.take_profit) list.push(["take_profit", "Take profit"]);
      if (ot.tpsl) list.push(["tpsl", "TP/SL"]);
      if (list.length < 2) { if (tabs.classList.contains("od-tabs")) resetTabs(); return; }
      tabs.innerHTML = list.map(function (k) { return '<button type="button" class="od-kind' + (k[0] === kind ? " active" : "") + '" data-kind="' + k[0] + '">' + k[1] + "</button>"; }).join("");
      tabs.classList.add("od-tabs");
      tabs.onclick = function (ev) { if(window.QHFeatures&&!window.QHFeatures.on('advancedOrders'))return;var b = ev.target.closest(".od-kind"); if (!b) return; kind = b.dataset.kind;if(kind==='tpsl'&&!tiers){var p=window.QHPanelPrefs.profile(t);tiers=p&&p.exit.takeProfitPct>0?[{pct:String(p.exit.takeProfitPct),sell:'100'}]:[];} drawTabs(); drawForm(); };
    }
    function unitRow(name, units, def) { return '<select class="od-u" data-f="' + name + 'Unit">' + units.map(function (u) { return '<option value="' + u[0] + '"' + (u[0] === def ? " selected" : "") + ">" + e(u[1]) + "</option>"; }).join("") + "</select>"; }
    /* Suggested levels (Randall, 2026-11-22): one tap sets a take-profit or stop level as a change from now, shown as the
       market cap it means; people can still type their own market cap, price or %. The buttons are the visitor's own
       (Settings), defaulting to +50/+100/+200/+500 for take profits and -10/-25/-50/-75 for stops. */
    function presets(key, def) { try { var v = JSON.parse(localStorage.getItem(key) || "null"); if (Array.isArray(v) && v.length && v.every(function (n) { return isFinite(n) && n !== 0; })) return v.slice(0, 6); } catch (x) {} return def; }
    function nowMcap() { var m = Number((c.market && (c.market.mcapUsd || c.market.mcap)) || t.mcap); return m > 0 ? m : 0; }
    function lvlChips(list, attr) { return '<div class="od-lvls">' + list.map(function (n) { return '<button type="button" class="od-chip" ' + attr + '="' + n + '">' + (n > 0 ? "+" : "\u2212") + Math.abs(n) + "%</button>"; }).join("") + "</div>"; }
    function mcapHint(pct) { var m = nowMcap(); return m ? "\u2248 " + F.usd(m * (1 + pct / 100)) + " MC" : ""; }
    function drawForm() {
      panel.classList.toggle("od-mode", kind !== "market");support.hidden=kind==="market"&&(!c||!!c.orderTypes.limit); /* order notes belong to order mode, never under a Market buy/sell */
      if (form) form.remove(); form = null;
      if (kind === "market") {if(funding)funding.clear();fundingHost.hidden=true;return;}
      var L = c.limits || {}, days = window.QHPanelPrefs.orderDays(t), s = side(), q = (c.market && c.market.quoteSymbol) || t.quoteSymbol || t.native || "", sym = (c.market && c.market.symbol) || t.symbol || "";
      var trig = [["mcap_usd", "Market cap, $"], ["usd_price", "Price, $"], ["quote_price", q+" per token"], ["pct_from_now", "% from now"]];
      form = document.createElement("div"); form.className = "od-form";
      var profile=window.QHPanelPrefs.profile(t),exit=profile&&profile.exit||{takeProfitPct:100,stopLossPct:30,minimumBps:500};
      var h = "";
      if (kind === "tpsl") {
        h += '<div class="od-l">Take profit</div>' + lvlChips(presets("qh-tp-levels", [50, 100, 200, 500]), "data-tplvl") + '<div class="od-tiers">' + tiers.map(function (x, i) {
          return '<div class="od-tier"><span>+</span><input class="od-in" inputmode="decimal" data-tp="' + i + '" data-k="pct" value="' + e(x.pct) + '" aria-label="Take profit ' + (i + 1) + ', percent above now"><span>%</span><span class="od-mut">sell</span>' +
            '<input class="od-in" inputmode="decimal" data-tp="' + i + '" data-k="sell" value="' + e(x.sell) + '" aria-label="Take profit ' + (i + 1) + ', percent to sell"><span>%</span>' + (tiers.length > 0 ? '<button type="button" class="od-x" data-rm="' + i + '" aria-label="Remove this take profit">Remove</button>' : "") + "</div>";
        }).join("") + "</div>" + (tiers.length < (L.tpTiersMax || 4) ? '<button type="button" class="od-add">Add a take profit</button>' : "") +
          '<div class="od-l">Protect amount</div><div class="od-row">'+unitRow('amount',[["pct_position","% of position"],["token",sym||"Tokens"]],"pct_position")+'<input class="od-in od-grow" inputmode="decimal" data-f="amount" value="100" aria-label="Tokens to protect"></div>' +
          '<label class="od-stop-toggle"><input type="checkbox" data-f="stopOn"' + (exit.stopLossPct>0?' checked':'') + '>Stop loss</label>' + lvlChips(presets("qh-sl-levels", [-10, -25, -50, -75]).map(function (n) { return -Math.abs(n); }), "data-sllvl") + '<div class="od-tier"><span>−</span><input class="od-in" inputmode="decimal" data-f="slPct" value="' + e(exit.stopLossPct||30) + '" aria-label="Stop loss, percent below now"><span>%</span><span class="od-mut">sell</span><input class="od-in" inputmode="decimal" data-f="slSell" value="100" aria-label="Stop loss, percent to sell"><span>%</span></div>';
      } else {
        var sellOnly = kind === "stop" || kind === "take_profit";
        if (kind === "stop" && s !== "sell") h += '<div class="od-note">A stop sells. It uses the Sell side.</div>';
        h += '<div class="od-l">Trigger</div><div class="od-row">' + unitRow("trigger", trig, "mcap_usd") + '<input class="od-in od-grow" inputmode="decimal" data-f="trigger" placeholder="0" aria-label="Trigger value"></div>';
        var up = kind === "take_profit" || (kind === "limit" && s === "sell");
        h += lvlChips(up ? presets("qh-tp-levels", [50, 100, 200, 500]) : presets("qh-sl-levels", [-10, -25, -50, -75]), "data-lvl") + '<div class="od-note od-lvlnote"></div>';
        var buy = !sellOnly && s === "buy";
        h += '<div class="od-l">Amount</div><div class="od-row">' + (buy ? unitRow("amount", [["quote", q || "Quote"], ["usd", "$"]], "quote") : unitRow("amount", [["pct_position", "% of position"], ["token", sym || "Tokens"]], "pct_position")) +
          '<input class="od-in od-grow" inputmode="decimal" data-f="amount" value="' + (buy ? "" : "100") + '" placeholder="0" aria-label="Amount"></div>' +
          /* Sells: the same 10, 25, 50, 100% shares as the market panel. The server sizes them from the balance it reads. */
          (buy ? "" : '<div class="od-chips">' + [10, 25, 50, 100].map(function (n) { return '<button type="button" class="od-chip" data-share="' + n + '">' + n + "%</button>"; }).join("") + "</div>");
        if (buy && c.strings && c.strings.buyNeedsQuote) h += '<div class="od-note">' + e(c.strings.buyNeedsQuote) + "</div>";
      }
      h += '<div class="od-row od-two"><label>Slippage <input class="od-in" inputmode="decimal" data-f="slip" value="' + String((c.version===3&&(kind==='stop'||kind==='tpsl')?Math.min(500,kind==='tpsl'?exit.minimumBps:window.QHTrade.slipBps(t,side())):kind==='tpsl'?exit.minimumBps:Math.min(5000,window.QHTrade.slipBps(t,side())))/100) + '"> %</label><label>Expires in <input class="od-in" inputmode="numeric" data-f="days" value="' + days + '"> days</label></div>' +
        feesHtml(c.fees, false, t.chainId, kind === "limit" ? side() : "sell") + (c.latency && c.latency.label ? '<div class="od-note">' + e(c.latency.label) + "</div>" : "") + (c.strings && c.strings.nonCustodial ? '<div class="od-note">' + e(c.strings.nonCustodial) + "</div>" : "") +
        '<div class="od-msg" role="status" aria-live="polite"></div><button type="button" class="od-go">Review order</button>';
      form.innerHTML = h;
      tabs.parentNode.insertBefore(form, tabs.nextSibling);form.after(fundingHost);fundingHost.hidden=kind!=='limit'||s!=='buy';if(!fundingHost.hidden&&window.QHTradeHome&&!funding)funding=window.QHTradeHome.orderFunding(fundingHost,{getDraft:fundingDraft,place:placeFunded,assertContext:function(){if(!panel.isConnected)throw Error('Your token changed.');if(fundingIntent&&JSON.stringify(request().req)!==fundingIntent)throw Error('Your order ticket changed. Review it again.');},onChange:function(state){if(state.error)say(state.error,true);}});
      form.addEventListener('change',queueFunding);form.addEventListener('input',queueFunding);
      form.addEventListener("input", function (ev) { var x = ev.target; if (x.dataset.tp != null) tiers[+x.dataset.tp][x.dataset.k] = x.value; });
      form.addEventListener("click", function (ev) {
        var x = ev.target;
        if (x.classList.contains("od-add")) { tiers.push({ pct: "", sell: "" }); redrawForm(); }
        else if (x.dataset.rm != null) { tiers.splice(+x.dataset.rm, 1); redrawForm(); }
        else if (x.dataset.lvl) {
          var p = Number(x.dataset.lvl), m = nowMcap(), tu = form.querySelector('[data-f="triggerUnit"]'), tv = form.querySelector('[data-f="trigger"]'), nt = form.querySelector(".od-lvlnote");
          if (m) { tu.value = "mcap_usd"; tv.value = String(Math.round(m * (1 + p / 100))); } else { tu.value = "pct_from_now"; tv.value = String(p); }
          if (nt) nt.textContent = (p > 0 ? "+" : "\u2212") + Math.abs(p) + "% from now" + (m ? " (" + mcapHint(p) + ")" : "");
        }
        else if (x.dataset.tplvl) {
          if(!tiers.length)tiers.push({pct:'',sell:'100'});var i = tiers.findIndex(function (z) { return String(z.pct).trim() === ""; }); if (i < 0) i = tiers.length - 1;
          tiers[i].pct = x.dataset.tplvl; if (String(tiers[i].sell).trim() === "") tiers[i].sell = "50"; redrawForm();
        }
        else if (x.dataset.sllvl) { var sl = form.querySelector('[data-f="slPct"]'); if (sl) sl.value = String(Math.abs(Number(x.dataset.sllvl))); }
        else if (x.dataset.share) { var au = form.querySelector('[data-f="amountUnit"]'), av = form.querySelector('[data-f="amount"]'); if (au) au.value = "pct_position"; if (av) av.value = x.dataset.share; }
        else if (x.classList.contains("od-go")) review();
      });
    }
    function redrawForm(){var draft={};if(form)form.querySelectorAll('[data-f]').forEach(function(x){draft[x.dataset.f]={value:x.value,checked:x.checked};});drawForm();if(form)form.querySelectorAll('[data-f]').forEach(function(x){var d=draft[x.dataset.f];if(d){x.value=d.value;if(x.type==='checkbox')x.checked=d.checked;}});}
    function val(f) { var x = form.querySelector('[data-f="' + f + '"]'); return x ? String(x.value).trim() : ""; }
    function say(text, bad, field) {
      var m = form && form.querySelector(".od-msg"); if (!m) return;
      m.textContent = text || ""; m.classList.toggle("od-bad", !!bad);
      form.querySelectorAll(".od-err").forEach(function (x) { x.classList.remove("od-err"); });
      var map = { amount: '[data-f="amount"]', trigger: '[data-f="trigger"]', tpsl: ".od-tiers .od-in" }, el = field && map[field] ? form.querySelector(map[field]) : null;
      if (el) el.classList.add("od-err");
    }
    function request() {
      if(window.QHFeatures&&!window.QHFeatures.on('advancedOrders'))return{error:'Advanced orders are turned off in Features.'};
      var w = wallet(); if (!w) return { error: "Connect an EVM wallet to place an order." };
      var slip = num(val("slip")), days = Math.round(num(val("days"))), L = c.limits || {};
      if (!(slip > 0 && slip <= 50)) return { error: "Slippage must be between 0 and 50%.", field: "slip" };
      if (!(days >= 1 && days <= (Math.min(30,L.maxDays||30)))) return { error: "Expiry must be between 1 and " + (Math.min(30,L.maxDays||30)) + " days.", field: "days" };
      var req = { chainId: Number(t.chainId), trader: w.address, token: lc(t.address), kind: kind, side: kind === "limit" ? side() : "sell", slippageBps: Math.round(slip * 100), expiryDays: days };
      if (kind === "tpsl") {
        var stopOn=form.querySelector('[data-f="stopOn"]').checked;var tp = tiers.filter(function (x) { return String(x.pct).trim() !== "" || String(x.sell).trim() !== ""; }).map(function (x) { return { trigger: { unit: "pct_from_now", value: String(num(x.pct)) }, sellPct: num(x.sell) }; });
        if ((!tp.length&&!stopOn) || tp.some(function (x) { return !(num(x.trigger.value) > 0) || !(x.sellPct > 0 && x.sellPct <= 100); })) return { error: "Each take profit needs a gain above 0% and a share to sell up to 100%.", field: "tpsl" };
        var sl = num(val("slPct")), ss = num(val("slSell"));
        if (stopOn&&(!(sl > 0 && sl < 100) || !(ss > 0 && ss <= 100))) return { error: "The stop loss needs a drop between 0 and 100% and a share to sell.", field: "tpsl" };
        req.tpsl = { tp: tp, sl: stopOn?{ trigger: { unit: "pct_from_now", value: String(-sl) }, sellPct: ss }:null, slippageBps: req.slippageBps };req.amount={unit:val('amountUnit'),value:val('amount')};if(!(num(req.amount.value)>0)||req.amount.unit==='pct_position'&&num(req.amount.value)>100)return{error:'Enter an amount.',field:'amount'};
      } else {
        var tv = num(val("trigger")), tu = val("triggerUnit"), av = num(val("amount")), au = val("amountUnit");
        if (!isFinite(tv) || tv === 0 || (tu !== "pct_from_now" && tv < 0)) return { error: "Enter a trigger.", field: "trigger" };
        if (!(av > 0) || (au === "pct_position" && av > 100)) return { error: "Enter an amount.", field: "amount" };
        req.trigger = { unit: tu, value: String(tv) }; req.amount = { unit: au, value: String(av) };
      }
      return { req: req, wallet: w };
    }
    async function readQuoteSpec(){var id=String(t.chainId)+':'+lc(t.address);if(quoteSpec&&quoteSpec.id===id)return quoteSpec;var address=c.market&&c.market.quote||t.quoteAddress,decimals=c.market&&c.market.quoteDecimals!=null?c.market.quoteDecimals:t.quoteDecimals;if(!/^0x[0-9a-f]{40}$/i.test(address||'')||!Number.isInteger(decimals)){var r=await call('/api/terminal/market/'+t.chainId+'/'+(t.controller||t.address)+'?tf=60');if(String(t.chainId)+':'+lc(t.address)!==id)return null;var m=r.ok&&r.body.meta;if(m){address=m.quote;decimals=m.quoteDecimals;}}if(!/^0x[0-9a-f]{40}$/i.test(address||'')||!Number.isInteger(decimals)||decimals<0||decimals>36)return null;quoteSpec={id:id,address:address,decimals:decimals,symbol:c.market&&c.market.quoteSymbol||t.quoteSymbol};return quoteSpec;}
    function fundingDraft(){if(!form||kind!=='limit'||side()!=='buy'||!quoteSpec||quoteSpec.id!==String(t.chainId)+':'+lc(t.address))return null;var r=request();if(r.error)return null;var amount=r.req.amount.value;if(r.req.amount.unit==='usd'){var px=c.market&&c.market.priceUsd/c.market.price;if(!(px>0))return null;amount=(Number(amount)/px).toFixed(quoteSpec.decimals);}var raw=window.QHTrade.toWei(amount,quoteSpec.decimals);if(!raw)return null;return{t:t,wallet:r.wallet,side:'buy',tokenIn:quoteSpec.address,decimals:quoteSpec.decimals,symbol:quoteSpec.symbol,amountIn:BigInt(raw),spender:window.QHPanelPrefs.policy().PERMIT2,intent:JSON.stringify(r.req)};}
    function queueFunding(){if(!funding||fundingHost.hidden||fundingIntent)return;clearTimeout(fundingTimer);fundingTimer=setTimeout(function(){readQuoteSpec().then(function(){return funding.update(fundingDraft());}).catch(function(e){say(e.message,true);});},350);}
    async function placeFunded(arrived){var r=request(),draft=fundingDraft();if(r.error||!draft)throw Error(r.error||'Review the order amount again.');if(fundingIntent&&JSON.stringify(r.req)!==fundingIntent)throw Error('Your order ticket changed. Review it again.');if(BigInt(arrived)<draft.amountIn)throw Error('The delivered amount is below this order amount. Lower the amount to use only the delivered funds.');var req=Object.assign({},r.req,{amount:{unit:'raw',value:String(draft.amountIn)}}),p=await call('/api/orders/prepare','POST',req);if(!p.ok||!p.body.orders)throw Error(p.body.message||'The order could not be prepared.');return new Promise(function(resolve,reject){sheet(p.body,r.wallet,false,{resolve:resolve,reject:reject});});}
    async function offerMove(short, tokenIn, amountIn) {
      if(!window.QHOrderAvailability||!window.QHMulti||!window.QHMoveApi||!window.QHMove)return false;
      var pin=selectionKey(),opened=form,owner=wallet();
      say('Refreshing');
      await window.QHMoveApi.config();var view=await window.QHMulti.ensureFresh(null,function(){say('Refreshing');});
      if(pin!==selectionKey()||opened!==form||!owner||wallet()&&wallet().provider!==owner.provider)return true;
      var state=window.QHOrderAvailability.moveFirst({chainId:t.chainId,tokenIn:tokenIn,amountIn:amountIn,short:short,view:view,assets:window.QHMoveApi.ASSETS});
      if(!state)return false;
      var msg=form.querySelector('.od-msg');
      window.QHOrderAvailability.renderMove(msg,state,function(options){if(pin!==selectionKey()||opened!==form)return;window.QHMove.open(options);});return true;
    }
    async function review() {
      if(window.QHFeatures&&!window.QHFeatures.on('advancedOrders'))return;
      if(reviewing||!form)return;var openingForm=form,openingKind=kind,openingToken=String(t.chainId)+':'+lc(t.address),openingGo=form.querySelector('.od-go');reviewing=true;openingGo.disabled=true;
      try{if(!wallet()){say('Connect an EVM wallet to place an order.');await window.QHWallet.ensure('evm');if(!wallet()){say('Connect an EVM wallet to place an order.');return;}}
       if(!panel.isConnected||form!==openingForm||kind!==openingKind||String(t.chainId)+':'+lc(t.address)!==openingToken)return;
       var available=await ask(true);if(!available||!available.orderTypes[openingKind]||form!==openingForm||kind!==openingKind||String(t.chainId)+':'+lc(t.address)!==openingToken)return;
      }catch(error){say(window.QHSign.reason(error),true);return;}finally{reviewing=false;if(openingGo.isConnected)openingGo.disabled=false;}
      var r = request(); if (r.error) { say(r.error, true, r.field); return; }
      say("Refreshing");var go=form.querySelector('.od-go');go.disabled=true;
      try{if(funding&&kind==='limit'&&side()==='buy'){await readQuoteSpec();await funding.update(fundingDraft());if(funding.required&&await offerMove(true,quoteSpec.address,null))return;if(funding.required){fundingIntent=JSON.stringify(r.req);tabs.querySelectorAll('button').forEach(function(x){x.disabled=true;});form.querySelectorAll('input,select,button').forEach(function(x){x.disabled=true;});var result=funding.recovery?await funding.retry(placeFunded,function(s){say(s.message||'');}):await funding.run(placeFunded,function(s){say(s.message||'');});if(result&&result.homePending)say('Your funds arrived, but the order was not placed yet.',true);else say('Order placed.');return;}}
       var p=await call('/api/orders/prepare','POST',r.req);if(!p.ok||!Array.isArray(p.body.orders)||!p.body.orders.length){if(p.body.error==='no_balance'&&await offerMove(true,p.body.tokenIn||((kind==='limit'&&side()==='buy')?(c.market&&c.market.quote||t.quoteAddress):t.address),null))return;say(p.body.message||'The order could not be prepared right now. Try again.',true,p.body.field);return;}say('');sheet(p.body,r.wallet);
      }catch(error){say(window.QHSign.reason(error),true);}finally{fundingIntent=null;tabs.querySelectorAll('button').forEach(function(x){x.disabled=false;});if(form)form.querySelectorAll('input,select,button').forEach(function(x){x.disabled=false;});}
    }

    function sheet(p, w, afterBuy, callbacks) {
      var bad = "", fees = p.fees || c.fees;
      p.orders.forEach(function (o) { bad = bad || mismatch(c, t, w.address, o); });
      var sc = document.createElement("div"); sc.className = "od-scrim";
      var rows = p.orders.map(function (o) {
        var pv = o.preview || {}, keys = Object.keys(pv).filter(function (k) { return typeof pv[k] === "string" && PREVIEW[k]; });
        return '<div class="od-order"><b>' + e(o.label || o.kind) + "</b>" + keys.map(function (k) { return '<div class="od-pv"><span>' + PREVIEW[k] + "</span><i>" + e(pv[k]) + "</i></div>"; }).join("") +
          (o.held && c.strings && c.strings.heldNote ? '<div class="od-note">' + e(c.strings.heldNote) + "</div>" : "") + "</div>";
      }).join("");
      var canSign = !bad && !(fees && fees.draft === true);
      sc.innerHTML = '<div class="od-sheet" role="dialog" aria-modal="true" aria-label="Review order"><div class="od-sh">Review order<button type="button" class="od-close" aria-label="Close">Close</button></div>' + rows +
        ('<div class="od-step">'+e(window.QHPanelPrefs.orderMode()==='once'?'One-time Permit2 approval for '+(lc(p.orders[0].order.tokenIn)===lc(t.address)?t.symbol:c.market&&c.market.quoteSymbol||'this token')+' with no token limit. Each signed order sets its own amount and expiry.':'Approvals stay bounded to your current open orders. Your next order replaces any existing unlimited approval.')+'</div>') +
        feesHtml(fees, true, t.chainId, kind === "limit" ? side() : "sell") + (p.notes || []).map(function (n) { return '<div class="od-note">' + e(n) + "</div>"; }).join("") + (p.strings && p.strings.sign ? '<div class="od-note">' + e(p.strings.sign) + "</div>" : "") +
        '<div class="od-msg' + (canSign ? "" : " od-bad") + '" role="status" aria-live="polite">' + (bad ? "This order does not match what you asked for, so it was not offered for signing. Nothing was signed." : "") + "</div>" +
        (canSign ? '<button type="button" class="od-sign">' + (p.orders.length > 1 ? "Sign " + p.orders.length + " orders" : "Sign order") + "</button>" : "") + "</div>";
      document.body.appendChild(sc);
      if (bad && window.console) console.warn("QHooks orders: refused to sign, mismatch on " + bad);
      var completed=false,uncertain=false;function close() { sc.remove();if(callbacks&&!completed)callbacks.reject(Object.assign(Error('The order review was closed. Funds stay in your wallet.'),{mayHaveSubmitted:uncertain}));}
      sc.addEventListener("click", function (ev) { if (ev.target === sc || ev.target.classList.contains("od-close")) close(); });
      var msg = sc.querySelector(".od-msg"), btn = sc.querySelector(".od-sign");
      if (!btn) return;
      var inputDec=lc(p.orders[0].order.tokenIn)===lc(t.address)?t.decimals||18:(quoteSpec&&quoteSpec.id===String(t.chainId)+':'+lc(t.address)?quoteSpec.decimals:t.quoteDecimals==null?18:t.quoteDecimals),price=lc(p.orders[0].order.tokenIn)===lc(t.address)?c.market&&c.market.priceUsd||t.price:c.market&&c.market.priceUsd&&c.market.price?c.market.priceUsd/c.market.price:null;var totalIn=p.orders.reduce(function(n,r){return r.kind==='stop'&&p.orders.length>1?n:n+BigInt(r.order.amountIn);},0n),largestIn=p.orders.reduce(function(n,r){return BigInt(r.order.amountIn)>n?BigInt(r.order.amountIn):n;},totalIn);p.valueUsd=price>0?Number(largestIn)/10**inputDec*price:null;
      var context={chainId:String(t.chainId),address:t.address,symbol:t.symbol},draft=!afterBuy&&form?JSON.stringify(request().req):null;
      function assertContext(){if(window.QHFeatures&&!window.QHFeatures.on('advancedOrders'))throw Error('Advanced orders are turned off in Features.');if(!panel.isConnected||String(t.chainId)!==context.chainId||lc(t.address)!==lc(context.address)||!sc.isConnected)throw Error('Your token changed. Review this order again.');var now=wallet();if(!now||lc(now.address)!==lc(w.address)||now.provider!==w.provider)throw Error('Your wallet changed. Review this order again.');if(draft&&JSON.stringify(request().req)!==draft)throw Error('Your order ticket changed. Review it again.');}
      var enable=document.createElement('button');enable.type='button';enable.className='od-enable';enable.textContent='Enable trading for '+(lc(p.orders[0].order.tokenIn)===lc(t.address)?t.symbol:(c.market&&c.market.quoteSymbol||'this token'));enable.hidden=true;btn.before(enable);btn.disabled=true;
      function fail(err){if(err&&err.mayHaveSubmitted)uncertain=true;btn.disabled=false;msg.classList.add('od-bad');msg.textContent=window.QHSign.reason(err);}
      function showState(stage){msg.textContent=stage==='sent'?'Confirming…':stage==='confirmed'?'Trading enabled.':'Confirm in your wallet…';}
      async function check(){try{assertContext();var a=await execution.approval(p,w,context,assertContext);assertContext();enable.hidden=!a.needed;enable.disabled=false;btn.disabled=a.needed;msg.textContent='';}catch(e){fail(e);btn.disabled=true;}}
      enable.onclick=async function(){enable.disabled=true;btn.disabled=true;try{await execution.enable(p,w,context,assertContext,showState);await check();}catch(e){enable.disabled=false;msg.textContent=window.QHSign.reason(e);}};
      btn.onclick=async function(){btn.disabled=true;enable.disabled=true;try{assertContext();var r=await execution.execute(p,w,context,assertContext,showState,{ticketConfirmed:true});completed=true;if(callbacks)callbacks.resolve(r);var done=(r.strings&&r.strings.done)||r.label||'Order placed';sc.querySelector('.od-sheet').innerHTML='<div class="od-sh">'+e(done)+'</div><button type="button" class="od-sign od-close">Close</button>';window.dispatchEvent(new Event('qh-orders-changed'));}catch(err){enable.disabled=false;fail(err);if(/Enable trading/.test(err.message))await check();}};
      check();
    }
    panel.addEventListener("click", function (ev) { if (ev.target.closest(".tp-buy, .tp-sell") && kind !== "market") setTimeout(drawForm, 0); });

    /* ── Orders tab, next to Trades ── */
    function orderTab() {
      var row = wrap.querySelector(".token-tabs"), body = wrap.querySelector(".lt-tabbody");
      if (!row || !body || row.querySelector(".od-tab")) return;
      var tab = document.createElement("div"); tab.className = "token-tab od-tab"; tab.dataset.tab = "orders"; tab.textContent = "Orders";
      var pos = row.querySelector(".tk-pos"); row.insertBefore(tab, pos || null);
      function draw() {
        if (!tab.classList.contains("active")) return;
        var w = wallet();
        if (!w) { body.innerHTML = '<div class="token-no-data lt-note">Connect an EVM wallet to see your orders.</div>'; return; }
        body.innerHTML = '<div class="token-no-data lt-note">Reading your orders</div>';
        call("/api/orders/list?trader=" + w.address + "&chain=" + t.chainId).then(function (r) {
          if (!tab.classList.contains("active") || !body.isConnected) return;
          var list = r.ok && Array.isArray(r.body.orders) ? r.body.orders : null;
          if (!list) { body.innerHTML = '<div class="token-no-data lt-note">' + e(r.body.message || "Orders are unavailable right now.") + "</div>"; return; }
          if (!list.length) { body.innerHTML = '<div class="token-no-data lt-note">No orders on this chain yet.</div>'; return; }
          var seen = {};tradePanel._orderRows=list;
          body.innerHTML = '<table class="od-table"><thead><tr><th>Order</th><th>Status</th><th>Expires</th><th></th></tr></thead><tbody>' + list.map(function (o) {
            var open = o.status === "open" || o.status === "sent", first = o.group && !seen[o.group]; if (o.group) seen[o.group] = true;
            return "<tr><td>" + e(o.label || o.kind) + "</td><td>" + e(o.statusLabel || o.status || "") + "</td><td>" + (o.expiresAt ? e(new Date(o.expiresAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })) : "") +
              "</td><td>" + (open && first ? '<button type="button" class="od-cancel" data-group="' + e(o.group) + '">Withdraw</button>' : "") + (["open","sent","cancelled"].includes(o.status)?'<button type="button" class="od-onchain" data-hash="'+e(o.hash)+'">' + (o.note==='sibling_filled'?'Invalidate sibling nonce':'Cancel on chain') + '</button>':'') + "</td></tr>";
          }).join("") + '</tbody></table><div class="od-msg od-tmsg" role="status" aria-live="polite"></div>';
        });
      }
      function signIn(w) {
        return call("/api/community/session/message", "POST", { wallet: w.address }).then(function (r) {
          if (!r.ok || !r.body.message) throw new Error("Sign-in is unavailable right now. Try again.");
          var m = r.body.message, hex = "0x" + Array.prototype.map.call(new TextEncoder().encode(m), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
          return w.provider.request({ method: "personal_sign", params: [hex, w.address] }).then(function (sig) { return call("/api/community/session", "POST", { message: m, signature: sig }); });
        }).then(function (r) { if (!r.ok || lc(r.body.wallet) !== lc(w.address) || !r.body.token) throw new Error("The sign-in did not match this wallet. Try again."); try { localStorage.setItem(SKEY, JSON.stringify(r.body)); } catch (x) {} });
      }
      function session(w) { try { var s = JSON.parse(localStorage.getItem(SKEY) || "null"); return !!(s && s.token && lc(s.wallet) === lc(w.address) && (!s.expiresAt || s.expiresAt > Date.now())); } catch (x) { return false; } }
      body.addEventListener("click", function (ev) {
        var b = ev.target.closest(".od-cancel,.od-onchain"), w = wallet(); if (!b || !w) return;
        if(b.classList.contains('od-onchain')){var chosen=(tradePanel._orderRows||[]).find(function(r){return r.hash===b.dataset.hash;});b.disabled=true;var pinned={chainId:String(t.chainId),address:t.address};execution.revoke(chosen,w,pinned,function(){if(!body.isConnected||String(t.chainId)!==pinned.chainId||lc(t.address)!==lc(pinned.address))throw Error('Your token changed. Review this order again.');},function(stage){body.querySelector('.od-tmsg').textContent=stage==='sent'?'Confirming…':'Confirm in your wallet…';}).then(function(){b.remove();body.querySelector('.od-tmsg').textContent='Cancelled on chain. This order can never fill.';}).catch(function(err){b.disabled=false;body.querySelector('.od-tmsg').textContent=window.QHSign.reason(err);});return;}
        var msg = body.querySelector(".od-tmsg"),cancelContext={chainId:String(t.chainId),address:lc(t.address)},cancelRows=(tradePanel._orderRows||[]).filter(function(r){return r.group===b.dataset.group;});function cancelGuard(){var now=wallet();if(!body.isConnected||String(t.chainId)!==cancelContext.chainId||lc(t.address)!==cancelContext.address||!now||lc(now.address)!==lc(w.address)||now.provider!==w.provider)throw Error('Your token or wallet changed. Review the order again.');}b.disabled = true;
        (session(w) ? Promise.resolve() : signIn(w)).then(function () { cancelGuard();return call("/api/orders/group/" + encodeURIComponent(b.dataset.group), "DELETE", null, true); }).then(function (r) {
          if (!r.ok) { b.disabled = false; msg.classList.add("od-bad"); msg.textContent = r.body.message || "The order could not be cancelled right now."; return; }
          var done = (r.body.strings && r.body.strings.done) || "", rv = r.body.revoke, txs = rv && (rv.txs || (rv.tx ? [rv.tx] : null));
          draw();
          setTimeout(function () {
            var m2 = body.querySelector(".od-tmsg"); if (!m2) return;
            m2.textContent = done;
            if (txs && txs.length && rv.label) { var rb = document.createElement("button"); rb.type = "button"; rb.className = "od-revoke"; rb.textContent = rv.label; m2.appendChild(rb);
              rb.onclick = function () {rb.disabled=true;Promise.resolve().then(async function(){cancelGuard();var nonces=new Set();for(var row of cancelRows){if(!row.order||nonces.has(row.order.nonce))continue;nonces.add(row.order.nonce);await execution.revoke(row,w,{chainId:cancelContext.chainId,address:cancelContext.address},cancelGuard);}if(!nonces.size)throw Error('Refresh Orders before cancelling on chain.');}).then(function () { rb.remove(); }).catch(function (err) { rb.disabled = false; m2.classList.add("od-bad"); m2.firstChild.textContent = window.QHSign.reason(err); }); }; }
          }, 600);
        }).catch(function (err) { b.disabled = false; msg.classList.add("od-bad"); msg.textContent = (err && err.message) || "Could not cancel."; });
      });
      row.addEventListener("click", function (ev) {
        var x = ev.target.closest(".token-tab"); if (!x) return;
        if (x === tab) { row.querySelectorAll(".token-tab").forEach(function (y) { y.classList.remove("active"); }); tab.classList.add("active"); wrap.dispatchEvent(new CustomEvent("qh-tab", { detail: "orders" })); draw(); }
        else tab.classList.remove("active");
      }, true);
      window.addEventListener("qh-orders-changed", function () { if (tab.isConnected) draw(); });
      if(requestedTab==='orders'&&(!window.QHFeatures||window.QHFeatures.on('advancedOrders'))){requestedTab=null;tab.click();}
    }
    var tradePanel=panel.querySelector('.token-trade-panel');
    tradePanel._ordersAfterBuy=async function(result,copyExit){
      if(window.QHFeatures&&(!window.QHFeatures.on('advancedOrders')||!window.QHFeatures.on('autoSell')))return;
      await window.QHPanelPrefs.ready();var w=wallet(),profile=window.QHPanelPrefs.profile(t),exit=copyExit?{autoAfterBuy:true,takeProfitPct:copyExit.tpPct,stopLossPct:copyExit.slPct,minimumBps:copyExit.slippageBps}:profile&&profile.exit;
      if(!w||!exit||!exit.autoAfterBuy||(!copyExit&&!window.QHPanelPrefs.consent(t))||!(exit.takeProfitPct>0||exit.stopLossPct>0)||!result.confirmed||lc(result.trader)!==lc(w.address)||!/^0x[0-9a-f]{64}$/i.test(result.hash||'')||buySeen.has(result.hash))return;
      buySeen.add(result.hash);var context={chainId:String(t.chainId),address:t.address},who=w.address;
      var r=await caps(t,who);if(!r||!r.orderTypes.tpsl)throw Error(r&&r.reasons&&r.reasons.orders||'TP/SL is not available for this token yet.');
      if(!panel.isConnected||String(t.chainId)!==context.chainId||lc(t.address)!==lc(context.address)||lc(wallet()&&wallet().address)!==lc(who))return;c=r;
      var req={chainId:Number(t.chainId),trader:w.address,token:lc(t.address),kind:'tpsl',side:'sell',expiryDays:window.QHPanelPrefs.orderDays(t),slippageBps:exit.minimumBps,after:{buyTx:result.hash},tpsl:{tp:exit.takeProfitPct>0?[{trigger:{unit:'pct_from_now',value:String(exit.takeProfitPct)},sellPct:100}]:[],sl:exit.stopLossPct>0?{trigger:{unit:'pct_from_now',value:String(-exit.stopLossPct)},sellPct:100}:null}};
      var p=await call('/api/orders/prepare','POST',req);if(!p.ok)throw Error(p.body.message||'TP/SL could not be prepared.');if(!panel.isConnected||String(t.chainId)!==context.chainId||lc(t.address)!==lc(context.address)||lc(wallet()&&wallet().address)!==lc(who)||wallet().provider!==w.provider)return;
      var guard=function(){if(!panel.isConnected||String(t.chainId)!==context.chainId||lc(t.address)!==lc(context.address)||lc(wallet()&&wallet().address)!==lc(who)||wallet().provider!==w.provider)throw Error('Your token or wallet changed. Review this order again.');};
      if(copyExit)p.body.forcePopup=true;var approval=await execution.approval(p.body,w,context,guard);if(approval.needed){sheet(p.body,w,true);return;}var gross=p.body.orders.reduce(function(n,leg){return leg.kind==='stop'&&p.body.orders.length>1?n:n+BigInt(leg.order.amountIn);},0n),exposure=p.body.orders.reduce(function(n,leg){return BigInt(leg.order.amountIn)>n?BigInt(leg.order.amountIn):n;},gross);p.body.valueUsd=Number(exposure)/10**(t.decimals||18)*(r.market.priceUsd||0)||null;await execution.execute(p.body,w,context,guard);window.dispatchEvent(new Event('qh-orders-changed'));
    };
    var offFeatures=window.QHFeatures&&window.QHFeatures.subscribe?window.QHFeatures.subscribe(function(){
      if(!panel.isConnected){if(offFeatures)offFeatures();return;}
      if(!window.QHFeatures.on('advancedOrders')){askRevision++;asked=false;askJob=null;c=null;kind='market';resetTabs();drawForm();support.hidden=true;var orderTabNode=wrap.querySelector('[data-tab="orders"]');if(orderTabNode)orderTabNode.hidden=true;}
      else{support.hidden=false;void ask(true);}
    }):null;
    void ask();
    return { update: function (nt) { var changed=String(nt.chainId)!==String(t.chainId)||lc(nt.address)!==lc(t.address);if(changed){asked=false;askRevision++;askJob=null;c=null;kind='market';tiers=null;quoteSpec=null;}t = nt;if(changed){resetTabs();drawForm();void ask();} } };
  }
  var css = document.createElement("style");
  css.textContent = ".od-tabs{display:flex;gap:4px;flex-wrap:wrap;align-items:center}.od-kind.active{border-color:var(--gold,#d2ad72);color:var(--tx)}" +
    ".od-support{font-size:12px;color:var(--mut);margin:6px 0}.od-support:empty,.od-support[hidden]{display:none}.od-enable{width:100%;min-height:36px;margin:8px 0;border:1px solid var(--gold);border-radius:0;background:var(--s2);color:var(--tx);font:inherit;cursor:pointer}.od-enable[hidden]{display:none}.od-stop-toggle{display:flex;align-items:center;gap:8px;font-size:12px}.od-stop-toggle input{accent-color:var(--gold)}" +
    ".od-mode .tp-payment,.od-mode .tp-thesis,.od-mode .tp-costs,.od-mode .qxt-profile-bar,.od-mode .tp-label,.od-mode .tp-input,.od-mode .tp-amts,.od-mode .tp-meta,.od-mode .tp-go,.od-mode .tp-cashback,.od-mode .te-box,.od-mode .trade-estimate,.od-mode .lt-status,.od-mode .fl-mev,.od-mode .oc-line,.od-mode .fl-gasline,.od-mode .tp-stats,.od-mode .fl-oneclick,.od-mode .fl-gas,.od-mode .be-card,.od-mode .at-box,.od-mode .qpos-box{display:none!important}" +
    ".od-form{display:flex;flex-direction:column;gap:6px;margin-top:8px}.od-l{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;margin-top:4px}" +
    ".od-row{display:flex;gap:6px;align-items:center}.od-two{justify-content:space-between;font-size:12px;color:var(--mut);margin-top:4px}.od-two label{display:flex;align-items:center;gap:6px}.od-two .od-in{width:52px;text-align:right}" +
    ".od-in,.od-u{height:34px;border:1px solid var(--line);border-radius:6px;background:var(--s2,#151917);color:var(--tx);font:inherit;font-size:13px;padding:0 8px;min-width:0;box-sizing:border-box}.od-grow{flex:1}.od-u{max-width:46%}.od-err{border-color:var(--dn)!important}" +
    ".od-tier{display:flex;align-items:center;gap:6px;font-size:13px}.od-tier .od-in{width:64px;text-align:right}.od-mut{color:var(--mut);font-size:12px;margin-left:4px}.od-x,.od-add{border:0;background:none;color:var(--mut);font:inherit;font-size:11px;cursor:pointer;padding:4px;text-align:left}.od-add{color:var(--gold-2,#e1c18d)}" +
    ".od-lvls{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:4px}.od-lvlnote:empty{display:none}" +
    ".od-chips{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.od-chip{height:28px;border:1px solid var(--line);border-radius:6px;background:none;color:var(--mut);font:inherit;font-size:12px;cursor:pointer}.od-chip:hover{color:var(--tx);border-color:var(--gold,#d2ad72)}" +
    ".od-note{font-size:11px;line-height:1.4;color:var(--mut)}.od-msg{font-size:12px;min-height:16px;color:var(--mut)}.od-bad{color:var(--dn)}" +
    /* Fees: small and quiet, the full lines one tap away. */
    ".od-fees,.te-fees{font-size:11px;color:var(--mut)}.od-fees summary,.te-fees summary{cursor:pointer;list-style:none;display:inline-flex;align-items:center;gap:5px;min-height:22px}.od-fees summary::-webkit-details-marker,.te-fees summary::-webkit-details-marker{display:none}" +
    ".od-fees summary::after,.te-fees summary::after{content:\"\";width:5px;height:5px;border-right:1px solid currentColor;border-bottom:1px solid currentColor;transform:rotate(45deg);margin-top:-3px}.od-fees[open] summary::after,.te-fees[open] summary::after{transform:rotate(-135deg);margin-top:2px}" +
    ".od-fees div{padding:2px 0}.od-fees-open{border-top:1px solid var(--line);padding-top:6px}" +
    ".od-go,.od-sign{height:42px;border:0;border-radius:8px;background:var(--gold,#d2ad72);color:#17130b;font:inherit;font-weight:700;font-size:14px;cursor:pointer;margin-top:4px}.od-go:disabled,.od-sign:disabled{opacity:.55;cursor:default}" +
    ".od-scrim{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".od-sheet{width:100%;max-width:400px;max-height:calc(100vh - 32px);overflow-y:auto;background:var(--raised,var(--s1));border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:10px;box-sizing:border-box}" +
    ".od-sh{display:flex;justify-content:space-between;align-items:center;font-family:var(--display,inherit);font-weight:700;font-size:16px}.od-close{border:1px solid var(--line);background:none;color:var(--mut);border-radius:6px;height:28px;padding:0 10px;font:inherit;font-size:12px;cursor:pointer}.od-sign.od-close{border:0;color:#17130b;height:42px;font-size:14px}" +
    ".od-order{border:1px solid var(--line);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:5px}.od-order b{font-size:14px}.od-pv{display:flex;justify-content:space-between;gap:12px;font-size:12.5px}.od-pv span{color:var(--mut)}.od-pv i{font-style:normal;text-align:right;font-variant-numeric:tabular-nums}" +
    ".od-step{font-size:12.5px;line-height:1.4}.od-step span{display:inline-block;font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:var(--gold-2,#e1c18d);margin-right:8px}" +
    ".od-table{width:100%;border-collapse:collapse;font-size:13px}.od-table th{text-align:left;font-weight:500;font-size:11px;color:var(--mut);padding:8px 12px;border-bottom:1px solid var(--line)}.od-table td{padding:9px 12px;border-bottom:1px solid var(--line)}" +
    ".od-cancel,.od-revoke,.od-onchain{height:28px;padding:0 10px;border:1px solid var(--line);border-radius:6px;background:none;color:var(--tx);font:inherit;font-size:12px;cursor:pointer}.od-revoke{margin-left:10px}.od-tmsg{padding:8px 12px}" +
    "@media (max-width:767px){.od-chip{height:44px}.od-in,.od-u{height:44px;font-size:16px}.od-kind{min-height:44px}.od-go,.od-sign{height:48px}.od-scrim{align-items:flex-end;padding:0}.od-sheet{max-width:none;border-radius:14px 14px 0 0;padding-bottom:calc(16px + env(safe-area-inset-bottom))}}";
  document.head.appendChild(css);
  return { attach: attach, mismatch: mismatch, feesHtml: feesHtml };
})();
