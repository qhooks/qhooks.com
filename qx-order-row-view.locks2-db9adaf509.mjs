const address = value => typeof value === 'string' && /^0x[0-9a-f]{40}$/i.test(value);
const short = value => address(value) ? value.slice(0, 6) + '…' + value.slice(-4) : 'Coin unavailable';
const decimals = value => Number.isInteger(value) && value >= 0 && value <= 255;

export function classicOrderRow(row, selected, formatUnits) {
  const o = row.order;
  const selectedMatches = selected && String(selected.chainId) === String(row.chainId)
    && ((o.tokenIn === selected.token && o.tokenOut === selected.quote)
      || (o.tokenOut === selected.token && o.tokenIn === selected.quote));
  const labelSide = /^(Buy|Sell) at /i.exec(row.label || '')?.[1]?.toLowerCase();
  const side = row.side || labelSide || (selectedMatches ? o.tokenOut === selected.token ? 'buy' : 'sell'
    : o.upToBalance === true || ['stop','take_profit','trailing'].includes(row.kind) ? 'sell' : null);
  const buy = side === 'buy';
  const saved = address(row.token) && address(row.quote) && side
    && o.tokenIn === (buy ? row.quote : row.token) && o.tokenOut === (buy ? row.token : row.quote);
  const market = saved ? {token: row.token, quote: row.quote, symbol: row.symbol || short(row.token),
    quoteSymbol: row.quoteSymbol || short(row.quote), tdec: row.tdec, qdec: row.qdec,
    key: row.hops?.find(h => [h.key?.currency0, h.key?.currency1].includes(row.token))?.key}
    : selectedMatches ? selected : null;
  const inputDecimals = row.inputDecimals ?? (market ? buy ? market.qdec : market.tdec : undefined);
  const inputSymbol = row.inputSymbol || (market ? buy ? market.quoteSymbol : market.symbol : short(o.tokenIn));
  const outputDecimals = market ? buy ? market.tdec : market.qdec : undefined;
  const outputSymbol = market ? buy ? market.symbol : market.quoteSymbol : short(o.tokenOut);
  const amount = row.status === 'filled' ? row.amountIn : o.amountIn;
  const inputText = decimals(inputDecimals) && typeof amount === 'string' && /^\d+$/.test(amount)
    ? formatUnits(BigInt(amount), inputDecimals, 4) + ' ' + inputSymbol : 'Amount unavailable';
  const what = buy ? 'Buy ' + (market?.symbol || short(o.tokenOut)) + ' with ' + inputText
    : side === 'sell' ? 'Sell ' + inputText : 'Trade ' + inputText;
  const proceeds = row.status === 'filled' && typeof row.amountOut === 'string' && /^\d+$/.test(row.amountOut)
    && decimals(outputDecimals) ? BigInt(row.amountOut) : null;
  return {market, buy, inputDecimals, inputSymbol, outputDecimals, outputSymbol, what, proceeds};
}
