// Cache only the offline page; all other requests use the current network response.
const CACHE = 'qhooks-offline-v1';
const OFFLINE = '/offline';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll([OFFLINE, '/app-icons/icon-192.png']))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE)));
});
// Notification links open public review pages. They never approve or sign a transaction.
function notificationDestination(value) {
  try {
    const url = new URL(value, self.location.origin);
    if (url.origin !== self.location.origin) return null;
    const query = new URLSearchParams();
    if (/^\/agents\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/?$/i.test(url.pathname)) {
      return url.pathname;
    }
    if (['/traders', '/following'].includes(url.pathname)) {
      const wallet = url.searchParams.get('wallet');
      if (wallet && /^(?:0x[\da-f]{40}|solana:[1-9A-HJ-NP-Za-km-z]{32,44})$/i.test(wallet)) {
        query.set('wallet', wallet);
      }
    } else if (url.pathname === '/wallets') {
      const wallet = url.searchParams.get('w');
      const chain = url.searchParams.get('chain');
      if (!/^0x[\da-f]{40}$/i.test(wallet || '') || !/^\d{1,6}$/.test(chain || '')) return null;
      query.set('w', wallet);
      query.set('chain', chain);
    } else if (url.pathname === '/terminal') {
      const token = url.searchParams.get('t');
      if (!/^(?:\d{1,6}:0x[\da-f]{40}|solana:[1-9A-HJ-NP-Za-km-z]{32,44})$/i.test(token || '')) return null;
      query.set('t', token);
      query.set('side', 'buy');
    } else if (url.pathname === '/qproof') {
      const chain = url.searchParams.get('chain');
      const address = url.searchParams.get('q');
      if (!/^(?:\d{1,6}|solana)$/.test(chain || '')) return null;
      if (!/^(?:0x[\da-f]{40}|[1-9A-HJ-NP-Za-km-z]{32,44})$/i.test(address || '')) return null;
      query.set('chain', chain);
      query.set('q', address);
    } else {
      return null;
    }
    return url.pathname + (query.size ? '?' + query : '');
  } catch {
    return null;
  }
}
self.addEventListener('push', event => {
  let value;
  try { value = event.data?.json(); } catch { return; }
  if (!value || typeof value.title !== 'string' || typeof value.body !== 'string') return;
  const destination = notificationDestination(value.url) || '/traders';
  const buy = notificationDestination(value.buy);
  const proof = notificationDestination(value.proof);
  const actions = [
    ...(buy ? [{action: 'buy', title: 'Buy'}] : []),
    ...(proof ? [{action: 'proof', title: 'QProof'}] : []),
  ];
  event.waitUntil(self.registration.showNotification(value.title.slice(0, 100), {
    body: value.body.slice(0, 240),
    icon: '/app-icons/icon-192.png',
    tag: 'qhooks-activity-' + String(value.tradeId || 'latest').slice(0, 80),
    renotify: false,
    actions,
    data: {url: destination, buy, proof},
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const data = event.notification.data;
  const choice = ['buy', 'proof'].includes(event.action) ? data?.[event.action] : data?.url;
  const destination = notificationDestination(choice) || notificationDestination(data?.url) || '/traders';
  event.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(async clients => {
    const current = clients.find(client => new URL(client.url).origin === self.location.origin);
    if (current) {
      await current.navigate(destination);
      return current.focus();
    }
    return self.clients.openWindow(destination);
  }));
});
