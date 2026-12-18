import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { projectRoutes } from '../src/data/projectRoutes.ts';

const args = process.argv.slice(2);
const host = args.find(arg => !arg.startsWith('--'));
const root = new URL(host || 'https://gd-portfolio-omega.vercel.app');
assert(root.protocol === 'https:' || (root.protocol === 'http:' && root.hostname === '127.0.0.1'),
  'Use a public HTTPS site or a local 127.0.0.1 preview.');
assert.equal(root.pathname, '/', 'Pass the website origin, not a page path.');
assert(!root.username && !root.password && !root.search && !root.hash, 'Do not include credentials or query parameters.');

const checked = [];
const escape = (value) => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
async function get(path, type) {
  const url = new URL(path, root);
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  assert.equal(response.status, 200, `${url.pathname}: HTTP ${response.status}`);
  assert.equal(new URL(response.url).origin, root.origin, `${url.pathname}: unexpected cross-origin redirect`);
  assert.match(response.headers.get('content-type') || '', type, `${url.pathname}: unexpected content type`);
  checked.push(path);
  return response;
}
const home = await (await get('/', /text\/html/i)).text();
assert(home.includes('Ashish Ranjan — Game Development &amp; Technical Art Portfolio') ||
       home.includes('Ashish Ranjan — Game Development & Technical Art Portfolio'));
const asset = home.match(/<script type="module"[^>]+src="(\/assets\/[^"]+\.js)"/)?.[1];
assert(asset, 'Missing JavaScript entry URL.');
if (args.includes('--compare-dist')) {
  const local = await readFile('dist/index.html', 'utf8');
  assert(local.includes(`src="${asset}"`), 'The live JS entry does not match this local build.');
}
await (await get(asset, /(?:application|text)\/(?:java|ecma)script/i)).arrayBuffer();

for (let i = 0; i < projectRoutes.length; i += 4) {
  await Promise.all(projectRoutes.slice(i, i + 4).map(async ({ slug, title }) => {
    const html = await (await get(`/projects/${slug}/`, /text\/html/i)).text();
    assert(html.includes(`<title>${escape(title)} — Ashish Ranjan</title>`), `${slug}: got a fallback or stale title`);
    assert(html.includes('Project overview'), `${slug}: missing static project overview`);
  }));
}
const textIndex = await (await get('/work/', /text\/html/i)).text();
assert(textIndex.includes('<title>Project index — Ashish Ranjan</title>'));
assert(!/<script\b/i.test(textIndex), 'Text index unexpectedly returned an app shell.');
assert.equal((textIndex.match(/<article id=/g) || []).length, projectRoutes.length);

const pdf = 'portfolio-media/ashish-ranjan-gamedev-resume.pdf';
const pdfResponse = await get('/' + pdf, /application\/pdf/i);
assert.deepEqual(Buffer.from(await pdfResponse.arrayBuffer()), await readFile('public/' + pdf),
  'Live résumé differs from its tracked public copy.');
const social = '/social-preview.png?v=2';
const socialResponse = await get(social, /image\/png/i);
assert.deepEqual(Buffer.from(await socialResponse.arrayBuffer()), await readFile('public/social-preview.png'),
  'Live sharing image differs from its tracked public copy.');
console.log(`Verified ${checked.length} responses: homepage, current bundle, ${projectRoutes.length} case pages, text index, résumé and social image.`);
