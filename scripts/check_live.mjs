import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { projectRoutes, propHuntGamePath } from '../src/data/projectRoutes.ts';
import { projectClipPath, projectVideos, supplementalProjectVideos } from '../src/data/projectVideos.ts';

const args = process.argv.slice(2);
const host = args.find(arg => !arg.startsWith('--'));
const root = new URL(host || 'https://gd-portfolio-omega.vercel.app');
assert(root.protocol === 'https:' || (root.protocol === 'http:' && root.hostname === '127.0.0.1'),
  'Use a public HTTPS site or a local 127.0.0.1 preview.');
assert.equal(root.pathname, '/', 'Pass the website origin, not a page path.');
assert(!root.username && !root.password && !root.search && !root.hash, 'Do not include credentials or query parameters.');

const checked = [];
const escape = (value) => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const compare = args.includes('--compare-dist');
const noScript = html => html.match(/<noscript>([\s\S]*?)<\/noscript>/i)?.[1];
const shareTags = html => [...html.matchAll(/<meta (?:property="og:(?:url|image[^"]*)"|name="twitter:image[^"]*") content="([^"]+)"/g)]
  .map(([, value]) => {
    if (!value.startsWith('https://')) return value;
    const url = new URL(value);
    return url.pathname + url.search;
  });


async function get(path, type, requiredRobotsTag) {
  const url = new URL(path, root);
  for (let attempt = 1; attempt <= 3; attempt++) {
    let response, bytes;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (response.ok) bytes = Buffer.from(await response.arrayBuffer());
      else await response.body?.cancel();
    } catch (error) {
      if (attempt === 3) throw new Error(`${url.pathname}: request failed after ${attempt} attempts`, { cause: error });
      await delay(attempt * 300);
      continue;
    }
    assert.equal(new URL(response.url).origin, root.origin, `${url.pathname}: unexpected cross-origin redirect`);
    if ([502, 503, 504].includes(response.status) && attempt < 3) {
      await delay(attempt * 300);
      continue;
    }
    assert.equal(response.status, 200, `${url.pathname}: HTTP ${response.status}`);
    assert.match(response.headers.get('content-type') || '', type, `${url.pathname}: unexpected content type`);
    if (requiredRobotsTag && root.protocol === 'https:') {
      assert.match(response.headers.get('x-robots-tag') || '', requiredRobotsTag,
        `${url.pathname}: missing the PDF indexing directive`);
    }
    checked.push(path);
    return bytes;
  }
}
const home = (await get('/', /text\/html/i)).toString('utf8');
assert(home.includes('Ashish Ranjan — Gameplay Programmer | Unity &amp; Unreal') ||
       home.includes('Ashish Ranjan — Gameplay Programmer | Unity & Unreal'));
const asset = home.match(/<script type="module"[^>]+src="(\/assets\/[^"]+\.js)"/)?.[1];
assert(asset, 'Missing JavaScript entry URL.');
if (compare) {
  const local = await readFile('dist/index.html', 'utf8');
  assert(local.includes(`src="${asset}"`), 'The live JS entry does not match this local build.');
  assert.equal(noScript(home), noScript(local), 'The live homepage fallback differs from this local build.');
}
const scriptContent = /(?:application|text)\/(?:java|ecma)script/i;
const entryBytes = await get(asset, scriptContent);
if (compare) {
  assert(entryBytes.equals(await readFile('dist' + asset)), 'The entry JavaScript bytes differ from this build.');
  const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
  const bundles = [...new Set(Object.values(manifest).flatMap(chunk => [chunk.file, ...(chunk.css ?? [])]))]
    .filter(file => file && /\.(js|css)$/.test(file) && '/' + file !== asset);
  assert(bundles.some(file => file.includes('/CanvasContainer-')), 'The build manifest must include the optional Arcade.');
  for (let i = 0; i < bundles.length; i += 4) {
    await Promise.all(bundles.slice(i, i + 4).map(async file => {
      const bytes = await get('/' + file, file.endsWith('.css') ? /text\/css/i : scriptContent);
      assert(bytes.equals(await readFile('dist/' + file)), `Live lazy bundle differs from this build: ${file}`);
    }));
  }
  for (const name of ['televisionVintage', 'speakerSmall', 'pottedPlant']) {
    const path = '/arcade-props/' + name + '.glb';
    const bytes = await get(path, /(?:model\/gltf-binary|application\/octet-stream)/i);
    assert.equal(bytes.toString('ascii', 0, 4), 'glTF', `Invalid Arcade prop: ${path}`);
    assert(bytes.equals(await readFile('dist' + path)), `Live Arcade prop differs from this build: ${path}`);
  }
}

