import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { projectRoutes } from '../src/data/projectRoutes.ts';
import { projectClipPath, projectVideos } from '../src/data/projectVideos.ts';

const dist = process.argv[2] || 'dist';
const dir = 'portfolio-media/project-clips';
const work = readFileSync(join(dist, 'work/index.html'), 'utf8');
const homepage = readFileSync(join(dist, 'index.html'), 'utf8');
const paths = new Set();
const ids = new Set(projectRoutes.map(route => route.id));
const videoBudget = 3 * 1024 * 1024;
const posterBudget = 120 * 1024;

// Only expect actual paired, size-bounded assets in this public directory.
assert(!homepage.includes('/project-clips/'), 'No media URLs should be in the homepage shell.');
for (const id of Object.keys(projectVideos)) assert(ids.has(id), `Clip attached to unknown case: ${id}`);
for (const { id, slug } of projectRoutes) {
  const clip = projectVideos[id];
  const html = readFileSync(join(dist, 'projects', slug, 'index.html'), 'utf8');
  const fallback = html.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1] ?? '';
  const textCase = work.match(new RegExp(`<article id="${slug}"[^>]*>([\\s\\S]*?)</article>`))?.[1] ?? '';
  assert(fallback && textCase, `Missing static case documents for ${slug}`);
  if (!clip) {
    assert(!fallback.includes('/project-clips/') && !textCase.includes('/project-clips/'), `Unexpected clip for ${slug}`);
    continue;
  }
  assert.equal(clip.slug, slug, `Name the clip and poster after their route: ${slug}`);
  assert(clip.label.trim() && clip.caption.trim(), `Missing recording label or scope: ${slug}`);
  assert(clip.shortCaption.trim() && clip.shortCaption.length <= 140, `Missing or too long Gallery recording description: ${slug}`);
  for (const dimension of [clip.width, clip.height]) {
    assert(Number.isInteger(dimension) && dimension > 0 && dimension <= 1280, `Expected bounded media dimensions for ${slug}`);
  }
  const video = projectClipPath(clip, 'mp4');
  for (const staticCase of [fallback, textCase]) {
    assert(staticCase.includes(`href="${video}"`), `Missing direct clip link for ${slug}`);
    assert(!/<(?:video|source)\b/i.test(staticCase), `No-script visitors should download media only when they follow a link: ${slug}`);
  }
  for (const [extension, budget] of [['mp4', videoBudget], ['webp', posterBudget]]) {
    const path = projectClipPath(clip, extension).slice(1);
    const asset = readFileSync(join('public', path));
    assert(asset.length > 12 && asset.length <= budget, `Clip asset exceeds budget or is empty: ${path}`);
    assert.deepEqual(asset, readFileSync(join(dist, path)), `Published media differs from tracked asset: ${path}`);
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
for (const base of ['public', dist]) {
  const folder = join(base, dir);
  const files = existsSync(folder) ? readdirSync(folder) : [];
  assert.deepEqual(files.sort(), [...paths].sort(), `Unexpected public files in ${folder}`);
}
console.log(`Project video checks passed: ${paths.size / 2} on-demand clips with static links and paired, size-bounded assets.`);
