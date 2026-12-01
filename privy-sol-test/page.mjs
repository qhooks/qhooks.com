import {runQ1, solanaWallet} from './q1.mjs';
const mount = document.getElementById('q1-app');
async function start() {
  const response = await fetch('/api/privy-sol-test/info', {cache: 'no-store'});
  if (!response.ok) throw Error('The test is unavailable. Refresh when it has been enabled.');
  const info = await response.json();
  if (!info.csId || !info.appId) throw Error('The test user has not been prepared. Refresh after setup.');
  const [{React, createRoot, PrivyProvider, usePrivy}, {useAuthorizationSignature}] = await Promise.all([import('./sdk-bridge.mjs'), import('./authorization.mjs')]);
  const h = React.createElement;
  function App() {
    const {ready, authenticated, user, login, logout} = usePrivy();
    const {generateAuthorizationSignature} = useAuthorizationSignature();
    const [busy, setBusy] = React.useState(false), [elapsed, setElapsed] = React.useState(null), [prompt, setPrompt] = React.useState(null), [result, setResult] = React.useState(null), [status, setStatus] = React.useState('Ready'), [error, setError] = React.useState('');
    const address = solanaWallet(user), identity = user?.id;
    React.useEffect(() => {setElapsed(null); setPrompt(null); setResult(null); setError(''); setStatus('Ready');}, [identity]);
    const current = React.useRef(identity); current.current = identity;
    async function sign() {
      if (busy) return;
      const owner = identity;
      setBusy(true); setElapsed(null); setPrompt(null); setResult(null); setError(''); setStatus('Refreshing');
      try {
        const answer = await runQ1({info, address, generateAuthorizationSignature, onSigned: ms => {if (current.current === owner) setElapsed(ms);}});
        if (current.current !== owner) return;
        setResult(answer.result); setStatus((answer.ok ? 'Passed' : 'Refused') + ' · status ' + answer.status);
      } catch (e) {if (current.current === owner) {setError(e?.message || 'The test failed. Try again.'); setStatus('Failed');}}
      finally {setBusy(false);}
    }
    return h(React.Fragment, null,
      h('h1', null, 'Solana permission test'),
      h('p', {className:'muted'}, 'Sign in with the throwaway test email. One tap signs an update to your own condition set.'),
      !ready ? h('p', {role:'status'}, 'Refreshing') : !authenticated ? h('button', {onClick:() => login({loginMethods:['email']})}, 'Sign in with email') : h(React.Fragment, null,
        h('p', null, 'Signed in as ' + (user?.email?.address || 'email unavailable')),
        h('p', null, 'Wallet ' + (address || 'unavailable')),
        !address && h('p', {role:'status'}, 'No embedded Solana wallet is linked to this user. Sign in with the prepared test email.'),
        h('button', {disabled:busy || !address, onClick:sign}, busy ? 'Refreshing' : 'Sign condition set update'),
        h('button', {className:'secondary', disabled:busy, onClick:() => logout().catch(e => setError(e.message))}, 'Sign out')),
      elapsed !== null && h('section', null, h('p', null, `Signature took ${elapsed} ms`), h('p', null, 'A prompt appeared: ' + (prompt === null ? 'choose yes or no' : prompt ? 'yes' : 'no')), h('div', {className:'choices', role:'group', 'aria-label':'Did a prompt appear while signing?'}, ...[true,false].map(value => h('button', {key:String(value),className:'secondary','aria-pressed':prompt===value,onClick:() => setPrompt(value)}, value?'Yes':'No')))),
      h('p', {role:'status', 'aria-live':'polite', 'data-result-status':true}, ready ? status : 'Refreshing'),
      error && h('p', {role:'alert'}, error),
      result && h('pre', {'data-q1-result':true}, JSON.stringify(result, null, 2)));
  }
  createRoot(mount).render(h(PrivyProvider, {appId:info.appId, config:{loginMethods:['email'], embeddedWallets:{ethereum:{createOnLogin:'off'},solana:{createOnLogin:'off'}}, appearance:{theme:'light',walletChainType:'solana-only'}}}, h(App)));
}
start().catch(error => {
  mount.replaceChildren();
  const heading = document.createElement('h1'); heading.textContent = 'Solana permission test';
  const message = document.createElement('p'); message.setAttribute('role','alert'); message.textContent = error.message || 'The test could not load.';
  const refresh = document.createElement('button'); refresh.textContent = 'Refresh'; refresh.onclick = () => location.reload();
  mount.append(heading, message, refresh);
});
