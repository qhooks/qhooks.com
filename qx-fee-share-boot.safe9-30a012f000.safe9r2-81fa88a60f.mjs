import {allowedPool, mountFeeShare, createFeeShareIO, renderNoLaunch} from '/qx-fee-share.safe9-034eda4397.mjs';
if (!allowedPool(window.location.search)) renderNoLaunch(document);
else Promise.all([import('/wallet-hub-fresh.safe9-195abb319b.mjs'), import('/qx-taps.safe9-146e2bc17c.safe9r2-38b77b1211.mjs')]).then(([wallet, reads]) => {
  mountFeeShare({document, search: window.location.search, hub: wallet.getWalletHub(window), io: createFeeShareIO(reads.createReadClient())});
}).catch(() => { document.getElementById('qfs-root').textContent = 'Could not load setup. Reload to try again.'; });