for (let i = 0; i < projectRoutes.length; i += 4) {
  await Promise.all(projectRoutes.slice(i, i + 4).map(async ({ id, slug, title }) => {
    const html = (await get(`/projects/${slug}/`, /text\/html/i)).toString('utf8');
    assert(html.includes(`<title>${escape(title)} — Ashish Ranjan</title>`), `${slug}: got a fallback or stale title`);
    assert(html.includes('Project overview'), `${slug}: missing static project overview`);
    if (id.startsWith('EX-PH-')) assert(html.includes(`href="${propHuntGamePath}">See the full Prop Hunt game`), `${slug}: missing game link`);
    if (compare) {
      const local = await readFile(`dist/projects/${slug}/index.html`, 'utf8');

      assert.deepEqual(shareTags(html), shareTags(local), `${slug}: live sharing tags differ from this local build`);
      assert.equal(html.split('<body>')[1], local.split('<body>')[1], `${slug}: live case content differs from this local build`);
    }
  }));
}
const textIndex = (await get('/work/', /text\/html/i)).toString('utf8');
assert(textIndex.includes('<title>Gameplay programming work — Ashish Ranjan</title>'));
assert(!/<script\b/i.test(textIndex), 'Text index unexpectedly returned an app shell.');
assert.equal((textIndex.match(/<article id=/g) || []).length, projectRoutes.length);
if (compare) assert.equal(textIndex, await readFile('dist/work/index.html', 'utf8'), 'Live text index differs from this local build.');

const propHunt = (await get('/games/prop-hunt/', /text\/html/i)).toString('utf8');
assert(propHunt.includes('<title>Prop Hunt | Game Showcase by Ashish Ranjan</title>'));
assert(propHunt.includes('How a round plays') && propHunt.includes('/projects/prop-disguise/'));
assert(propHunt.includes('Before · Traffic cone') && propHunt.includes('After · Wooden crate'));
assert(propHunt.includes('Two cropped frames from one in-engine take'));
assert(propHunt.includes('Read what happens in the trailer') && propHunt.includes('Spatial taunt test'));
assert(propHunt.includes('data-trailer-time="17"') && propHunt.includes('blue Moroccan vase'));
assert(propHunt.includes('data-trailer-time="24"') && propHunt.includes('runtime logs, not visible HUD'));
assert(propHunt.includes('isolated Unreal reference view') && propHunt.includes('meters are not part of the game HUD'));
assert(propHunt.includes('inspected Blueprint flow, not a graph screenshot') && propHunt.includes('ChangePropOnServer') && propHunt.includes('UpdateMeshMulticast'));

assert(!/<video[^>]*\bautoplay\b/i.test(propHunt), 'Showcase videos should play only on request.');
assert.equal([...propHunt.matchAll(/<video[^>]*\bloading="lazy"/g)].length,7,'The seven secondary video posters should defer near the viewport.');
const heroProof = propHunt.match(/<dl class="hero-proof">([\s\S]*?)<\/dl>/)?.[1] ?? '';
assert(heroProof.includes('What I built') && heroProof.includes('What was tested') && heroProof.includes('same-PC'));
assert(propHunt.includes('href="/portfolio-media/ashish-ranjan-gamedev-resume.pdf"'));

