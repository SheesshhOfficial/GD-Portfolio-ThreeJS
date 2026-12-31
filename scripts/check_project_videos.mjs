import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { projectRoutes } from '../src/data/projectRoutes.ts';
import { projectClipPath, projectVideos, supplementalProjectVideos } from '../src/data/projectVideos.ts';

const dist = process.argv[2] || 'dist';
const dir = 'portfolio-media/project-clips';
const work = readFileSync(join(dist, 'work/index.html'), 'utf8');
const homepage = readFileSync(join(dist, 'index.html'), 'utf8');
const paths = new Set();
const ids = new Set(projectRoutes.map(route => route.id));
const videoBudget = 3 * 1024 * 1024;
const posterBudget = 120 * 1024;
const legacyMediaPairs = {
  'round-lifecycle': {
    revision: 'opening-reset',
    mp4: 'b10096e53e8608c19d88a76c664725d7592bcd1ad564f664d157d5dd31c403bf',
    webp: 'fbcf5536e78e1fc19570fa60e7b8a44ef5f15fe8960e851300fab967e0b0efe4',
  },
  'multiplayer-lobbies': {
    revision: 'local-sessions',
    mp4: 'c846963ca8cf83693c67e036c4b8261397402ad96e7abb24f16ea85ec9b27d95',
    webp: '9b1072897cd11f9bcb55b057dff3238f57ede87785acceb4dd32a68eb16c7cfb',
  },
};

// Only expect actual paired, size-bounded assets in this public directory.
const homepageShell = homepage.replace(/<noscript>[\s\S]*?<\/noscript>/gi, '');
assert(!homepageShell.includes('/project-clips/'), 'No project media should load in the homepage shell.');
for (const id of Object.keys(projectVideos)) assert(ids.has(id), `Clip attached to unknown case: ${id}`);
assert.deepEqual(Object.keys(supplementalProjectVideos), ['EX-PH-TRANSFORM'], 'Unexpected supplemental media placement.');
const supplemental = supplementalProjectVideos['EX-PH-TRANSFORM'];
assert(projectVideos['EX-PH-TRANSFORM'] && supplemental?.slug === 'prop-disguise-textured-swaps'
  && supplemental?.nativeFrame && !supplemental?.assetRevision && !supplemental?.covers?.length,
  'Supplemental disguise clip must preserve the lead clip and pending evidence.');
