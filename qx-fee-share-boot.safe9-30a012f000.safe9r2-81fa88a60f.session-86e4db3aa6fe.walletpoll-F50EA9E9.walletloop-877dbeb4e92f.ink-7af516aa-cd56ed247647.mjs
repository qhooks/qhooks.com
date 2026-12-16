import {allowedPool, mountFeeShare, createFeeShareIO, renderNoLaunch} from '/qx-fee-share.safe9-034eda4397.mjs';
if (!allowedPool(window.location.search)) renderNoLaunch(document);
else Promise.all([import("/wallet-hub-fresh.safe9-195abb319b.session-474a9853ae08.walletloop-b80e46034cb3.ink-7af516aa-2738cba09389.mjs"), import("/qx-taps.safe9-146e2bc17c.safe9r2-38b77b1211.session-7f55177eaf48.walletpoll-DD50960A.walletloop-fba04a03cdd6.ink-7af516aa-bf5aa1ad2a82.mjs")]).then(([wallet, reads]) => {
  mountFeeShare({document, search: window.location.search, hub: wallet.getWalletHub(window), io: createFeeShareIO(reads.createReadClient())});
}).catch(() => { document.getElementById('qfs-root').textContent = 'Could not load setup. Reload to try again.'; });
