import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { projectRoutes, projectPath } from '../src/data/projectRoutes.ts';
import { featuredProjects } from '../src/data/featuredProjects.ts';

const dist = process.argv[2] || 'dist';
const resume = 'portfolio-media/ashish-ranjan-gamedev-resume.pdf';
const read = (path) => readFileSync(join(dist, path), 'utf8');
const noScript = (page) => page.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1] ?? '';
const home = noScript(read('index.html'));
assert(home.includes('Selected projects'));
assert(home.includes(`href="/${resume}"`));
assert.equal(new Set(featuredProjects.map(({ id }) => projectPath(id))).size, featuredProjects.length);
for (const { id, title } of featuredProjects) {
  assert.notEqual(projectPath(id), '/', `Missing featured route for ${title}`);
  assert(home.includes(`href="${projectPath(id)}"`), `Missing no-JS link for ${title}`);
}

for (const { slug } of projectRoutes) {
  const page = noScript(read(posix.join('projects', slug, 'index.html')));
  assert(page.includes('Project overview'), `Missing summary for ${slug}`);
  assert(page.includes('Evidence and scope'), `Missing evidence boundary for ${slug}`);
  assert(page.includes('href="/"'), `Missing return link for ${slug}`);
  assert(page.includes(`href="/${resume}"`), `Missing résumé link for ${slug}`);
}
const pdf = readFileSync(join(dist, resume));
assert.equal(pdf.subarray(0, 5).toString('ascii'), '%PDF-');
assert.deepEqual(pdf, readFileSync(join('public', resume)), 'The build must copy the public résumé byte-for-byte.');

function assertNoDossier(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    assert(!/dossier.*\.pdf$/i.test(entry.name), 'The complete dossier is not a public asset.');
    if (entry.isDirectory()) assertNoDossier(join(dir, entry.name));
  }
}
assertNoDossier('public');
assertNoDossier(dist);
const work=read('work/index.html');
assert.equal((work.match(/<article id=/g) || []).length, projectRoutes.length);
assert(!/<script\b/i.test(work), 'The text index must work without any scripts.');
assert(work.includes(`href="/${resume}"`));
for (const { slug } of projectRoutes) assert(work.includes(`id="${slug}"`), `Missing text case for ${slug}`);
console.log(`Public fallback checks passed: featured links, ${projectRoutes.length} case pages, exact public résumé and no dossier PDF.`);
