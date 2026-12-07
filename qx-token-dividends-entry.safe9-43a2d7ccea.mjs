import {dividendsFlagOn} from './qx-dividends.mjs';
if (dividendsFlagOn()) {
 const {mountTokenDividendsPage} = await import('./qx-token-dividends.safe9-fc9dc69811.mjs');
 await mountTokenDividendsPage();
}
