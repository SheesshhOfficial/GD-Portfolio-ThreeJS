import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { projectRoutes, projectPath, gameShowcasePath, propHuntGamePath, gameShowcaseRoutes, relatedPropHuntProjects } from '../src/data/projectRoutes.ts';
import { featuredProjects, portfolioShowcaseIntro } from '../src/data/featuredProjects.ts';
import { projectClipPath, projectVideoForId, supplementalProjectVideoForId } from '../src/data/projectVideos.ts';

const dist = process.argv[2] || 'dist';
const resume = 'portfolio-media/ashish-ranjan-gamedev-resume.pdf';
const read = (path) => readFileSync(join(dist, path), 'utf8');
const noScript = (page) => page.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1] ?? '';
const home = noScript(read('index.html'));
const startup=read('index.html').split('<noscript>')[0];
assert(startup.includes('role="progressbar" aria-label="Loading portfolio"'), 'The pre-hydration indicator needs an accessible name.');
assert(startup.includes('href="#main-content"') && startup.includes('<main id="main-content" tabindex="-1">'));
assert(home.includes('href="#plain-profile"') && home.includes('<main id="plain-profile" tabindex="-1">'));
const selected = home.match(/<section aria-labelledby="plain-work">([\s\S]*?)<\/section>/)?.[1] ?? '';
assert(selected.includes('Game showcases'));
assert(home.includes(portfolioShowcaseIntro));
assert(startup.includes(portfolioShowcaseIntro));
assert.deepEqual(
  [...selected.matchAll(/href="([^"]+)"/g)].map(([, path]) => path),
  featuredProjects.map(({ id }) => gameShowcasePath(id)),
  'The text homepage must send each featured title to the same game showcase as Gallery.',
);
for (const href of ['/work/', '/work/#recorded-demos']) {
  assert(home.includes(`href="${href}"`), `Missing no-JS shortcut to "${href}".`);
  assert(read('index.html').split('<noscript>')[0].includes(`href="${href}"`),
    `Missing startup shortcut to "${href}".`);
}
assert(home.includes(`href="/${resume}"`));
assert.equal(new Set(featuredProjects.map(({ id }) => projectPath(id))).size, featuredProjects.length);
for (const { id, title } of featuredProjects) {
  assert.notEqual(projectPath(id), '/', `Missing featured route for ${title}`);
  assert(home.includes(`href="${gameShowcasePath(id)}"`), `Missing no-JS game link for ${title}`);
}

