import { projectForId, projectRoutes, propHuntGamePath, gameShowcasePath } from '../src/data/projectRoutes';
import { featuredProjects } from '../src/data/featuredProjects';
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

export function plainFeaturedProjects(kind: 'games' | 'technical'): string {
  const heading = kind === 'games' ? 'Game showcases' : 'Featured technical breakdowns';
  const links = featuredProjects.map(feature => {
    const route = projectForId(feature.id);
    const path = kind === 'games' ? gameShowcasePath(feature.id) : route && `/projects/${route.slug}/`;
    if (!path) throw new Error(`Missing public ${kind} route for featured project "${feature.id}"`);
    return `<li><a href="${escape(path)}">${escape(feature.title)}</a><br><small>${escape(feature.description)}</small></li>`;
  }).join('');
  return `<section aria-labelledby="plain-work"><h2 id="plain-work" tabindex="-1">${heading}</h2><ul class="plain-featured">${links}</ul></section>`;
}

export function plainFeaturedProof(): string {
  const clip = projectVideoForId('EX-PH-TRANSFORM');
  if (!clip) throw new Error('Missing public Prop Hunt demonstration.');
  return `<figure class="plain-proof">
    <img src="${escape(projectClipPath(clip, 'webp'))}" width="${clip.width}" height="${clip.height}" alt="Wooden crate disguise in the Unreal Engine test scene">
    <figcaption><p><strong>Prop Hunt · Replicated disguises</strong><br>Watch a cone become a crate. In the same-PC test, both players saw the same disguise.</p>
    <p><a href="${propHuntGamePath}">Explore the full Prop Hunt game</a><br><a href="${escape(projectClipPath(clip, 'mp4'))}">Watch the disguise demo (MP4)</a></p></figcaption>
  </figure>`;
}

function plainGameShowcases(): string {
  const links=featuredProjects.flatMap(project=>{
    const path=gameShowcasePath(project.id);
    return path ? [`<a href="${escape(path)}">${escape(project.title)}</a>`] : [];
  });
  return links.length ? `<section aria-labelledby="game-showcases"><h2 id="game-showcases" tabindex="-1">Game showcases</h2><nav aria-labelledby="game-showcases">${links.join('')}</nav></section>` : '';
}

export const plainWorkTitle = 'Gameplay programming work — Ashish Ranjan';
export const plainWorkDescription = 'Browse three game showcases and 18 technical breakdowns, with in-engine recordings, tested results, and source links where available.';

export function plainWorkPage(shareMetadata: string): string {
  const groups = [[1, 'Gameplay & systems'], [2, 'Technical art'], [3, '3D pipeline']] as const;
  const demoLinks = projectRoutes.flatMap(route => {
    const clip = projectVideoForId(route.id);
    return clip ? [`<li><a href="#${route.slug}">${escape(clip.label)}</a></li>`] : [];
  });
  const jumpLinks = [
    '<a href="#plain-work">Featured technical breakdowns</a>',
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
      ${evidence ? `<ul>${evidence}</ul>` : ''}${plainContribution(exhibit, 'h4')}</details><p><a href="/projects/${route.slug}/" aria-label="Open case study: ${escape(route.title)}">Open case study</a></p></article>`;
    }).join('')}</section>`;
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(plainWorkTitle)}</title>
  <meta name="description" content="${escape(plainWorkDescription)}">
  ${shareMetadata}
  <link rel="icon" href="/favicon.svg">
  <style>
  :root{color:#283124;background:#f1f1e8;font:100%/1.6 system-ui,sans-serif}
  body{margin:0}main{margin:auto;max-width:64rem;padding:2rem clamp(1rem,5vw,4rem);overflow-wrap:anywhere}
  header{max-width:47rem;margin-bottom:2rem}h1{font-size:clamp(2.1rem,7vw,4rem);line-height:1.06;margin:.5rem 0}
  h2{border-top:1px solid #9ba891;padding-top:1rem;margin:2rem 0 1rem}
  h3,p{margin:.25rem 0 .7rem}article{background:#fafaf4;padding:1rem 1.15rem;margin:.7rem 0;border:1px solid #aeb9a2;border-radius:.3rem}
  .label{color:#4c5d43;font-size:.85rem}a{color:#334b28;text-underline-offset:.18em}a:hover{text-decoration-thickness:2px}
  a:focus-visible,summary:focus-visible{outline:2px solid #516840;outline-offset:3px}
  nav{display:flex;flex-wrap:wrap;gap:.35rem 1rem}nav a,summary{min-height:44px;display:inline-flex;align-items:center}
  summary{display:list-item;cursor:pointer;font-weight:650;padding-top:.4rem;min-height:32px}
  .work-sections{padding:.45rem 0;border-block:1px solid #aeb9a2}
  .plain-proof{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1rem;align-items:center;max-width:49rem;margin:0;padding:1rem;background:#fafaf4;border:1px solid #aeb9a2;border-radius:.3rem}
  .plain-proof img{display:block;width:100%;height:auto;border-radius:.2rem}
  .plain-proof a,.plain-featured a{display:inline-flex;align-items:center;min-height:44px}
  .plain-featured{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.45rem .8rem;padding:0;list-style:none}
  .plain-featured li{padding:.2rem .8rem .8rem;border:1px solid #aeb9a2;border-radius:.3rem;background:#fafaf4}
  @media(max-width:38rem){.plain-proof{grid-template-columns:1fr}}
  .work-demos ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:0 .8rem;margin:0;padding-left:1.2rem}
  .work-demos a{display:inline-flex;align-items:center;min-height:44px}
  article:target{border-color:#577047;box-shadow:inset 3px 0 #577047}
  </style></head><body><main><header><p class="label">ASHISH RANJAN · PORTFOLIO</p>
  <h1>Gameplay programming</h1><p>${escape(plainWorkDescription)}</p>
  <nav aria-label="Portfolio shortcuts">
  <a href="/portfolio-media/ashish-ranjan-gamedev-resume.pdf">Download game-dev résumé (PDF)</a>
  <a href="${escape(portfolioEmailLink)}">Email Ashish</a>
  <a href="/">Interactive portfolio</a></nav></header>
  ${plainFeaturedProof()}${plainGameShowcases()}${plainFeaturedProjects('technical')}
  <h2>Technical breakdowns</h2><nav class="work-sections" aria-label="Project sections">${jumpLinks.join('')}</nav>${demoIndex}${catalogue}</main></body></html>`;
}
