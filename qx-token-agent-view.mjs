import {habitMarkup} from './qx-habit-look.mjs';
import {AGENT_AVATARS,USER_SIGNAL_SOURCES,pnlTone,momentWords} from './qx-token-agent-model.mjs';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cents = n => ({minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2});
const usd = n => n === null || n === undefined ? 'Not known' : (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US', cents(n));
// A coin can cost far less than a cent.
const price = n => n && Math.abs(n) < 0.01 ? '$' + n.toLocaleString('en-US', {maximumSignificantDigits: 3}) : usd(n);
const BRAINS = {levels: 'Follows price levels', signal: 'Follows signals', ai: 'Rules written by AI'};
const STATES = {active: 'Running', paused: 'Paused', closing: 'Selling everything', closed: 'Closed'};
export function previewTable(preview){return '<div class="ta-preview"><h3>Seven-day plan preview</h3><p>Own-index prices · gains and losses · estimated router fees included</p><div class="ta-table-scroll" tabindex="0" aria-label="Backtest daily P and L"><table><thead><tr><th>Day</th><th>Buys / sells</th><th>Spent</th><th>Realized</th><th>Open position</th><th>Total P&amp;L</th></tr></thead><tbody>'+preview.table.map(r=>'<tr><td>'+esc(r.day)+'</td><td>'+r.buyFills+' / '+r.sellFills+'</td><td>'+usd(r.spentUsd)+'</td><td>'+usd(r.realizedPnlUsd)+'</td><td>'+usd(r.unrealizedPnlUsd)+'</td><td class="ta-'+pnlTone(r.pnlUsd)+'">'+(r.pnlUsd===null?'Not evaluated':usd(r.pnlUsd))+'</td></tr>').join('')+'</tbody></table></div>'+(!preview.table.length?'<p>No usable historical entries are available for this plan.</p>':'')+[...(preview.notes||[]),...(preview.results||[]).flatMap(r=>[...r.notes,r.assumptions,'Usable price points: '+r.coverage.usable+' / '+r.coverage.points])].map(n=>'<p class="ta-note">'+esc(n)+'</p>').join('')+'</div>';}
export function mintSheet({chainId='8453',token=''}={}){
 return '<form class="ta-form"><div class="ta-heading"><div><p class="ta-eyebrow">YOUR STRATEGY. YOUR AGENT.</p><h2 id="ta-mint-title">Mint an agent</h2></div><button type="button" data-ta-dismiss aria-label="Close mint sheet">×</button></div><p>Free to mint. Up to five active agents. Trades use your wallet and its one-click limits.</p><div class="ta-fields"><label>Agent name<input name="name" required maxlength="48" placeholder="Patient Ledger" autocomplete="off"></label><fieldset class="ta-avatars"><legend>Choose an avatar</legend>'+AGENT_AVATARS.map((a,i)=>'<label><input type="radio" name="avatar" value="'+a.id+'" '+(i===0?'checked':'')+'><span aria-hidden="true">'+a.glyph+'</span><b>'+a.label+'</b></label>').join('')+'</fieldset></div><fieldset class="ta-brains"><legend>Choose a brain</legend>'+[['levels','Levels','Prices, dips and scheduled buys'],['signal','Signals','Only sources you choose'],['ai','AI strategy','Your style, with hard limits']].map(([id,label,desc],i)=>'<label><input type="radio" name="brain" value="'+id+'" '+(i===0?'checked':'')+'><strong>'+label+'</strong><span>'+desc+'</span></label>').join('')+'</fieldset><div class="ta-fields"><label>Chain<select name="chainId">'+[['8453','Base'],['4663','Robinhood Chain'],['1','Ethereum'],['42161','Arbitrum'],['56','BNB Chain'],['99901','Elysium']].map(([id,n])=>'<option value="'+id+'" '+(id===chainId?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Token address<input name="token" value="'+esc(token)+'" pattern="0x[0-9a-fA-F]{40}" placeholder="0x…" autocomplete="off"></label></div><label data-ta-strategy>Plan or strategy<textarea name="strategy" rows="3" maxlength="4000">buy 0.01 at 10 price, sell half at 2x, stop at -40%</textarea></label><section data-ta-signal hidden><div class="ta-fields"><label>Signal source<select name="source">'+USER_SIGNAL_SOURCES.map(s=>'<option value="'+s+'">'+s.replaceAll('-',' ')+'</option>').join('')+'</select></label><label>Native amount per signal<input name="amountIn" type="number" min="0.00000001" step="any" value="0.01"></label></div><label>Selected wallets / Callers / event names / Pulse %<input name="selection" placeholder="Wallet addresses you choose, separated by commas"></label><p>Launchpad: graduation, migration, dex-paid, lp-lock or lp-burn. Pulse: your minimum volume surge percentage.</p></section><section data-ta-ai hidden><p>Your Orbio CREDIT pays inference. A wallet signature derives your own Orbio key once; it is stored encrypted for this agent. Default: one cycle every five minutes. No automatic top-ups.</p><label class="ta-check"><input type="checkbox" name="sampleAi"> Use my CREDIT for a sampled AI replay (up to 8 calls; missing historical guard facts are skipped)</label><label>Maximum AI calls per hour<input name="callsPerHour" type="number" min="1" max="12" value="12"></label></section><fieldset><legend>Hard limits · USD</legend><div class="ta-fields ta-four"><label>Per trade<input name="perTradeUsd" type="number" min="0" step="any" value="5" required></label><label>Per day<input name="perDayUsd" type="number" min="0" step="any" value="20" required></label><label>Total spend<input name="totalUsd" type="number" min="0" step="any" value="50" required></label><label>Open positions<input name="maxOpenPositions" type="number" min="1" max="20" value="3" required></label></div></fieldset><div data-ta-preview></div><p data-ta-message role="status" aria-live="polite"></p><div class="ta-actions"><button type="button" data-ta-preview-button>Preview last 7 days</button><button class="ta-primary" type="submit" disabled>Mint free &amp; activate</button></div><p class="ta-note">Normal trading fees and gas apply. With one-click off, orders wait for “Confirm in your wallet”. AI buys require known QProof, creator ≤5% and liquidity ≥$20,000.</p></form>';
}
export function profileView(p) {
  const closed = p.status === 'closed';
  const closing = p.status === 'closing';
  const next = closed ? 'This agent is closed.'
    : p.nextTriggerAt != null && p.nextTriggerLabel ? p.nextTriggerLabel + ' ' + momentWords(p.nextTriggerAt) : p.nextTrigger;
  const avatar = AGENT_AVATARS.find(a => a.id === p.avatar) || AGENT_AVATARS[0];
  const distance = !closed && p.status !== 'paused' && typeof p.triggerDistancePct === 'number'
    ? ' · ' + Math.abs(p.triggerDistancePct).toFixed(1) + '% from current price' : '';
  const orbio = p.brain === 'ai'
    ? '<button data-ta-orbio>' + (p.inferenceReady ? 'Update Orbio key' : 'Connect Orbio') + '</button>' : '';
  const fallbackActions = p.ownerControls && !closed ? '<div class="ta-actions">'
    + '<button data-ta-pause>' + (['active', 'closing'].includes(p.status) ? 'Pause' : 'Resume') + '</button>'
    + (closing ? '' : '<button data-ta-close>Close all positions</button>'
      + '<button data-ta-settings>Edit plan &amp; limits</button>' + orbio) + '</div>'
    : closed && p.ownerControls ? '<p><a href="/agents">Mint a new agent</a></p>' : '';
  const controls = {
    pause: '<button data-ta-pause>Pause</button>',
    resume: '<button data-ta-pause>Resume</button>',
    close: '<button data-ta-close>Close all positions</button>',
    edit: '<button data-ta-settings>Edit plan &amp; limits</button>',
    orbio
  };
  const actions = Array.isArray(p.allowedActions) && !closed
    ? p.ownerControls ? '<div class="ta-actions">' + p.allowedActions.map(action => controls[action] ?? '').join('') + '</div>' : ''
    : fallbackActions;
  const panel = closed || Array.isArray(p.allowedActions) && p.allowedActions.every(action => ['pause', 'resume'].includes(action))
    ? {...p, ownerControls: false} : p;
  const link = l => l.url
    ? '<a href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.hash.slice(0, 8)) + '…</a>' : esc(l.hash);
  const trades = p.trades.map(t => '<tr><td>' + esc(new Date(t.at).toLocaleString()) + '</td><td>' + esc({buy: 'Buy', sell: 'Sell'}[t.side] || t.side) +
    '</td><td>' + esc(t.amountIn) + ' / ' + esc(t.amountOut) + '</td><td>' + price(t.priceUsd) + '</td><td>' +
    t.txLinks.map(link).join(' ') + '</td></tr>').join('');
  const tone = p.pnlUsd == null ? '' : ' class="ta-' + pnlTone(p.pnlUsd) + '"';
  return '<section class="ta-profile"><div class="ta-profile-head"><div class="ta-avatar ta-avatar-' + avatar.id +
    '" aria-hidden="true">' + avatar.glyph + '</div><div><p class="ta-eyebrow">' + esc((BRAINS[p.brain] || p.brain) + '. ' + (STATES[p.status] || p.status)) +
    '</p><h1>' + esc(p.name) + '</h1><p>' + esc(next) + distance + '</p></div></div>' +
    '<div class="ta-stats"><div><span>Total P&amp;L</span><strong' + tone + '>' + usd(p.pnlUsd) + '</strong></div>' +
    '<div><span>Realized</span><strong>' + usd(p.realizedPnlUsd) + '</strong></div>' +
    '<div><span>Open positions</span><strong>' + p.positionCount + '</strong></div></div>' +
    (p.resultNote ? '<p>' + esc(p.resultNote) + '</p>' : '') + actions +
    lossPanel(panel) + habitMarkup(panel) +
    '<div data-ta-profile-message role="status" aria-live="polite"></div><section class="ta-card"><h2>The rules, in plain words</h2><ul>' +
    p.rules.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul><p>Per trade ' + usd(p.limits.perTradeUsd) +
    ' · Per day ' + usd(p.limits.perDayUsd) + ' · Total ' + usd(p.limits.totalUsd) + '</p></section>' +
    '<section class="ta-card"><h2>Recorded trades</h2>' +
    '<p class="ta-scroll-hint">Scroll sideways to see every trade detail.</p>' +
    '<div class="ta-table-scroll" tabindex="0" aria-label="Recorded trades, scroll sideways"><table><thead>' +
    '<tr><th>Time</th><th>Side</th><th>Quantity in / out</th><th>Execution USD</th><th>Transaction</th></tr></thead>' +
    '<tbody>' + trades + '</tbody></table></div>' + (trades ? '' : '<p>No confirmed fills yet.</p>') + '</section></section>';
}

export function lossPanel(p) {
  // Back on paper has its own words and its own Start again in the weekly check.
  const loss = p.habitStopped ? (p.loss?.limitUsd == null ? null : {...p.loss, message: null, stopped: false}) : p.loss;
  return '<section class="ta-card" data-loss-limit><h2>Loss limit</h2><p>' +
    esc(loss?.message || (loss ? 'Lost ' + usd(loss.lossUsd) + ' of ' + usd(loss.limitUsd) + ' so far.' : 'No loss limit yet.')) +
    '</p>' + (loss?.movedNote ? '<p>' + esc(loss.movedNote) + '</p>' : '') +
    (loss?.excludedNote ? '<p>' + esc(loss.excludedNote) + '</p>' : '') +
    (loss ? '<p>Counts finished trades, open coins and network fees together, so gains cover losses. ' +
      'A fast fall can go past this amount.</p>' : '') + (p.ownerControls && !p.habitStopped ?
      '<a href="/app/community/agents?loss=' + encodeURIComponent(p.id) + '">' +
      (loss?.stopped ? 'Start again' : loss ? 'Change the loss limit' : 'Set a loss limit') + '</a>' : '') + '</section>';
}

export function lossFields() {
  return '<fieldset><legend>Loss limit for the whole agent</legend><label>Amount in dollars' +
    '<input name="lossUsd" type="number" min="0.01" max="1000000000" step="0.01" inputmode="decimal"></label>' +
    '<label class="ta-check"><input type="checkbox" name="noLossLimit"> <span>No loss limit</span></label>' +
    '<p>Counts finished trades, open coins and network fees together, so gains cover losses. A fast fall can go past this amount.</p></fieldset>';
}
