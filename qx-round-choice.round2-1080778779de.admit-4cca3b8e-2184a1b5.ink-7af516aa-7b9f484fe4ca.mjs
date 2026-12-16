// One public launch/quote selection shared by the React adapter and legacy form.
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import {roundFactoryFor,roundVersion,checkQuoteIndex} from './qx-round-core.round2-bc30de64a271.admit-4cca3b8e-35f44e1e.mjs';
export function roundLaunchChoice({chainId,factory,type='standard',quoteIndex=0,style=0}) {
 const c=chainById(chainId),version=roundVersion(roundFactoryFor(chainId));
 if(!c)throw Error('Choose a supported launch chain.');
 const build=type==='multi'?c.simpleLaunchMulti:type==='paired'?c.simpleLaunchPairs:null;
 const launchFactory=build?.address||factory;
 const q=checkQuoteIndex(chainId,launchFactory,quoteIndex,style,version||1);
 const entry=q?build?.quotes?.find(row=>row[0]===q):null;
 if(q&&!entry)throw Error('This quote asset is not supported for this round.');
 const quote=q?{address:entry[2],symbol:entry[1],decimals:entry[3],wrapNative:false}:c.quote;
 if(!quote||!launchFactory)throw Error('This launch is not available for contributor rounds.');
 return {factory:launchFactory,quoteIndex:q,quote,version};
}
