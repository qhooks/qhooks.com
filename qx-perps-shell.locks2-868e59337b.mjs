import './wallet-login.locks2-1a711035cc.mjs';
import { getWalletHub } from './wallet-hub.mjs';
const hub = getWalletHub(window);
const login = document.getElementById('qhc-dialog');
const connect = document.getElementById('connect-wallet');
hub.setOpen(() => login.showModal());
connect.addEventListener('click', () => login.showModal());
document.getElementById('close-login').addEventListener('click', () => login.close());
hub.subscribe((snapshot) => {
  const address = snapshot.current?.owner;
  connect.textContent = address ? 'Account' : 'Sign in';
  document.getElementById('wallet-status').textContent = address ? address.slice(0, 6) + '…' + address.slice(-4) : '';
});
hub.subscribeWallets((wallets) => {
  const choices = document.getElementById('qhc-choices');
  choices.replaceChildren(
    ...wallets.map((wallet) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = wallet.name;
      button.addEventListener('click', async () => {
        try {
          await hub.connect(wallet.uuid);
          login.close();
        } catch (error) {
          document.getElementById('qhc-login-status').textContent = error.message;
        }
      });
      return button;
    }),
  );
});
