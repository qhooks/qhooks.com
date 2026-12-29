import {dividendsFlagOn} from './qx-dividends.mjs';
if (dividendsFlagOn()) {
 const {mountTokenDividendsPage} = await import("/qx-token-dividends.safe9-fc9dc69811.session-83568ed42f7e.walletpoll-E9AFF7A5.collectany-BD08564C.walletloop-271ad98dadea.ink-7af516aa-285d4e7ff3b1.locks2-d940344361.mjs");
 await mountTokenDividendsPage();
}
