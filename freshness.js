'use strict';

// GitHub Pages serves generated version metadata. Direct local source previews skip this.
(() => {
  const current = document.querySelector('meta[name="site-version"]')?.content;
  const publishedAt = Number(document.querySelector('meta[name="site-published-at"]')?.content);
  if (!current || !Number.isFinite(publishedAt)) return;
  let checking = false;
  let lastCheck = -Infinity;
  const attempted = new Set();

  async function checkVersion() {
    if (document.hidden || checking || Date.now() - lastCheck < 60000) return;
    checking = true;
    lastCheck = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const endpoint = new URL('version.json', document.baseURI);
      endpoint.searchParams.set('check', String(Date.now()));
      const response = await fetch(endpoint, {cache: 'no-store', signal: controller.signal});
      if (!response.ok) return;
      const latest = await response.json();
      if (!/^[a-f0-9]{16}$/.test(latest.version) || !Number.isFinite(latest.publishedAt)) return;
      // Ignore older edge responses and never refresh the same release repeatedly.
      if (latest.version === current || latest.publishedAt <= publishedAt || attempted.has(latest.version)) return;
      const destination = new URL(location.href);
      if (destination.searchParams.get('v') === latest.version) return;
      const key = `portfolio-refreshed:${latest.version}`;
      try { if (sessionStorage.getItem(key)) return; } catch {}
      attempted.add(latest.version);
      try { sessionStorage.setItem(key, '1'); } catch {}
      destination.searchParams.set('v', latest.version);
      location.replace(destination.href);
    } catch {
      // Offline visits remain usable. Try again on the next online/visible check.
    } finally {
      clearTimeout(timeout);
      checking = false;
    }
  }
  checkVersion();
  window.addEventListener('pageshow', checkVersion);
  window.addEventListener('online', () => {lastCheck = -Infinity; checkVersion();});
  document.addEventListener('visibilitychange', checkVersion);
  setInterval(checkVersion, 60000);
})();
