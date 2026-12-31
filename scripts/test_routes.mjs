import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gameShowcaseRoutes,gameShowcasePath,projectRoutes,projectForId,projectForPath,projectPath,relatedPropHuntProjects} from '../src/data/projectRoutes.ts';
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
const related = relatedPropHuntProjects('sheeshh-prop-hunt');
assert.equal(related.length,5);
assert.equal(related.some(project=>project.slug==='prop-disguise'),false);
assert.equal(related.some(project=>project.slug==='round-lifecycle'),true);
assert.deepEqual(relatedPropHuntProjects('EX-VP-GESTURE'),[]);
const {rewrites}=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
const catchall=rewrites.findIndex(rule=>rule.source==='/(.*)');
assert(catchall>=0,'The app fallback must be explicit.');
assert.equal(new Set(gameShowcaseRoutes.map(game=>game.path)).size,gameShowcaseRoutes.length);
for(const game of gameShowcaseRoutes){
  assert.ok(projectForId(game.id),'Every showcased game needs a related skill breakdown.');
  assert.equal(gameShowcasePath(game.id),game.path);
  assert.ok(game.path.startsWith('/games/') && game.path.endsWith('/'));
  const file=game.path+'index.html';
  assert(existsSync(new URL('../public'+file,import.meta.url)),`Missing standalone showcase: ${game.path}`);
  const rewrite=rewrites.findIndex(rule=>rule.source===game.path.slice(0,-1) && rule.destination===file);
  assert(rewrite>=0 && rewrite<catchall,`The SPA fallback must not intercept ${game.path}`);
}
assert.equal(gameShowcasePath('EX-VP-GESTURE'),undefined);
console.log(`Route checks passed: ${projectRoutes.length} round trips, aliases, exact matching, home and ${gameShowcaseRoutes.length} separate game routes.`);
