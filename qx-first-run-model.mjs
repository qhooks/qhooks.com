import {FIRST_RUN_MONEY} from './qx-first-run-controller.mjs';
export const FIRST_RUN_STEPS=Object.freeze([
 Object.freeze({name:'Balance',title:'One balance.',body:'Your money shows as one Balance in your Home coin, across every chain.'}),
 Object.freeze({name:'Buy buttons',title:'Your buy buttons.',body:'Pick the amounts you tap most.'}),
 Object.freeze({name:'One tap',title:'One tap.',body:'Buy any token on any chain with one tap. Sells land back in your Balance.'}),
 Object.freeze({name:'Rewards',title:'Trading pays you back.',body:FIRST_RUN_MONEY.cashback+'\n'+FIRST_RUN_MONEY.bring})
]);
export const FIRST_RUN_FOOTER='QHooks never holds your funds. Only trade at qhooks.com; we never DM first.';
