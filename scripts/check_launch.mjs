import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {projectRoutes,propHuntGamePath,gameShowcaseRoutes} from '../src/data/projectRoutes.ts';
import {projectClipPath,projectVideoForId} from '../src/data/projectVideos.ts';
import {webpDimensions} from '../build/webpDimensions.ts';
const output=process.argv[2]||'dist';
const status=JSON.parse(readFileSync(`${output}/launch-status.json`,'utf8'));
for(const project of projectRoutes){
  const html=readFileSync(`${output}/projects/${project.slug}/index.html`,'utf8');
  assert.ok(html.includes(`<title>${project.title.replaceAll('&','&amp;')} — Ashish Ranjan</title>`));
  const clip=projectVideoForId(project.id);
  const hasCasePreview=clip && clip.placement!=='supporting' && clip.width/clip.height>=1.5;
  const preview=hasCasePreview ? projectClipPath(clip,'webp') : '/social-preview.png?v=2';
  const previewUrl=status.canonicalOrigin+preview;
  assert.ok(html.includes(`property="og:image" content="${previewUrl}"`));
  assert.ok(html.includes(`name="twitter:image" content="${previewUrl}"`));
  if(hasCasePreview){
    const size=webpDimensions(readFileSync(output+preview),preview);
    assert.ok(html.includes(`property="og:image:width" content="${size.width}"`));
    assert.ok(html.includes(`property="og:image:height" content="${size.height}"`));
  }
  assert.ok(html.includes('property="og:image:alt"'));
  assert.ok(html.includes('name="twitter:image:alt"'));
  assert.ok(html.includes(`property="og:title" content="${project.title.replaceAll('&','&amp;')} — Ashish Ranjan"`));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(html.includes('application/ld+json'));
  assert.ok(html.includes('href="/favicon.svg"'));
  assert.ok(!html.includes('/assets/index-'),'case pages must render without the app bundle');
  assert.ok(html.includes(`rel="canonical" href="${status.canonicalOrigin}/projects/${project.slug}/"`));
  assert.ok(html.includes(`property="og:url" content="${status.canonicalOrigin}/projects/${project.slug}/"`));
  if(status.searchIndexing)assert.ok(html.includes('name="robots" content="index,follow"'));
  else assert.ok(html.includes('name="robots" content="noindex,follow"'));
}
const showcase=readFileSync(`${output}${propHuntGamePath}index.html`,'utf8');
const robotMode=status.searchIndexing?'index,follow':'noindex,follow';
assert.deepEqual([...showcase.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(match=>match[1]),[robotMode]);
assert.ok(showcase.includes(`rel="canonical" href="${status.canonicalOrigin}${propHuntGamePath}"`));
assert.ok(showcase.includes(`name="twitter:image" content="${status.canonicalOrigin}${propHuntGamePath}prop-hunt-trailer.webp"`));
assert.ok(!showcase.includes('GAME_LAUNCH_METADATA_START'));
const disguisePairPath = `${propHuntGamePath}prop-disguise-before-after.webp`;
const disguisePair = readFileSync(output + disguisePairPath);
assert.ok(disguisePair.length >= 20 && disguisePair.length < 40 * 1024, 'Expected a lightweight Prop Hunt image.');
assert.equal(disguisePair.toString('ascii',0,4), 'RIFF');
assert.equal(disguisePair.toString('ascii',8,12), 'WEBP');
assert.equal(disguisePair.readUInt32LE(4) + 8, disguisePair.length, 'Prop Hunt WebP data is corrupt.');
assert.deepEqual(disguisePair, readFileSync('public' + disguisePairPath), 'Prop Hunt image differs from its source asset.');
assert.ok(showcase.includes(`src="${disguisePairPath}"`), 'Missing Prop Hunt native before/after image.');

for(const game of gameShowcaseRoutes){
  const page=readFileSync(`${output}${game.path}index.html`,'utf8');
  assert.equal([...page.matchAll(/href="\/\?view=studio&amp;cabinet=([^"]+)"/g)].map(match=>match[1]).join(','),
    Array(2).fill(game.path.split('/')[2]).join(','), 'Arcade return links must open their own cabinet.');

  assert.deepEqual([...page.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(match=>match[1]),[robotMode]);
  assert.ok(page.includes(`rel="canonical" href="${status.canonicalOrigin}${game.path}"`));
  const nav=page.match(/<nav class="other-games" aria-label="Other game showcases">([\s\S]*?)<\/nav>/)?.[1] ?? '';
  assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(match=>match[1]),gameShowcaseRoutes.filter(other=>other.path!==game.path).map(other=>other.path));
  if(game.path!==propHuntGamePath){
    const share=`${game.path}share.png`;
    const image=readFileSync(output+share);
    assert.equal(image.subarray(1,4).toString(),'PNG');
    assert.equal(image.readUInt32BE(16),1200);assert.equal(image.readUInt32BE(20),630);
    assert.ok(page.includes(`property="og:image" content="${status.canonicalOrigin}${share}"`));
    assert.ok(page.includes(`name="twitter:image" content="${status.canonicalOrigin}${share}"`));
    assert.ok(page.includes('property="og:image:alt"') && page.includes('portfolio schematic'));
  }

}
const work=readFileSync(`${output}/work/index.html`,'utf8');
const workUrl=`${status.canonicalOrigin}/work/`;
assert.ok(work.includes(`rel="canonical" href="${workUrl}"`));
assert.ok(work.includes(`property="og:url" content="${workUrl}"`));
assert.ok(work.includes('name="description" content="Browse three game showcases and 18 technical breakdowns'));
assert.ok(work.includes(`name="twitter:image" content="${status.canonicalOrigin}/social-preview.png?v=2"`));
assert.deepEqual([...work.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(match=>match[1]),['noindex,follow']);
const image=readFileSync(`${output}/social-preview.png`);
assert.equal(image.subarray(1,4).toString(),'PNG');
assert.equal(image.readUInt32BE(16),1200);assert.equal(image.readUInt32BE(20),630);
assert.ok(existsSync(`${output}/robots.txt`));
if(status.searchIndexing){
  const map=readFileSync(`${output}/sitemap.xml`,'utf8');
  assert.equal((map.match(/<loc>/g)||[]).length,projectRoutes.length+gameShowcaseRoutes.length+1);
  for(const game of gameShowcaseRoutes)assert.ok(map.includes(`${game.path}</loc>`));
  for(const project of projectRoutes)assert.ok(map.includes(`/projects/${project.slug}/</loc>`));
}else{
  assert.ok(!existsSync(`${output}/sitemap.xml`));
}
console.log(`Launch checks passed: ${projectRoutes.length} project documents, social image, metadata, root asset paths and robots. Public origin: ${status.publicOriginConfigured?'configured':'pending'}; search indexing: ${status.searchIndexing?'enabled':'disabled'}.`);
