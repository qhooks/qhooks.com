import {portfolioReader} from './qx-portfolio-read.ink-7af516aa-50b16faca941.locks2-00a9c31897.mjs';
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import {OFFICIAL} from './qx-official.mjs';
// "Your rewards" on /me (catalyst 7b, 2026-11-08): cashback earned, referral earnings and staking payouts for the
// connected wallet, from /api/qhooks/rewards (on-chain events plus what is claimable now), and a share card with the
// wallet's referral link. Only amounts that already exist on chain: no estimates, rates or projections.
const NAMES = {'1': 'Ethereum', '8453': 'Base', '4663': 'Robinhood Chain'};

/// Wei string → short decimal text ("0", "0.0003", "642.84").
export function units(wei, decimals = 18) {
  let n; try { n = BigInt(wei || 0); } catch { n = 0n; }
  if (n === 0n) return '0';
  if (decimals === 0) return n.toLocaleString('en-US');
  const s = n.toString().padStart(decimals + 1, '0'), whole = s.slice(0, -decimals) || '0', frac = s.slice(-decimals).replace(/0+$/, '');
  if (whole !== '0') return Number(whole) >= 1000 ? Number(whole).toLocaleString('en-US') : whole + (frac ? '.' + frac.slice(0, 2) : '');
  const lead = frac.match(/^0*/)[0].length;
  return lead >= 8 ? '< 0.00000001' : '0.' + frac.slice(0, lead + 2).replace(/0+$/, '');
}
// Address-bound prices prevent a token with a copied ticker from repricing rewards.
export function rewardPrices(report){
 const prices={};
 for(const c of report?.chains||[]){
  const native=c.native?.priceUsd,chain=chainById(c.chainId);
  if(Number.isFinite(native)&&native>0){prices[c.chainId+':'+'0x'+'0'.repeat(40)]=native;if(chain?.wrappedNative)prices[c.chainId+':'+chain.wrappedNative.toLowerCase()]=native;if(c.native.symbol==='ETH')prices[c.chainId+':WETH']=native;}
  for(const t of c.tokens||[])if(Number.isFinite(t.priceUsd)&&t.priceUsd>0){const address=String(t.address||'').toLowerCase();prices[c.chainId+':'+address]=t.priceUsd;const official=OFFICIAL.find(x=>String(x.chainId)===String(c.chainId)&&x.token===address);if(official)prices[c.chainId+':'+official.symbol]=t.priceUsd;}
 }
 return prices;
}
/// The page model: one line per chain and currency with a non-zero amount; empty lists mean zero.
export function rewardAmount(raw,decimals,symbol,where,price){
 const amount=Number(raw||0)/10**decimals,usd=Number.isFinite(price)&&price>0?amount*price:null;
 const dollars=usd===null?'—':usd>0&&usd<.01?'<$0.01':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(usd);
 return dollars+' · '+units(raw,decimals)+' '+symbol+' · '+where;
}
export function rewardsModel(d) {
  const cashback = [], referral = [];
  for (const c of d?.chains || []) for (const x of c.currencies || []) {
    if (d?.partial?.map(String).includes(String(c.chainId))) continue;
    const where = NAMES[c.chainId] || c.name;
    if (BigInt(x.cashbackEarnedWei || 0) > 0n) cashback.push(rewardAmount(x.cashbackEarnedWei,x.decimals,x.symbol,where,d.prices?.[c.chainId+':'+String(x.address||'').toLowerCase()]));
    if (BigInt(x.referralEarnedWei || 0) > 0n) referral.push(rewardAmount(x.referralEarnedWei,x.decimals,x.symbol,where,d.prices?.[c.chainId+':'+String(x.address||'').toLowerCase()]));
  }
  const s = d?.partial?.includes('staking') ? null : d?.staking;
  const pair = (t, q) => [BigInt(t || 0) > 0n && units(t) + ' ' + s.token,
    BigInt(q || 0) > 0n && units(q) + ' ' + s.quote].filter(Boolean).join(' + ');
  const paid = s ? pair(s.paidTokenWei, s.paidQuoteWei) : '', pending = s ? pair(s.pendingTokenWei, s.pendingQuoteWei) : '';
  const claimable = (d?.chains || []).some(c => (c.currencies || []).some(x => BigInt(x.claimableWei || 0) > 0n));
  const partial = (d?.partial || []).map(id => id === 'staking' ? 'staking' : NAMES[id] || d.chains?.find(c=>String(c.chainId)===String(id))?.name || chainById(id)?.name || 'a network');
  const stakingLines=(t,q)=>[[t,s?.token],[q,s?.quote]].filter(([raw])=>BigInt(raw||0)>0n).map(([raw,symbol])=>rewardAmount(raw,18,symbol,NAMES[s.chainId]||s.chainId,d.prices?.[s.chainId+':'+symbol]));
  return {cashback, referral, paid, pending,paidLines:s?stakingLines(s.paidTokenWei,s.paidQuoteWei):[],pendingLines:s?stakingLines(s.pendingTokenWei,s.pendingQuoteWei):[], claimable, partial, link: d?.referralLink || ''};
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function tile(title, lines, zero, note, unavailable = false) {
  const t = el('div', 'qyr-tile'); t.append(el('h4', null, title));
  if (unavailable) t.append(el('p', 'qyr-amt', 'Could not read this right now'));
  else if (!lines.length) t.append(el('p', 'qyr-amt', '$0.00'));
  if (lines.length) {
    const ul = el('ul', 'qyr-lines');
    for (const l of lines) {
      const item = el('li', 'qyr-amt'), parts = l.split(' · ');
      if (parts.length === 3) {
        item.title = 'USD estimate from portfolio prices. Token amounts are earned rewards.';
        item.append(el('span', 'qyr-number', parts[0] + ' · ' + parts[1]),
          el('span', 'qyr-sep', ' · '), el('span', 'qyr-chain', parts[2]));
      } else item.textContent = l;
      ul.append(item);
    }
    t.append(ul);
  }
  if (unavailable) t.append(el('p', 'qyr-note', 'Unavailable rewards are excluded.'));
  else if (note) t.append(el('p', 'qyr-note', note)); else if (!lines.length) t.append(el('p', 'qyr-note', zero));
  return t;
}
function shareCard(link) {
  const card = el('div', 'qyr-share'), face = el('div', 'qyr-share-face');
  const logo = el('img'); logo.src = '/qhooks-logo.jpg'; logo.alt = ''; logo.width = 40; logo.height = 40;
  face.append(logo, el('p', 'qyr-share-k', 'Trade on QHooks with my link'), el('code', 'qyr-share-link', link.replace(/^https:\/\//, '')));
  const copy = el('button', 'qa-btn qa-btn-primary', 'Copy link'), share = el('button', 'qa-btn', 'Share'), say = el('p', 'qa-status');
  copy.type = share.type = 'button'; say.setAttribute('role', 'status');
  copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(link); say.textContent = 'Link copied.'; } catch { say.textContent = link; } });
  share.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({title: 'QHooks', text: 'Trade on QHooks with my link', url: link}); return; } catch (e) { if (e?.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(link); say.textContent = 'Link copied.'; } catch { say.textContent = link; }
  });
  const acts = el('div', 'qa-actions'); acts.append(copy, share);
  card.append(face, acts, say);
  return card;
}
// Before a wallet is connected (newcomer walk, 2026-11-12): what your link will look like, one plain example and the one
// Connect button on the page section (the cards below hide theirs while this shows). No rates here: the numbers wait for
// one consistent story from Randall.
export function sampleCard() {
  const card = el('div', 'qyr-share qyr-sample'), face = el('div', 'qyr-share-face');
  const logo = el('img'); logo.src = '/qhooks-logo.jpg'; logo.alt = ''; logo.width = 40; logo.height = 40;
  const link = el('code', 'qyr-share-link', 'qhooks.com/terminal?ref='); link.append(el('span', 'qyr-ph', 'your-wallet-address'));
  face.append(logo, el('p', 'qyr-share-k', 'Trade on QHooks with my link'), link);
  const go = el('button', 'qa-btn qa-btn--primary', 'Connect to get your link'); go.type = 'button'; go.setAttribute('data-qa-connect', '');
  const acts = el('div', 'qa-actions'); acts.append(go);
  card.append(el('p', 'qyr-sample-k', 'Your referral link looks like this'), face,
    el('p', 'qyr-example', 'Example: a friend opens your link and buys a token in the terminal. Their eligible trades credit you, and your share shows up here to claim.'), acts);
  return card;
}
export function renderRewards(root, d, now = Date.now()) {
  const m = rewardsModel(d); root.replaceChildren();
  const grid = el('div', 'qyr-grid');
  grid.append(
    tile('Cashback earned', m.cashback, 'Trade in the terminal to earn cashback.',
      m.claimable ? 'Claim balances in the cashback card below.' : '', m.partial.some(id => id !== 'staking')),
    tile('Referral earnings', m.referral, 'Share your link. You earn when wallets you bring trade.', '',
      m.partial.some(id => id !== 'staking')),
    tile('Staking payouts', m.paidLines, 'Stake QHOOKS to receive a share of its income.',
      m.pendingLines.length ? 'Claimable now: ' + m.pendingLines.join('; ') : '', !d?.staking || m.partial.includes('staking')));
  const live = el('p', 'qyr-live', '');
  root.append(grid);
  if (m.partial.length) grid.children[0].append(el('p', 'qyr-note', m.partial.join(', ') + ' rewards refreshing'));
  if (m.link) root.append(shareCard(m.link));
  root.append(live);
  return m;
}

