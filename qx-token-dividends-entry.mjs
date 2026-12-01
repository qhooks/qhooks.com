import {dividendsFlagOn} from './qx-dividends.mjs';
if (dividendsFlagOn()) {
 const {mountTokenDividendsPage} = await import('./qx-token-dividends.mjs');
 await mountTokenDividendsPage();
}
