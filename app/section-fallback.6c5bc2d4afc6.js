(() => {
  const destinations = {
    hooks: '/hooks',
    launch: '/create',
    community: '/community',
    portfolio: '/portfolio',
  };
  function target(href) {
    const source = new URL(href, location.href);
    if (source.origin !== location.origin) return;
    const match = /^#\/(hooks|launch|community|portfolio)(?:\/|\?|$)/.exec(source.hash);
    if (!match) return;
    const section = match[1];
    const destination = new URL(destinations[section], source);
    destination.search = source.search;
    for (const [key, value] of new URLSearchParams(source.hash.split('?')[1] || ''))
      destination.searchParams.set(key, value);
    if (section !== 'hooks') destination.searchParams.set('classic', '1');
    return destination.pathname + destination.search;
  }
  function handoff() {
    const destination = target(location.href);
    if (destination) location.replace(destination);
  }
  handoff();
  addEventListener('hashchange', handoff);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const href = new URL(link.href, location.href);
    if (href.pathname !== location.pathname) return;
    const destination = target(href);
    if (!destination) return;
    event.preventDefault();
    location.assign(destination);
  }, true);
})();
