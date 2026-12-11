import {dividendsFlagOn} from './qx-dividends.mjs';
if (dividendsFlagOn()) {
 const {mountTokenDividendsPage} = await import("/qx-token-dividends.safe9-fc9dc69811.session-83568ed42f7e.walletpoll-E9AFF7A5.collectany-BD08564C.walletloop-271ad98dadea.mjs");
 await mountTokenDividendsPage();
}
