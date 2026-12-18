import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync, readdirSync, mkdirSync} from 'node:fs';
import {dirname, extname, resolve, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, '_site');
const files = new Map();
const textExtensions = new Set(['.html', '.css', '.js', '.svg', '.txt']);
const hash = content => createHash('sha256').update(content).digest('hex').slice(0, 16);

function collect(name) {
  const bytes = readFileSync(resolve(root, name));
  files.set(name, textExtensions.has(extname(name))
    ? Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n')) : bytes);
}
function collectAssets(folder) {
  for (const item of readdirSync(resolve(root, folder), {withFileTypes: true})) {
    const name = `${folder}/${item.name}`;
    if (item.isDirectory()) collectAssets(name);
    else if (item.isFile()) collect(name);
  }
}
for (const name of ['index.html', 'style.css', 'motion.css', 'script.js', 'motion.js', 'freshness.js', 'Abdulbari_Mulla_CV.pdf', 'CNAME', '.nojekyll']) collect(name);
collectAssets('assets');

function versioned(link, from = 'index.html') {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(link)) return link;
  const url = new URL(link, `https://build.invalid/${from}`);
  const name = decodeURIComponent(url.pathname.slice(1));
  if (!files.has(name)) throw new Error(`Missing public asset ${link} in ${from}`);
  url.searchParams.set('v', hash(files.get(name)));
  return link.split(/[?#]/)[0] + url.search + url.hash;
}

// Font files get versions too, before computing the stylesheet's fingerprint.
for (const [name, bytes] of files) {
  if (!name.endsWith('.css')) continue;
  const css = bytes.toString('utf8').replace(/url\(\s*(['"]?)([^'"\s)]+)\1\s*\)/g,
    (match, quote, link) => `url(${quote}${versioned(link, name)}${quote})`);
  files.set(name, Buffer.from(css));
}
let html = files.get('index.html').toString('utf8')
  .replace(/^\s*<meta name="site-(?:version|published-at)"[^>]+>\n/gm, '')
  .replace(/\b(src|href)=(['"])([^'"]+)\2/g,
  (match, attribute, quote, link) => `${attribute}=${quote}${versioned(link)}${quote}`);
files.set('index.html', Buffer.from(html));
const digest = createHash('sha256');
for (const [name, bytes] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
  digest.update(name).update('\0').update(bytes).update('\0');
}
const version = digest.digest('hex').slice(0, 16);
const publishedAt = Date.now();
html = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n  <meta name="site-version" content="${version}">\n  <meta name="site-published-at" content="${publishedAt}">`);
files.set('index.html', Buffer.from(html));
files.set('version.json', Buffer.from(JSON.stringify({version, publishedAt}) + '\n'));
mkdirSync(output, {recursive: true});
for (const [name, bytes] of files) {
  const destination = resolve(output, name);
  if (relative(output, destination).startsWith('..')) throw new Error('Invalid output path');
  mkdirSync(dirname(destination), {recursive: true});
  writeFileSync(destination, bytes);
}
// Some connected static hosts publish the repository root. Keep it current too.
if (process.argv.includes('--write-source')) {
  for (const [name, bytes] of files) {
    if (name === 'index.html' || name === 'version.json' || name.endsWith('.css')) {
      writeFileSync(resolve(root, name), bytes);
    }
  }
}
console.log(`Built ${files.size} public files, release ${version}`);
