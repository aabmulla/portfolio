import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const code = readFileSync(resolve(root, 'freshness.js'), 'utf8');
const current = '1111111111111111';
const newer = '2222222222222222';

async function simulate(latest, {href = 'https://aab.sa/?source=profile#projects', storageDenied = false, offline = false, versioned = true} = {}) {
  const redirects = [], requests = [], timers = [], stored = new Map(), events = new Map();
  let now = 100000;
  const sandbox = {
    URL, AbortController, Set, Number,
    Date: {now: () => now},
    document: {
      baseURI: href, hidden: false,
      querySelector: name => versioned ? {content: name.includes('site-version') ? current : '1000'} : null,
      addEventListener: (event, callback) => events.set(event, callback)
    },
    location: {href, replace: destination => redirects.push(destination)},
    sessionStorage: {
      getItem(key) {if (storageDenied) throw Error('Denied'); return stored.get(key);},
      setItem(key, value) {if (storageDenied) throw Error('Denied'); stored.set(key, value);}
    },
    window: {addEventListener: (event, callback) => events.set(event, callback)},
    setTimeout: () => 1, clearTimeout() {}, setInterval: callback => timers.push(callback),
    fetch: async (url, options) => {
      requests.push({url: String(url), options});
      if (offline) throw Error('Offline');
      return {ok: true, json: async () => latest};
    }
  };
  vm.runInNewContext(code, sandbox);
  const flush = () => new Promise(resolve => setImmediate(resolve));
  await flush();
  return {redirects, requests, events, timers, sandbox, async tick() {now += 61000; timers.forEach(fn => fn()); await flush();}};
}

test('a newer release refreshes once and retains the section and existing query', async () => {
  const page = await simulate({version: newer, publishedAt: 2000});
  assert.equal(page.redirects.length, 1);
  const url = new URL(page.redirects[0]);
  assert.equal(url.searchParams.get('v'), newer);
  assert.equal(url.searchParams.get('source'), 'profile');
  assert.equal(url.hash, '#projects');
  assert.equal(page.requests[0].options.cache, 'no-store');
  await page.tick();
  assert.equal(page.redirects.length, 1);
});

test('same release and older edge responses never cause reloads', async () => {
  for (const latest of [{version: current, publishedAt: 2000}, {version: newer, publishedAt: 500}]) {
    assert.equal((await simulate(latest)).redirects.length, 0);
  }
});

test('an already versioned URL cannot loop even if session storage is blocked', async () => {
  const page = await simulate({version: newer, publishedAt: 2000}, {href: `https://aab.sa/?v=${newer}`, storageDenied: true});
  await page.tick();
  assert.equal(page.redirects.length, 0);
});

test('denied storage still refreshes at most once in an open page', async () => {
  const page = await simulate({version: newer, publishedAt: 2000}, {storageDenied: true});
  await page.tick();
  assert.equal(page.redirects.length, 1);
});

test('offline and malformed metadata leave the current page usable', async () => {
  for (const latest of [{version: 'invalid', publishedAt: 2000}, {version: newer, publishedAt: 'tomorrow'}, null]) {
    assert.equal((await simulate(latest)).redirects.length, 0);
  }
  assert.equal((await simulate({}, {offline: true})).redirects.length, 0);
});

test('checks pause while the tab is hidden and resume on visible visits', async () => {
  const page = await simulate({version: current, publishedAt: 1000});
  page.sandbox.document.hidden = true;
  await page.tick();
  assert.equal(page.requests.length, 1);
  page.sandbox.document.hidden = false;
  page.events.get('visibilitychange')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(page.requests.length, 2);
});

test('unbuilt local previews do not make update requests', async () => {
  assert.equal((await simulate({}, {versioned: false})).requests.length, 0);
});

test('the public build fingerprints all linked local files and fonts, including the PDF', () => {
  execFileSync(process.execPath, ['scripts/build.mjs'], {cwd: root});
  const output = resolve(root, '_site');
  const html = readFileSync(resolve(output, 'index.html'), 'utf8');
  const release = JSON.parse(readFileSync(resolve(output, 'version.json'), 'utf8'));
  assert.ok(html.includes(`<meta name="site-version" content="${release.version}">`));
  let sawPDF = false;
  for (const [, link] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    if (/^(?:https?:|mailto:|tel:|#)/.test(link)) continue;
    const url = new URL(link, 'https://aab.sa/');
    const path = decodeURIComponent(url.pathname.slice(1));
    const bytes = readFileSync(resolve(output, path));
    assert.equal(url.searchParams.get('v'), createHash('sha256').update(bytes).digest('hex').slice(0, 16), path);
    if (path.endsWith('.pdf')) sawPDF = true;
  }
  assert.ok(sawPDF);
  assert.match(readFileSync(resolve(output, 'assets/arabic.css'), 'utf8'), /arabic-regular\.ttf\?v=[a-f0-9]{16}/);
  assert.equal(existsSync(resolve(output, 'README.md')), false);
  assert.equal(existsSync(resolve(output, '.git')), false);
  assert.equal(existsSync(resolve(output, 'tests')), false);
});

test('publishing back to the root keeps the content version stable across rebuilds', () => {
  execFileSync(process.execPath, ['scripts/build.mjs', '--write-source'], {cwd: root});
  const first = JSON.parse(readFileSync(resolve(root, 'version.json'), 'utf8'));
  execFileSync(process.execPath, ['scripts/build.mjs', '--write-source'], {cwd: root});
  const second = JSON.parse(readFileSync(resolve(root, 'version.json'), 'utf8'));
  assert.equal(first.version, second.version);
  const source = readFileSync(resolve(root, 'index.html'), 'utf8');
  assert.equal([...source.matchAll(/name="site-version"/g)].length, 1);
  assert.ok(source.includes(`content="${second.version}"`));
});