let seq = 0;
async function load(root, me) {
  const mine = ++seq;
  document.getElementById('qa-rewards')?.classList.toggle('is-out', !me);
  if (!me) { root.replaceChildren(sampleCard()); return; }
  root.replaceChildren(el('p', 'qyr-note', 'Reading your rewards…'));
  for (let i = 0; i < 3; i++) {
    try {
      if (mine !== seq) return;
      const r = await fetch('/api/qhooks/rewards?wallet=' + me);
      if (r.ok) {
        const d=await r.json(),reader=portfolioReader();
        const paint=report=>{if(mine!==seq)return;renderRewards(root,{...d,prices:rewardPrices(report)});};
        paint(reader.cached('evm',me)?.report);
        try{paint(await reader.read('evm',me));}catch{}
        if(mine!==seq)return;
        if(d.partial?.length&&i<2){await new Promise(x=>setTimeout(x,15000));continue;}return;
      }
    } catch {}
    if (mine !== seq) return;
    if (!root.querySelector('.qyr-grid')) root.replaceChildren(el('p', 'qyr-note', 'Refreshing your rewards.'));
    await new Promise(x => setTimeout(x, 4000));
  }
}
export async function mountYourRewards(root) {
  const {connectedAddress, onWalletChange} = await import("/qx-chain.locks2-da3676d6b7.mjs");
  load(root, connectedAddress());
  onWalletChange(a => load(root, a));
}
if (typeof document !== 'undefined') { const root = document.getElementById('qyr-panel'); if (root) mountYourRewards(root); }