for (const { id, slug } of projectRoutes) {
  const clips = [projectVideos[id], supplementalProjectVideos[id]].filter(Boolean);
  const html = readFileSync(join(dist, 'projects', slug, 'index.html'), 'utf8');
  const enhanced = clips.length>1 || clips.some(clip=>clip.chapters?.length);
  assert.equal(html.includes('src="/portfolio-media/case-player.js"'), enhanced,
    `Only cases with chapters or multiple players need the optional enhancement: ${slug}`);
  const fallback = html.match(/<article aria-labelledby="case-title">([\s\S]*?)<\/article>/)?.[1] ?? '';
  const textCase = work.match(new RegExp(`<article id="${slug}"[^>]*>([\\s\\S]*?)</article>`))?.[1] ?? '';
  assert(fallback && textCase, `Missing static case documents for ${slug}`);
  if (clips.length === 0) {
    assert(!fallback.includes('/project-clips/') && !textCase.includes('/project-clips/'), `Unexpected clip for ${slug}`);
    continue;
  }
  assert.equal(clips[0].slug, slug, `Name the lead clip and poster after their route: ${slug}`);
  for (const clip of clips) {
    assert(clip.label.trim() && clip.caption.trim(), `Missing recording label or scope: ${slug}`);
    assert(clip.shortCaption.trim() && clip.shortCaption.length <= 140, `Missing or too long Gallery recording description: ${slug}`);
    for (const dimension of [clip.width, clip.height]) {
      assert(Number.isInteger(dimension) && dimension > 0 && dimension <= 1280, `Expected bounded media dimensions for ${slug}`);
    }
    const video = projectClipPath(clip, 'mp4');
    let previousChapter = -1;
    for (const chapter of clip.chapters ?? []) {
      assert(fallback.includes(`data-case-time="${chapter.at}"`), `Missing in-page chapter time: ${slug}`);
      assert(Number.isInteger(chapter.at) && chapter.at > previousChapter && chapter.label.trim(),
        `Expected distinct, ordered video chapters with names: ${slug}`);
      assert(fallback.includes(`href="${video}#t=${chapter.at}"`), `Missing no-JS chapter link: ${slug}`);
      previousChapter = chapter.at;
    }
    for (const staticCase of [fallback, textCase]) {
      assert(staticCase.includes(`href="${video}"`), `Missing direct clip link for ${slug}`);
    }
    assert(!/<(?:video|source)\b/i.test(textCase), `The text index must be link-only: ${slug}`);
    assert(fallback.includes(`<source src="${video}" type="video/mp4">`), `Expected inline native player for ${slug}`);
    if (clip.captions) {
      const trackPath = projectClipPath(clip, 'en.vtt');
      const reference = `<track kind="captions" label="English" srclang="en" src="${trackPath}">`;
      const track = readFileSync('public' + trackPath);
      assert(track.length <= 4096, `Captions exceed the text track budget: ${trackPath}`);
      paths.add(trackPath.split('/').at(-1));
      assert(track.toString().startsWith('WEBVTT\n\n'), `Invalid captions header: ${trackPath}`);
      assert.deepEqual(track, readFileSync(dist + trackPath), `Published captions differ: ${trackPath}`);
      assert(fallback.includes(reference), `Missing no-JS captions: ${slug}`);
      if (slug === 'spatial-audio') {
        assert(readFileSync(join(dist, 'games/prop-hunt/index.html'), 'utf8').includes(reference),
          'Prop Hunt must offer the captions for its audible taunt clip.');
      }
    }
    for (const [player] of fallback.matchAll(/<video\b[^>]*>/gi)) {
      assert(player.includes('preload="none"') && !player.includes('autoplay'), `Playback must be opt-in: ${slug}`);
    }
    if (clip.assetRevision) {
      assert.equal(clip.assetRevision, Object.hasOwn(legacyMediaPairs, slug) ? legacyMediaPairs[slug].revision : undefined,
        `Only exact known revisions may preserve a legacy pair: ${slug}`);
    }
    const versions = clip.assetRevision ? [clip, { ...clip, assetRevision: undefined }] : [clip];
    for (const version of versions) for (const [extension, budget] of [['mp4', videoBudget], ['webp', posterBudget]]) {
      const path = projectClipPath(version, extension).slice(1);
      const asset = readFileSync(join('public', path));
      assert(asset.length > 12 && asset.length <= budget, `Clip asset exceeds budget or is empty: ${path}`);
      assert.deepEqual(asset, readFileSync(join(dist, path)), `Published media differs from tracked asset: ${path}`);
      if (clip.assetRevision && !version.assetRevision) {
        assert.equal(createHash('sha256').update(asset).digest('hex'), legacyMediaPairs[slug][extension],
          `Legacy media changed: ${path}`);
      }
      if (extension === 'mp4') {
        assert.equal(asset.toString('ascii', 4, 8), 'ftyp', `Expected an actual MP4: ${path}`);
        const atoms = [];
        for (let offset = 0; offset < asset.length;) {
          assert(offset + 8 <= asset.length, `Truncated MP4 atom header: ${path}`);
          const size = asset.readUInt32BE(offset);
          assert(size >= 8 && offset + size <= asset.length, `Invalid MP4 atom length: ${path}`);
          atoms.push(asset.toString('ascii', offset + 4, offset + 8));
          offset += size;
        }
        assert(atoms.includes('moov') && atoms.indexOf('moov') < atoms.indexOf('mdat'),
          `Enable fast start for streaming (-movflags +faststart): ${path}`);
      } else {
        assert.equal(asset.toString('ascii', 0, 4), 'RIFF', `Invalid WebP container: ${path}`);
        assert.equal(asset.toString('ascii', 8, 12), 'WEBP', `Expected an actual WebP still: ${path}`);
      }
      paths.add(path.slice(dir.length + 1));
    }
  }
}
for (const base of ['public', dist]) {
  const folder = join(base, dir);
  const files = existsSync(folder) ? readdirSync(folder) : [];
  assert.deepEqual(files.sort(), [...paths].sort(), `Unexpected public files in ${folder}`);
}
console.log(`Project video checks passed: ${Object.keys(projectVideos).length + Object.keys(supplementalProjectVideos).length} active on-demand clips and ${[...paths].filter(path => path.endsWith('.mp4')).length} total media pairs including preserved earlier URLs; ${[...paths].filter(path => path.endsWith('.vtt')).length} caption tracks.`);