for (const { id, slug } of projectRoutes) {
  const page = read(posix.join('projects', slug, 'index.html'));
  const optionalPlayer = '<script type="module" src="/portfolio-media/case-player.js"></script>';
  const staticPage = page.replace(optionalPlayer, '');
  assert(!/<script(?! type="application\/ld\+json")\b/i.test(staticPage),
    `Case page must not depend on scripts other than the optional player: ${slug}`);
  assert(page.includes('Project overview'), `Missing summary for ${slug}`);
  assert(page.includes('Evidence and scope'), `Missing evidence boundary for ${slug}`);
  assert(page.includes('<h2>Contribution and credits</h2>'), `Missing contribution and credits for ${slug}`);
  assert(page.includes('href="/"'), `Missing return link for ${slug}`);
  assert(page.includes(`href="/${resume}"`), `Missing résumé link for ${slug}`);
  const recordings = [projectVideoForId(id), supplementalProjectVideoForId(id)].filter(Boolean);
  assert.equal([...page.matchAll(/<video controls playsinline preload="none"/g)].length, recordings.length, `Recording playback must be opt-in: ${slug}`);
  assert(!/<video[^>]*autoplay/i.test(page), `Unexpected autoplay: ${slug}`);
  for (const clip of recordings) {
    const mp4 = projectClipPath(clip, 'mp4');
    assert(page.includes(`<source src="${mp4}" type="video/mp4">`));
    assert(page.includes(`<a href="${mp4}">`), `Missing direct media fallback: ${slug}`);
  }
  const selected = ['EX-PH-TRANSFORM','EX-UO-DEPOT','EX-NT-LEARNING','EX-PG-DUNGEON','EX-PG-SESSIONS','EX-VP-GESTURE'].includes(id);
  assert.equal(page.includes('id="case-implementation"'), selected, `Unexpected technical breakdown: ${slug}`);
  assert(page.includes('href="#case-scope"') && page.includes('id="case-scope"'));
  if (id === 'EX-VP-GESTURE') {
    assert(page.includes('holds out a complete recording session') || page.includes('hold out a complete recording session'));
    assert(page.includes('game_state.py#L1-L125') && page.includes('README.md#L83-L85'));
    assert(page.includes('not live-camera performance or recognition accuracy on new players'));
  }
  if (id === 'EX-PG-DUNGEON') {
    assert(page.includes('Try candidates against spatial constraints'));
    assert(page.includes('resolved close-wall fallback bypasses collision checking'));
    assert(page.includes('href="/projects/multiplayer-lobbies/"'));
    for (const time of [1, 3, 5, 8, 11]) {
      assert(page.includes(`href="/portfolio-media/project-clips/procedural-dungeons.mp4#t=${time}"`),
        `Missing native recording seek link: ${time}s`);
    }
  }
  if (id === 'EX-PG-SESSIONS') {
    assert(page.includes('Leave and reset') && page.includes('Direct-IP joining is a separate exposed path'));
    assert(page.includes('Lobby UI, Steam discovery, online matchmaking'));
    assert(page.includes('href="/projects/procedural-dungeons/"'));
  }

  if (id === 'EX-UO-DEPOT') {
    assert(page.includes('>Related recording</h2>') && !page.includes('>Recorded evidence</h2>'));
    assert(page.indexOf('id="case-scope"') < page.indexOf('id="case-recording"'));
  }
  const related = relatedPropHuntProjects(id);
  const relatedNav = page.match(/<nav aria-label="More from Sheeshh Prop Hunt">([\s\S]*?)<\/nav>/)?.[1];
  assert.equal(Boolean(relatedNav), Boolean(related.length), `Wrong related navigation for ${slug}`);
  if (relatedNav) {
    assert.equal([...relatedNav.matchAll(/<a /g)].length, related.length);
    for (const other of related) assert(relatedNav.includes(`href="${projectPath(other.id)}"`));
  }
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
const notFound = read('404.html');
assert(!/<script\b/i.test(notFound), 'Recovery from a broken URL must work without scripts.');
assert(notFound.includes('<meta name="robots" content="noindex,follow">'));
assert(notFound.includes('<h1>Page not found.</h1>'));
for (const path of ['/work/', '/?view=gallery', ...gameShowcaseRoutes.map(game => game.path)]) {
  assert(notFound.includes(`href="${path}"`), `Missing recovery link: ${path}`);
}
const work=read('work/index.html');
const workFeatures=work.match(/<section aria-labelledby="plain-work">([\s\S]*?)<\/section>/)?.[1] ?? '';
assert.deepEqual([...workFeatures.matchAll(/href="([^"]+)"/g)].map(([,path])=>path), featuredProjects.map(({id})=>projectPath(id)));
assert.equal((work.match(/<article id=/g) || []).length, projectRoutes.length);
assert(!/<script\b/i.test(work), 'The text index must work without any scripts.');
for (const page of [home, work]) {
  const proof = page.match(/<figure class="plain-proof">([\s\S]*?)<\/figure>/)?.[1] ?? '';
  assert(proof.includes('src="/portfolio-media/project-clips/prop-disguise.webp"'));
  assert(proof.includes('href="/portfolio-media/project-clips/prop-disguise.mp4"'));
  assert(proof.includes(`href="${propHuntGamePath}">Explore the full Prop Hunt game</a>`));
  const heading=page===home ? 'Game showcases' : 'Featured technical breakdowns';
  assert(page.indexOf('Watch the disguise demo') < page.indexOf(heading));
  assert(!/<video\b/i.test(page));
}
assert(work.includes(`href="/${resume}"`));
const gameNav=work.match(/<nav aria-labelledby="game-showcases">([\s\S]*?)<\/nav>/)?.[1] ?? '';
for(const game of gameShowcaseRoutes) assert(gameNav.includes(`href="${game.path}"`));
assert.equal([...gameNav.matchAll(/href=/g)].length,gameShowcaseRoutes.length);

const textCases = new Map([...work.matchAll(/<article id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)].map(([, slug, article]) => [slug, article]));
for (const { slug } of projectRoutes) {
  assert(textCases.get(slug)?.includes('<h4>Contribution and credits</h4>'), `Missing credits in text case for ${slug}`);
  assert(textCases.get(slug)?.includes(`href="/projects/${slug}/" aria-label="Open case study: `), `Missing descriptive case link for ${slug}`);
}

const expectedDemos = projectRoutes.filter(({ id }) => projectVideoForId(id)).map(({ slug }) => slug);
const demos = work.match(/<section class="work-demos"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
const links = [...demos.matchAll(/href="#([^"]+)"/g)].map(([, slug]) => slug);
assert.deepEqual(links, expectedDemos, 'The text index must link exactly the recorded cases, with no placeholder video links.');
assert.equal(Boolean(expectedDemos.length), work.includes('href="#recorded-demos"'));
for (const slug of links) assert(textCases.get(slug)?.includes('(MP4)'), `Recorded demo anchor lacks a working video link: ${slug}`);
for (const section of ['group-1', 'group-2', 'group-3']) {
  assert(work.includes(`href="#${section}"`) && work.includes(`id="${section}"`), `Missing text index jump target: ${section}`);
}

const disguiseCase = read('projects/prop-disguise/index.html');
assert(disguiseCase.includes('The request has no mesh or target argument.'));
assert(disguiseCase.includes('The server checks that the player has uses left before tracing for a target.'));
assert(disguiseCase.includes('allow-listed mesh or the actor tag Prop'));
assert(disguiseCase.includes('After dispatch, the server decrements PropChangesLeft'));
const boundaryExamples = {
  'prop-disguise': ['the same cone-to-crate swap', 'server find and validate the target', 'Mesh-specific offsets are present in the Blueprint', 'Credits for the environment, prop meshes and audio are not documented here'],
  'round-lifecycle': ['Client_ShowKillMessage', 'AddKillMessage', 'does not verify a winner screen, kill feed'],
  'undead-overtime': ['Ashish’s documented gameplay work covers host-owned mission progression', 'revision a063050', 'does not establish separate-PC LAN', 'temporary prototype assets'],
  'nipun-tarang': ['Flying Math', 'Shabd Machine', 'Ashish Ranjan contributed Unity gameplay programming', 'Client source, artwork, recordings, and builds are not included'],
  'procedural-dungeons': ['42 room transforms in one layout and 43 in another', 'does not certify overlap-free layouts'],
  'level-experiments': ['original level', 'score briefly changed from 0 to 1', 'coin removal and score persistence were not verified'],
};
for (const [slug, claims] of Object.entries(boundaryExamples)) {
  const directPage = read(posix.join('projects', slug, 'index.html'));
  for (const claim of claims) {
    assert(directPage.includes(claim), `Missing scope or credit boundary in no-JS ${slug}: ${claim}`);
    assert(textCases.get(slug).includes(claim), `Missing scope or credit boundary in text index ${slug}: ${claim}`);
  }
}

console.log(`Public fallback checks passed: featured links, ${projectRoutes.length} case pages, exact public résumé and no dossier PDF.`);
