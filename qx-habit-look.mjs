// Runs on the server, in the agent page and inside the paper page's own script, so it may use nothing from outside itself.
export function habitMarkup(profile) {
  if (!profile.ownerControls || !profile.habitCheck && !profile.habitOrigin) return '';
  const esc = value => String(value ?? '').replace(/[&<>"']/g,
    char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[char]);
  const lasting = seconds => {
    if (seconds < 60) return 'under a minute';
    const [n, unit] = seconds < 5400 ? [seconds / 60, 'minute'] : seconds < 129600 ? [seconds / 3600, 'hour'] : [seconds / 86400, 'day'];
    return Math.round(n) + ' ' + unit + (Math.round(n) === 1 ? '' : 's');
  };
  const usd = n => '$' + Number(n).toLocaleString('en-US', {maximumFractionDigits: 2});
  const times = n => Number(n.toFixed(2)) + 'x';
  const move = pct => Number(Math.abs(pct).toFixed(1)) + (pct < 0 ? '% down' : '% up');
  const clock = utc => {
    const hour = (((Math.round(utc) - new Date().getTimezoneOffset() / 60) % 24) + 24) % 24;
    return (Math.floor(hour) % 12 || 12) + (hour < 12 ? ' AM' : ' PM');
  };
  const count = (n, one) => n + ' ' + one + (n === 1 ? '' : 's');
  const habits = {
    buySize: n => 'One buy: ' + usd(n), mostCoin: n => 'Most on a coin: ' + usd(n), perDay: n => 'In a day: ' + usd(n),
    coinsDay: n => 'New coins a day: ' + Math.round(n), addAt: n => 'Buys more of a coin at ' + move((n - 1) * 100),
    again: n => n < 2 ? 'Never buys the same coin again' : 'Can buy the same coin again',
    sellAt: n => 'First sale at ' + times(n), sellShare: n => 'Sells ' + Math.round(n) + '% there',
    nextAt: n => 'Next sale at ' + times(n), nextShare: n => 'Sells ' + Math.round(n) + '% there',
    bestAt: n => 'Lets it run to ' + times(n), sellAfter: n => 'Holds a winner for ' + lasting(n),
    cutAt: n => 'Cuts a loss at ' + move(-n), cutAfter: n => 'Gives a loser ' + lasting(n),
    afterLoss: n => 'After a loss, buys ' + times(n) + ' the size', waitAfter: n => 'Waits ' + lasting(n) + ' after a loss',
    hour: n => 'Buys from ' + clock(n) + ' for six hours', open: n => 'Coins at once: ' + Math.round(n)
  };
  const origin = profile.habitOrigin;
  const sources = Object.entries(origin?.habits ?? {}).filter(([key]) => habits[key]).map(([key, value]) => '<li>'
    + esc(habits[key](value.value)) + '<br><small>From ' + esc(value.wallet.slice(0, 6) + '…' + value.wallet.slice(-4))
    + ', with ' + count(value.trades, 'trade') + '</small></li>').join('');
  const practiceLink = origin?.practiceId ? '<p><a href="/agents/' + encodeURIComponent(origin.practiceId)
    + '">See it on paper</a></p>' : '';
  const sourceList = sources ? '<details><summary>Where its habits came from</summary><ul>'
    + sources + '</ul></details>' : '';
  const originPanel = practiceLink + sourceList;
  const look = profile.habitCheck;
  if (!look) return originPanel ? '<section class="ta-card habit-look">' + originPanel + '</section>' : '';
  const result = value => (value < 0 ? 'lost $' : 'made $') + Math.abs(value).toFixed(2) + ' per $100';
  const lines = [];
  const details = [];
  if (look.per100 !== null) lines.push('In the last ' + look.days + ' days it ' + result(look.per100)
    + ' on ' + count(look.count, 'finished coin') + '.');
  if (look.count < 20) lines.push('Not enough finished coins yet: ' + look.count + ' of 20.');
  if (look.comparedWith) lines.push((look.comparedWith === 'own-earlier-record' ? 'Before that it ' : 'Before that, on paper, it ')
    + result(look.comparisonPer100) + ' on ' + count(look.comparisonCount, 'coin') + '.');
  if (look.practiceCount) lines.push('On paper, over the same days, it ' + result(look.practicePer100)
    + ' on ' + count(look.practiceCount, 'coin') + '.');
  if (look.excluded) details.push(count(look.excluded, 'coin') + ' left out: the coins moved, or a fee is not known.');
  if (look.carried) lines.push('A few big wins carry this agent, so a quiet month says little.');
  const sales = Object.entries(look.sales ?? {});
  for (const [key, sale] of sales) {
    const say = sale.t ? lasting : move;
    const name = key === 'loss' ? 'Its loss cut' : key.startsWith('target')
      ? 'Its ' + (['first', 'second', 'third'][Number(key.slice(6))] ?? 'last') + ' target' : 'Its time exit';
    const done = sale.t ? ' sold after ' : ' sold ';
    details.push(name + ' is set at ' + say(sale.p) + '. The last ' + (sale.n === 1 ? 'one' : sale.n) + done + say(sale.x)
      + (sale.n === 1 ? '' : ' on average') + (sale.pn ? '. On paper: ' + say(sale.px) : '') + '.'
      + (sale.slips ? ' That is far from what you picked.' : ''));
  }
  if (sales.length) details.push('What it buys has no line of its own. It shows in the totals above.');
  const stopped = !!profile.habitStopped;
  const said = list => list.map(line => '<p>' + esc(line) + '</p>').join('');
  return '<section class="ta-card habit-look" data-habit-look><h2>Weekly check</h2><p>'
    + esc(new Date(look.at).toLocaleDateString('en-US', {month: 'long', day: 'numeric'})) + '</p>'
    + (look.stopped ? '<p><strong>It made money before. Three weekly checks in a row now show a loss.</strong></p>' : '') + said(lines)
    + (look.stopped && profile.mode !== 'paper' && !stopped && !profile.loss?.stopped ? '<button type="button" data-habit-paper>'
      + (profile.habitPractice === false ? 'Stop buying' : 'Back to paper') + '</button>' : '')
    + (stopped ? '<p>' + (profile.habitPractice === false ? '' : 'Back on paper. ')
      + 'It buys nothing more with real money. Its selling rules keep running.</p>'
      + '<p><a href="/app/community/agents?habit=' + encodeURIComponent(profile.id) + '">Start again</a></p>' : '')
    + practiceLink + said(details) + sourceList + '</section>';
}

export const habitStyles = `
.habit-look {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 16px;
  line-height: 1.5;
}
.habit-look button { min-height: 44px; }
.habit-look a { display: inline-flex; align-items: center; min-height: 44px; }
.habit-look summary { padding: 10px 0; cursor: pointer; }
.habit-look p { margin: 12px 0; }
.habit-look p:has(> a) { margin: 0; }
.habit-look ul { margin: 0; padding: 0; list-style: none; }
.habit-look li { padding: 10px 0; }
.habit-look small { font-size: 14px; opacity: .75; }
`;
