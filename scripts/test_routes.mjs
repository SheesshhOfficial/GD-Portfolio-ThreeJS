import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {browserStudyForUrl,browserStudyKind,browserStudyPath,cabinetSlug,cabinetStep,gameShowcaseRoutes,gameShowcasePath,projectRoutes,projectForId,projectForPath,projectPath,relatedPropHuntProjects} from '../src/data/projectRoutes.ts';
assert.equal(new Set(projectRoutes.map(project=>project.slug)).size,projectRoutes.length);
for(const project of projectRoutes){
  assert.equal(projectForPath(projectPath(project.id))?.id,project.id);
  assert.equal(projectForPath(`/projects/${project.slug}`)?.id,project.id);
}
assert.equal(projectForId('sheeshh-prop-hunt')?.id,'EX-PH-TRANSFORM');
assert.equal(projectForId('EX-PH-ROUND')?.id,'EX-PH-LIFECYCLE');
assert.equal(projectForPath('/projects/not-a-project/'),undefined);
assert.equal(projectForPath('/projects/prop-disguise/extra'),undefined);
assert.equal(projectPath(null),'/');
const browserStudies = [
  ['EX-PH-TRANSFORM', 'prop-disguise', 'transform'],
  ['EX-PH-COMBAT', 'hunter-combat', 'combat'],
];
for (const [id, slug, kind] of browserStudies) {
  const path = browserStudyPath(id);
  assert.equal(path, `/?view=gallery&study=${slug}`);
  assert.equal(browserStudyKind(id), kind);
  assert.equal(browserStudyForUrl(new URL(path, 'https://example.test'))?.id, id);
}
for (const path of ['/?study=physics-ragdoll','/?study=prop-disguise/','/work/?study=prop-disguise','/?study=unknown']) {
  assert.equal(browserStudyForUrl(new URL(path, 'https://example.test')), undefined);
}
assert.equal(browserStudyPath('EX-PH-AUDIO'), null);
const related = relatedPropHuntProjects('sheeshh-prop-hunt');
assert.equal(related.length,5);
assert.equal(related.some(project=>project.slug==='prop-disguise'),false);
assert.equal(related.some(project=>project.slug==='round-lifecycle'),true);
assert.deepEqual(relatedPropHuntProjects('EX-VP-GESTURE'),[]);
const {rewrites}=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
// The home app opens cases through history; direct case URLs are prebuilt.
assert(!rewrites.some(rule=>rule.source==='/(.*)'), 'Unknown URLs must reach the static 404, not the home page.');
assert(rewrites.some(rule=>rule.source==='/projects/:slug' && rule.destination==='/projects/:slug/index.html'));
assert(rewrites.some(rule=>rule.source==='/work' && rule.destination==='/work/index.html'));
assert.equal(new Set(gameShowcaseRoutes.map(game=>game.path)).size,gameShowcaseRoutes.length);
for (const [step, game] of gameShowcaseRoutes.entries()) {
  const slug = game.path.split('/')[2];
  assert.equal(cabinetSlug(step), slug);
  assert.equal(cabinetStep(slug), step);
}
assert.equal(cabinetStep('unknown-cabinet'), null);
assert.equal(cabinetSlug(null), null);

for(const game of gameShowcaseRoutes){
  assert.ok(projectForId(game.id),'Every showcased game needs a related skill breakdown.');
  assert.equal(gameShowcasePath(game.id),game.path);
  assert.ok(game.path.startsWith('/games/') && game.path.endsWith('/'));
  const file=game.path+'index.html';
  assert(existsSync(new URL('../public'+file,import.meta.url)),`Missing standalone showcase: ${game.path}`);
  const rewrite=rewrites.findIndex(rule=>rule.source===game.path.slice(0,-1) && rule.destination===file);
  assert(rewrite>=0,`Missing direct rewrite for ${game.path}`);
}
assert.equal(gameShowcasePath('EX-VP-GESTURE'),undefined);
console.log(`Route checks passed: ${projectRoutes.length} round trips, aliases, exact matching, home and ${gameShowcaseRoutes.length} separate game routes.`);
