import assert from 'node:assert/strict';
import {projectRoutes,projectForId,projectForPath,projectPath,relatedPropHuntProjects} from '../src/data/projectRoutes.ts';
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
console.log(`Route checks passed: ${projectRoutes.length} round trips, aliases, exact matching and home.`);
