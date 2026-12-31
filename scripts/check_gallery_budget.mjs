import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = process.argv[2] || 'dist';
const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'));
const entry = 'index.html';
const gallery = 'src/components/ui/Static2DView.tsx';
const studio = 'src/components/3d/CanvasContainer.tsx';
const budgetKiB = 110;
const names = new Set();
const payloads = new Set();
const visited = new Set();

function includeStaticImports(key) {
  if (visited.has(key)) return;
  visited.add(key);
  const chunk = manifest[key];
  assert(chunk, `Missing manifest entry: ${key}`);
  names.add(chunk.name);
  payloads.add(chunk.file);
  for (const css of chunk.css ?? []) payloads.add(css);
  for (const dependency of chunk.imports ?? []) includeStaticImports(dependency);
}

assert(manifest[entry]?.isEntry, 'Missing portfolio entry point.');
for (const route of [gallery, studio]) {
  assert(manifest[entry].dynamicImports?.includes(route), `Expected a lazy entry for ${route}.`);
}
includeStaticImports(entry);
includeStaticImports(gallery);
for (const name of ['CanvasContainer', 'three-vendor', 'r3f-vendor', 'exhibits']) {
  assert(!names.has(name), `${name} must not load with the initial Gallery.`);
}
const html = readFileSync(join(dist, entry), 'utf8');
assert(!/\b(?:src|href)=["'][^"']*\/(?:CanvasContainer|three-vendor|r3f-vendor)-/.test(html),
  'The initial HTML must not preload any Studio bundle.');

const bytes = [...payloads].reduce((total, file) => total + gzipSync(readFileSync(join(dist, file))).byteLength, 0);
const size = (bytes / 1024).toFixed(1);
assert(bytes <= budgetKiB * 1024, `Initial Gallery JS and CSS: ${size} KiB gzip exceeds ${budgetKiB} KiB.`);
console.log(`Initial Gallery JS and CSS: ${size} KiB gzip across ${payloads.size} files (budget ${budgetKiB} KiB); Studio and the full evidence catalog stay lazy.`);
