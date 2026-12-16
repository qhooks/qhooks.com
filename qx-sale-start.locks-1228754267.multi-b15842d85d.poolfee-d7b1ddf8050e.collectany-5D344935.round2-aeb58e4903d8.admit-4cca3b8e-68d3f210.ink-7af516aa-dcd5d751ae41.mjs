// Sale tier adapter: the same factory step zero and USD prices as one-tap, paid in native coin.
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import {startCapFactory,multiFactory,multiLive,primeCleanFactory,primeMultiFactory} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.mjs';
import {selectedStart,START_PRICE_HOLD} from './qx-guided-start-core.locks-538ed96d96.multi-f1504b691f.poolfee-48567cc026d9.collectany-FFF4C272.round2-f37b044b3a52.admit-4cca3b8e-7e34a543.ink-7af516aa-001320615d2b.mjs';
import {readFactoryStart} from './qx-guided-start.locks-db27abf87c.multi-490f0e0de9.poolfee-a3a06a4ca397.collectany-10218AA3.round2-2a85c041a365.admit-4cca3b8e-1c477e26.ink-7af516aa-c0f09850b760.mjs';
import {readCreateNativeUSD} from './qx-create-prices.ink-7af516aa-f0b048a941bc.mjs';
import {salePriceForCap} from './qx-sale-core.locks-910214f490.multi-57c53e9360.poolfee-11434a02ce80.collectany-D6155AAC.round2-aa8c46ae8c55.admit-4cca3b8e-36fbed89.ink-7af516aa-609b943bf771.mjs';

export async function readSaleStart({chainId,tier='standard',customUsd='',request,readUsd=readCreateNativeUSD}) {
  try {
    const c=chainById(chainId);
    await Promise.all([primeCleanFactory(chainId,a=>request('eth_getCode',[a,'latest'])),primeMultiFactory(chainId,a=>request('eth_getCode',[a,'latest']))]);
    const factory=multiLive(chainId)?multiFactory(chainId):startCapFactory(chainId);
    // Reuse a single USD observation when the factory quote and sale payment are the same coin.
    const prices=new Map(),usd=symbol=>{if(!prices.has(symbol))prices.set(symbol,Promise.resolve(readUsd(symbol)));return prices.get(symbol);};
    const [base,paymentUsd]=await Promise.all([readFactoryStart({chainId,quote:c.quote,factory,steps:0,request,readUsd:usd}),/USD/.test(c.native)?1:usd(c.native)]);
    if(tier==='custom'&&!customUsd)throw Error();
    const selected=selectedStart({tier,customUsd,standardUsd:base.capUsd});
    return {...selected,tier,customUsd,standardUsd:base.capUsd,paymentUsd,factory,price:salePriceForCap({capUsd:selected.selectedCapUsd,paymentUsd})};
  } catch {throw new TypeError(START_PRICE_HOLD);}
}
