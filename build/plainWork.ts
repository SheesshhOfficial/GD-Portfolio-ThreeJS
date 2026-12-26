import { projectRoutes } from '../src/data/projectRoutes';
import { EXHIBITS_MAP } from '../src/data/exhibits';
import { projectClipPath, projectVideoForId, supplementalProjectVideoForId } from '../src/data/projectVideos';
import { portfolioEmailLink } from '../src/data/contact';
import type { ExhibitData } from '../src/types/portfolio';

const escape = (value: string) => value.replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));

export function plainContribution(
  exhibit: Pick<ExhibitData, 'authorshipStatus' | 'provenanceNote'>,
  heading: 'h2' | 'h4',
): string {
  return `<${heading}>Contribution and credits</${heading}><p>${escape(exhibit.authorshipStatus)}</p><p>${escape(exhibit.provenanceNote)}</p>`;
}

export function plainProjectVideo(id: string): string {
  return [projectVideoForId(id), supplementalProjectVideoForId(id)].map(clip => clip
    ? `<p><a href="${escape(projectClipPath(clip, 'mp4'))}">Watch ${escape(clip.label)}${clip.stereoAudio ? ' with stereo audio' : ''} (MP4)</a></p><p>${escape(clip.caption)}</p>`
    : '').join('');
}

export function plainWorkPage(): string {
  const groups = [[1, 'Gameplay & systems'], [2, 'Technical art'], [3, '3D pipeline']] as const;
  const demoLinks = projectRoutes.flatMap(route => {
    const clip = projectVideoForId(route.id);
    return clip ? [`<li><a href="#${route.slug}">${escape(clip.label)}</a></li>`] : [];
  });
  const jumpLinks = [
    ...(demoLinks.length ? [`<a href="#recorded-demos">Recorded demos (${demoLinks.length})</a>`] : []),
    ...groups.map(([id, title]) => `<a href="#group-${id}">${escape(title)}</a>`),
  ];
  const demoIndex = demoLinks.length ? `<section class="work-demos" aria-labelledby="recorded-demos">
    <h2 id="recorded-demos" tabindex="-1">Recorded demos</h2>
    <p>Jump to the project summary and its video link.</p>
    <ul>${demoLinks.join('')}</ul>
  </section>` : '';
  const catalogue = groups.map(([id, title]) => {
    const cases = projectRoutes.filter(route => EXHIBITS_MAP[route.id].pillarId === id);
    return `<section aria-labelledby="group-${id}"><h2 id="group-${id}" tabindex="-1">${escape(title)}</h2>${cases.map(route => {
      const exhibit = EXHIBITS_MAP[route.id];
      const evidence = exhibit.evidenceLinks?.map(link => `<li><a href="${escape(link.href)}">${escape(link.label)}</a></li>`).join('');
      return `<article id="${route.slug}" tabindex="-1"><p class="label">${escape(exhibit.engine)} · ${escape(exhibit.badgeLabel)}</p>
      <h3>${escape(route.title)}</h3><p>${escape(exhibit.summary)}</p>${plainProjectVideo(route.id)}
      <details><summary>Evidence and scope</summary><p>${escape(exhibit.boundaryDescription)}</p>
      ${exhibit.evidenceIntro ? `<p>${escape(exhibit.evidenceIntro)}</p>` : ''}
      ${evidence ? `<ul>${evidence}</ul>` : ''}${plainContribution(exhibit, 'h4')}</details><p><a href="/projects/${route.slug}/" aria-label="Open interactive case: ${escape(route.title)}">Open interactive case</a></p></article>`;
    }).join('')}</section>`;
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,follow">
  <title>Project index — Ashish Ranjan</title>
  <link rel="icon" href="/favicon.svg">
  <style>
  :root{color:#283124;background:#f1f1e8;font:100%/1.6 system-ui,sans-serif}
  body{margin:0}main{margin:auto;max-width:64rem;padding:2rem clamp(1rem,5vw,4rem)}
  header{max-width:47rem;margin-bottom:2rem}h1{font-size:clamp(2.1rem,7vw,4rem);line-height:1.06;margin:.5rem 0}
  h2{border-top:1px solid #9ba891;padding-top:1rem;margin:2rem 0 1rem}
  h3,p{margin:.25rem 0 .7rem}article{background:#fafaf4;padding:1rem 1.15rem;margin:.7rem 0;border:1px solid #aeb9a2;border-radius:.3rem}
  .label{color:#4c5d43;font-size:.85rem}a{color:#334b28;text-underline-offset:.18em}a:hover{text-decoration-thickness:2px}
  a:focus-visible,summary:focus-visible{outline:2px solid #516840;outline-offset:3px}
  nav{display:flex;flex-wrap:wrap;gap:.35rem 1rem}nav a,summary{min-height:44px;display:inline-flex;align-items:center}
  summary{display:list-item;cursor:pointer;font-weight:650;padding-top:.4rem;min-height:32px}
  .work-sections{padding:.45rem 0;border-block:1px solid #aeb9a2}
  .work-demos ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:0 .8rem;margin:0;padding-left:1.2rem}
  .work-demos a{display:inline-flex;align-items:center;min-height:44px}
  article:target{border-color:#577047;box-shadow:inset 3px 0 #577047}
  </style></head><body><main><header><p class="label">ASHISH RANJAN · GAME DEVELOPER</p>
  <h1>Project index</h1><p>Read the projects and their evidence without JavaScript or 3D rendering.</p>
  <nav aria-label="Portfolio shortcuts"><a href="/">Interactive portfolio</a>
  <a href="/portfolio-media/ashish-ranjan-gamedev-resume.pdf">Download game-dev résumé (PDF)</a>
  <a href="${escape(portfolioEmailLink)}">Email Ashish</a></nav></header>
  <nav class="work-sections" aria-label="Project sections">${jumpLinks.join('')}</nav>${demoIndex}${catalogue}</main></body></html>`;
}