assert(propHunt.includes('name="twitter:card" content="summary_large_image"'), 'Missing large social card for Prop Hunt.');
const launchStatus = JSON.parse((await get('/launch-status.json', /application\/json/i)).toString('utf8'));
const robotsMode = launchStatus.searchIndexing ? 'index,follow' : 'noindex,follow';
assert.deepEqual([...propHunt.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(match=>match[1]), [robotsMode], 'Prop Hunt must follow the site-wide indexing policy.');
const showcaseImage = shareTags(propHunt).find(path => path.endsWith('/prop-hunt-trailer.webp'));
assert.equal(showcaseImage, '/games/prop-hunt/prop-hunt-trailer.webp', 'Missing actual in-engine trailer still in the share preview.');
if (compare) assert.equal(propHunt, await readFile('dist/games/prop-hunt/index.html', 'utf8'), 'The live Prop Hunt page differs from this local build.');
for (const [path, type] of [
  ['/games/prop-hunt/showcase.css', /text\/css/i],
  ['/games/prop-hunt/prop-disguise-before-after.webp', /^image\/webp/i],
  ['/games/prop-hunt/showcase.js', /(?:application|text)\/(?:java|ecma)script/i],
  ['/games/prop-hunt/prop-hunt-trailer.mp4', /^video\/mp4/i],
  [showcaseImage, /^image\/webp/i],
]) {
  const asset = await get(path, type);
  if (compare) assert.deepEqual(asset, await readFile('dist' + path), `Prop Hunt asset differs from this local build: ${path}`);
}

const depotPath='/games/undead-overtime/';
const depotPage=(await get(depotPath,/text\/html/i)).toString('utf8');
assert(depotPage.includes('<title>Undead Overtime | Game Showcase by Ashish Ranjan</title>'));
assert(depotPage.includes('not a Depot trailer or co-op footage'));
assert(depotPage.includes('What I built') && depotPage.includes('Logged test result') &&
  depotPage.includes('On one PC, a host and guest powered the depot, cleared three waves, and extracted together.'));
assert(depotPage.includes('HostMissionTeamSizeTests.cs#L18-L43') && depotPage.includes('simulated players, not network clients'));
assert(depotPage.includes('/projects/undead-overtime/') && depotPage.includes('NATIVE_ACCEPTANCE_A063050.md'));
assert.deepEqual([...depotPage.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(match=>match[1]),[robotsMode]);
await get(depotPath+'depot.css',/text\/css/i);
if (compare) assert.equal(depotPage, await readFile('dist'+depotPath+'index.html','utf8'), 'The live Undead Overtime page differs from this local build.');

const nipunPath='/games/nipun-tarang/';
const nipunPage=(await get(nipunPath,/text\/html/i)).toString('utf8');
assert(nipunPage.includes('<title>NIPUN Tarang | Game Showcase by Ashish Ranjan</title>'));
assert(nipunPage.includes('In Flying Math, arithmetic answers help a bird clear obstacles.') &&
  nipunPage.includes('In Shabd Machine, players build Marathi words from letter tiles.'));
assert(nipunPage.includes('href="/projects/nipun-tarang/">Read the technical case'));
assert(nipunPage.includes('Client source, artwork, recordings, and builds'));
assert(!/<(?:video|audio|canvas|img)\b/i.test(nipunPage), 'Keep client media out of the public NIPUN game page.');
assert.deepEqual([...nipunPage.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(match=>match[1]),[robotsMode]);
await get(nipunPath+'learning.css',/text\/css/i);
if (compare) assert.equal(nipunPage, await readFile('dist'+nipunPath+'index.html','utf8'), 'The live NIPUN page differs from this local build.');

for (const [prefix, page] of [[depotPath,depotPage],[nipunPath,nipunPage]]) {
  const share=prefix+'share.png';
  assert(shareTags(page).includes(share), `Missing dedicated share card: ${prefix}`);
  const bytes=await get(share,/^image\/png/i);
  assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630);
  if(compare) assert.deepEqual(bytes,await readFile('dist'+share),`Live share image differs from build: ${prefix}`);
}

for (const path of ['/portfolio-media/case-player.js', '/portfolio-media/media-recovery.js']) {
  const script = await get(path, /(?:application|text)\/(?:java|ecma)script/i);
  if (compare) assert.deepEqual(script, await readFile('dist' + path), `Live video controls differ from the tested script: ${path}`);
}

const pdf = 'portfolio-media/ashish-ranjan-gamedev-resume.pdf';
const pdfNoIndex = /(?:^|[,;\s])noindex(?:$|[,;\s])/i;
const pdfResponse = await get('/' + pdf, /application\/pdf/i, pdfNoIndex);
const previousProfile = 'portfolio-media/ashish-ranjan-profile.pdf';
assert.deepEqual(await get('/' + previousProfile, /application\/pdf/i, pdfNoIndex),
  await readFile('public/' + previousProfile), 'The archived profile PDF differs from its tracked copy.');
assert.deepEqual(pdfResponse, await readFile('public/' + pdf),
  'Live résumé differs from its tracked public copy.');
const social = '/social-preview.png?v=2';
const socialResponse = await get(social, /image\/png/i);
assert.deepEqual(socialResponse, await readFile('public/social-preview.png'),
  'Live sharing image differs from its tracked public copy.');
if (compare) {
  for (const clip of [...Object.values(projectVideos), ...Object.values(supplementalProjectVideos)]) {
    if (clip.captions) {
      const path = projectClipPath(clip, 'en.vtt');
      const bytes = await get(path, /^text\/vtt/i);
      assert.deepEqual(bytes, await readFile('dist' + path), `Live captions differ from build: ${path}`);
    }
    for (const [extension, type] of [['mp4', /^video\/mp4/i], ['webp', /^image\/webp/i]]) {
      const path = projectClipPath(clip, extension);
      const bytes = await get(path, type);
      assert.deepEqual(bytes, await readFile('dist' + path), `Live media differs from tracked build: ${path}`);
      if (extension === 'mp4') {
        const lastByte = Math.min(1023, bytes.length - 1);
        const range = await fetch(new URL(path, root), {
          headers: { Range: `bytes=0-${lastByte}` },
          signal: AbortSignal.timeout(12000),
        });
        assert.equal(new URL(range.url).origin, root.origin, `${path}: unexpected range redirect`);
        assert.equal(range.status, 206, `${path}: expected a partial response for video playback`);
        assert.equal(range.headers.get('content-range'), `bytes 0-${lastByte}/${bytes.length}`, `${path}: wrong media range`);
        assert.deepEqual(Buffer.from(await range.arrayBuffer()), bytes.subarray(0, lastByte + 1), `${path}: range bytes differ`);
        checked.push(path + ' (range)');
      }
    }
  }
}
console.log(`Verified ${checked.length} responses: homepage, current client bundles, ${projectRoutes.length} case pages, text index, résumé, social image and configured media.`);
