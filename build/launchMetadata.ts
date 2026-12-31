import type {Plugin,ResolvedConfig} from 'vite';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {browserStudyPath,projectRoutes,gameShowcaseRoutes,propHuntGamePath,undeadOvertimeGamePath,nipunTarangGamePath,relatedPropHuntProjects} from '../src/data/projectRoutes';
import {formatClipTime,projectClipPath,projectVideoForId,supplementalProjectVideoForId,type ProjectVideo} from '../src/data/projectVideos';
import {portfolioEmailLink} from '../src/data/contact';
import {EXHIBITS_MAP} from '../src/data/exhibits';
import { plainContribution, plainFeaturedProjects, plainFeaturedProof, plainWorkPage, plainWorkTitle, plainWorkDescription } from './plainWork';
import {webpDimensions} from './webpDimensions';
import {portfolioShowcaseIntro} from '../src/data/featuredProjects';

const publicSiteOrigin='https://gd-portfolio-omega.vercel.app';
const homeTitle='Ashish Ranjan — Gameplay Programmer | Unity & Unreal';
const homeDescription=`Gameplay portfolio of Ashish Ranjan. ${portfolioShowcaseIntro}`;
const escape=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
type ShareImage = { path:string; width:number; height:number; type:string; alt:string };
const portfolioShareImage: ShareImage = {
  path:'/social-preview.png?v=2',width:1200,height:630,type:'image/png',
  alt:'Ashish Ranjan gameplay programming portfolio with an olive cube sculpture',
};
function metadata(title:string,description:string,path:string,origin:string,indexing:boolean,share=portfolioShareImage,structuredData=true){
  const publicOrigin=origin || publicSiteOrigin;
  const url=escape(`${publicOrigin}${path}`);
  const image=escape(`${publicOrigin}${share.path}`);
  return `<meta name="robots" content="${indexing?'index,follow':'noindex,follow'}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Ashish Ranjan · Interactive Portfolio" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:type" content="${share.type}" />
    <meta property="og:image:width" content="${share.width}" /><meta property="og:image:height" content="${share.height}" />
    <meta property="og:image:alt" content="${escape(share.alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(title)}" />
    <meta name="twitter:description" content="${escape(description)}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${escape(share.alt)}" />
    <meta property="og:url" content="${url}" /><link rel="canonical" href="${url}" />
    ${structuredData ? `<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,description,...(url?{url}:{}),about:{'@type':'Person',name:'Ashish Ranjan',jobTitle:'Gameplay Programmer',sameAs:['https://github.com/SheesshhOfficial','https://www.linkedin.com/in/sheesshh/']}}).replace(/</g,'\\u003c')}</script>` : ''}`;
}
const gameShowcases = [{
  path: propHuntGamePath, label: 'Prop Hunt',
  title: 'Prop Hunt | Game Showcase by Ashish Ranjan',
  description: 'Asymmetric hide-and-seek, real Unreal gameplay, and a breakdown of the game systems.',
  share: {
    path: '/games/prop-hunt/prop-hunt-trailer.webp', width: 960, height: 540, type: 'image/webp',
    alt: 'The Prop Hunt Gameplay Showcase title over two wooden crates in the Unreal level.',
  },
}, {
  path: undeadOvertimeGamePath, label: 'Undead Overtime',
  title: 'Undead Overtime | Game Showcase by Ashish Ranjan',
  description: 'A co-op Depot prototype: restore power, survive three waves, and extract together. Includes the pinned implementation and same-PC test evidence.',
  share: {
    path: '/games/undead-overtime/share.png', width: 1200, height: 630, type: 'image/png',
    alt: 'Undead Overtime portfolio schematic: restore power, defend three waves, then extract together.',
  },
}, {
  path: nipunTarangGamePath, label: 'NIPUN Tarang',
  title: 'NIPUN Tarang | Game Showcase by Ashish Ranjan',
  description: 'Two Marathi learning games made in Unity: Flying Math and Shabd Machine. Explore the game loops, contributions, and scope of public evidence.',
  share: {
    path: '/games/nipun-tarang/share.png', width: 1200, height: 630, type: 'image/png',
    alt: 'NIPUN Tarang portfolio schematic showing the Flying Math and Shabd Machine game loops, without client visuals.',
  },
}];
const selectedBreakdowns: ReadonlyMap<string, number> = new Map([
  ['EX-PH-TRANSFORM', 3], ['EX-UO-DEPOT', 3], ['EX-NT-LEARNING', 3],
  ['EX-PG-DUNGEON', 3], ['EX-PG-SESSIONS', 4], ['EX-VP-GESTURE', 3],
]);
const renderRecording = (clip: ProjectVideo) => {
  const mp4=escape(projectClipPath(clip,'mp4'));
  return `<figure class="case-recording" style="--recording-width:${Math.round(480 * clip.width / clip.height)}px">
    <figcaption><strong>${escape(clip.label)}</strong><p>${escape(clip.caption)}</p></figcaption>
    <video controls playsinline preload="none" tabindex="0" width="${clip.width}" height="${clip.height}" poster="${escape(projectClipPath(clip,'webp'))}" aria-label="${escape(clip.label)}">
      <source src="${mp4}" type="video/mp4">${clip.captions ? `
      <track kind="captions" label="English" srclang="en" src="${escape(projectClipPath(clip,'en.vtt'))}">` : ''}
    </video>
${clip.chapters?.length ? `<details class="recording-chapters"><summary>Jump to a view</summary><ol>${clip.chapters.map(chapter=>`<li><a href="${mp4}#t=${chapter.at}" data-case-time="${chapter.at}"><time datetime="PT${chapter.at}S">${formatClipTime(chapter.at)}</time> ${escape(chapter.label)}</a></li>`).join('')}</ol></details>` : ''}
    <a href="${mp4}">Open ${escape(clip.label)} (MP4)</a>
  </figure>`;
};
export function launchMetadata(rawOrigin:string,indexRequested:boolean):Plugin{
  let config:ResolvedConfig;
  const origin=rawOrigin.trim().replace(/\/$/,'');
  if(origin){const url=new URL(origin);if(url.protocol!=='https:'||url.pathname!=='/'||url.search||url.hash||url.username||url.password)throw new Error('SITE_URL must be a public HTTPS origin with no path, credentials, query or fragment.');}
  const indexing=!!origin&&indexRequested;
  return {
    name:'portfolio-launch-metadata',
    configResolved(value){config=value;},
    transformIndexHtml(html){
      return html.replace('<!-- SITE_DESCRIPTION -->',`<meta name="description" content="${escape(homeDescription)}" />`)
        .replace('<!-- HOME_SHOWCASES_INTRO -->',escape(portfolioShowcaseIntro))
        .replace('<!-- LAUNCH_METADATA -->',metadata(homeTitle,homeDescription,'/',origin,indexing));
    },
    writeBundle(){
      const output=resolve(config.root,config.build.outDir);
      // The default deployment runs the Vite build, not the separate verification script.
      const disguisePairPath=`${propHuntGamePath}prop-disguise-before-after.webp`;
      const disguisePair=readFileSync(output+disguisePairPath);
      const disguiseSize=webpDimensions(disguisePair,disguisePairPath);
      if(disguisePair.length>=40*1024||disguiseSize.width!==840||disguiseSize.height!==236) {
        throw new Error('Prop Hunt comparison must be an 840×236 WebP under 40 KiB.');
      }
      const home=readFileSync(resolve(output,'index.html'),'utf8');
      const plainMarker='<!-- PLAIN_PROJECT_CONTENT -->';
      const projectIndex=plainFeaturedProof()+plainFeaturedProjects('games');
      writeFileSync(resolve(output,'index.html'),home.replace(plainMarker,projectIndex));
      for(const project of projectRoutes){
        const exhibit=EXHIBITS_MAP[project.id];
        for (const slot of projectVideoForId(project.id)?.covers ?? []) {
          if (!exhibit.mediaPlaceholders.some(item => item.id === slot)) throw new Error(`Unknown recording slot "${slot}" for ${project.slug}`);
        }
        const description=`${project.title}: ${exhibit.subtitle}`;
        const related=relatedPropHuntProjects(project.id);
        const relatedList=related.length ? `<nav aria-label="More from Sheeshh Prop Hunt"><h2>More from Sheeshh Prop Hunt</h2><ul>${related.map(route=>`<li><a href="/projects/${route.slug}/">${escape(EXHIBITS_MAP[route.id].shortTitle ?? route.title)}</a></li>`).join('')}</ul></nav>` : '';
        const clip=projectVideoForId(project.id);
        // Keep supporting clips and narrow recordings out of landscape share cards.
        // Case previews use existing published in-engine frames, not new screenshot claims.
        const share=clip && clip.placement!=='supporting' && clip.width/clip.height>=1.5
          ? (() => {
            const path=projectClipPath(clip,'webp');
            return {path,...webpDimensions(readFileSync(output+path),path),type:'image/webp',alt:`Recording still: ${clip.label}`};
          })()
          : portfolioShareImage;
        const clips=[clip,supplementalProjectVideoForId(project.id)].filter((item):item is ProjectVideo=>!!item);
        const recordings=clips.map(renderRecording).join('');
        const enhancePlayer=clips.length>0;
        const breakdownSteps=selectedBreakdowns.get(project.id) ?? 0;
        const breakdown=breakdownSteps && exhibit.steps.length
          ? `<section class="implementation" aria-labelledby="case-implementation"><h2 id="case-implementation" tabindex="-1">Technical breakdown</h2>
            <ol>${exhibit.steps.slice(0,breakdownSteps).map(step=>`<li><h3>${escape(step.title.replace(/^Step \d+: /,''))}</h3><p>${escape(step.desc)}</p></li>`).join('')}</ol></section>`
          : '';
        const depotAcceptance=project.id==='EX-UO-DEPOT' ? exhibit.evidenceLinks?.find(link=>link.label==='Read native acceptance notes') : undefined;
        const studyPath=browserStudyPath(project.id);
        const quickLinks=[
          ...(project.id==='EX-NT-LEARNING' ? [`<a href="${nipunTarangGamePath}">Explore both NIPUN Tarang games</a>`] : []),
          ...(related.length ? [`<a href="${propHuntGamePath}">See the full Prop Hunt game</a>`] : []),
          ...(depotAcceptance ? [`<a href="${undeadOvertimeGamePath}">Explore the full Undead Overtime prototype</a>`,`<a href="${escape(depotAcceptance.href)}">Co-op test results</a>`] : []),
          ...(clip?.placement==='supporting' ? [] : recordings ? ['<a href="#case-recording">Watch the recording</a>'] : []),
          ...(studyPath ? [`<a href="${escape(studyPath)}">Try the interactive browser study</a>`] : []),
          ...(breakdown ? ['<a href="#case-implementation">Technical breakdown</a>'] : []),
          '<a href="#case-scope">Evidence and scope</a>',
          ...(project.id==='EX-PG-DUNGEON' ? ['<a href="/projects/multiplayer-lobbies/">Related: local multiplayer and rejoin</a>'] : []),
          ...(project.id==='EX-PG-SESSIONS' ? ['<a href="/projects/procedural-dungeons/">Related: procedural dungeon generation</a>'] : []),

          ...(clip?.placement==='supporting' ? ['<a href="#case-recording">Related recording</a>'] : []),
        ];
        const chapterTitle=related.length ? ' · Sheeshh Prop Hunt' : '';
        const title=`${project.title} — Ashish Ranjan`;
        const projectHeading=`<h1>${escape(project.title)}</h1><p class="subtitle">${escape(exhibit.subtitle)}</p>`;
        const page=`<!doctype html><html lang="en"><head><meta charset="utf-8">
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <meta name="theme-color" content="#f1f1e8">
          <link rel="icon" href="/favicon.svg"><title>${escape(title)}</title>
          <meta name="description" content="${escape(description)}">
          ${metadata(title,description,`/projects/${project.slug}/`,origin,indexing,share)}
          <style>
          :root{background:#f1f1e8;color:#283124;font:100%/1.6 system-ui,sans-serif}
          body{margin:0}main{max-width:51rem;margin:auto;padding:1rem clamp(1rem,5vw,3.5rem) 3rem;overflow-wrap:anywhere}
          a{color:#334b28;text-underline-offset:.18em}a:focus-visible{outline:2px solid #516840;outline-offset:4px}
          .shortcuts{display:flex;flex-wrap:wrap;gap:.25rem 1rem;border-bottom:1px solid #aeb9a2;margin-bottom:1.4rem}
          .shortcuts a,.watch a{min-height:44px;display:inline-flex;align-items:center}
          header p{margin:.35rem 0}h1{font-size:clamp(2.05rem,6.8vw,4rem);line-height:1.06;letter-spacing:-.025em;margin:.35rem 0;overflow-wrap:anywhere}
          .label{font-size:.82rem;font-weight:650;color:#4c5d43}.subtitle{font-size:1.08rem;color:#4c5d43}
          h2{font-size:1.25rem;margin:1.55rem 0 .4rem}p{margin:.25rem 0 .7rem}ul{padding-left:1.2rem}
          .watch{background:#fafaf4;border:1px solid #aeb9a2;padding:1rem;border-radius:.4rem;margin-top:1.4rem}
          .watch h2{margin:.2rem 0 .5rem}.case-recording{margin:1rem 0 0}.case-recording+.case-recording{border-top:1px solid #aeb9a2;padding-top:1rem}
          .case-recording video{display:block;width:min(100%,var(--recording-width));max-width:100%;height:auto;background:#161912;border-radius:.3rem}
          .case-recording figcaption{max-width:62ch}.case-recording figcaption p{margin:.35rem 0 .7rem}
          .case-jumps{display:flex;flex-wrap:wrap;gap:0 1rem;margin-top:.6rem}.case-jumps a{display:inline-flex;align-items:center;min-height:44px}
          .implementation ol{padding-inline-start:1.45rem}.implementation h3{font-size:1.02rem;margin:.7rem 0 .15rem}
          .skip:not(:focus){position:absolute;clip:rect(0,0,0,0)}.skip:focus{display:inline-block;margin:1rem}
           .recording-chapters summary,.recording-chapters a{min-height:44px;padding:.35rem 0}.recording-chapters summary{cursor:pointer;font-weight:650}.recording-chapters a{display:inline-flex;align-items:center;flex-wrap:wrap;gap:.32rem}.recording-chapters ol{margin:.2em 0}
.media-recovery p:not(:empty){margin:.55rem 0;font-size:.9rem}.media-recovery p:empty{margin:0}.media-recovery button{min-height:44px;padding:.35rem .75rem;background:#e6ecda;color:#34432c;border:1px solid #aab89a;border-radius:.25rem;font:inherit;cursor:pointer}.media-recovery button:focus-visible{outline:2px solid #516840;outline-offset:3px}
</style></head><body><a class="skip" href="#case-title">Skip to project</a><main>
          <nav class="shortcuts" aria-label="Portfolio links"><a href="/">Back to portfolio</a><a href="/work/">All projects</a><a href="/portfolio-media/ashish-ranjan-gamedev-resume.pdf">Résumé (PDF)</a><a href="${escape(portfolioEmailLink)}">Email Ashish</a></nav>
          <article aria-labelledby="case-title">
          <header><p class="label">${escape(exhibit.engine)} · ${escape(exhibit.badgeLabel)}${chapterTitle}</p>${projectHeading.replace('<h1>', '<h1 id="case-title" tabindex="-1">')}</header>
          <h2>Project overview</h2><p>${escape(exhibit.summary)}</p>
          <nav class="case-jumps" aria-label="On this page">${quickLinks.join('')}</nav>
          ${studyPath ? '<p>The browser study illustrates the system. It isn’t Unreal gameplay footage.</p>' : ''}
          ${plainContribution(exhibit,'h2')}
          ${recordings && clip?.placement!=='supporting' ? `<section class="watch" aria-labelledby="case-recording"><h2 id="case-recording" tabindex="-1">Recorded evidence</h2>${recordings}</section>` : ''}
          ${breakdown}
          <h2 id="case-scope" tabindex="-1">Evidence and scope</h2><p>${escape(exhibit.boundaryDescription)}</p>${exhibit.evidenceIntro?`<p>${escape(exhibit.evidenceIntro)}</p>`:''}${exhibit.evidenceLinks?.length?`<ul>${exhibit.evidenceLinks.map(link=>`<li><a href="${escape(link.href)}">${escape(link.label)}</a></li>`).join('')}</ul>`:''}
          ${recordings && clip?.placement==='supporting' ? `<section class="watch" aria-labelledby="case-recording"><h2 id="case-recording" tabindex="-1">Related recording</h2>${recordings}</section>` : ''}
          ${relatedList}</article></main>${enhancePlayer ? '<script type="module" src="/portfolio-media/case-player.js"></script>' : ''}</body></html>`;
        const directory=resolve(output,'projects',project.slug);mkdirSync(directory,{recursive:true});writeFileSync(resolve(directory,'index.html'),page);
      }
      for (const game of gameShowcases) {
        const pagePath=resolve(output,game.path.slice(1),'index.html');
        const page=readFileSync(pagePath,'utf8');
        const managedHead=/<!-- GAME_LAUNCH_METADATA_START -->[\s\S]*?<!-- GAME_LAUNCH_METADATA_END -->/g;
        if ([...page.matchAll(managedHead)].length!==1) throw new Error(`Expected one managed launch metadata block: ${game.path}`);
        const footerMarker='<!-- OTHER_GAME_SHOWCASES -->';
        if (page.split(footerMarker).length !== 2) throw new Error(`Expected one other-games footer: ${game.path}`);
        const otherGameLinks = gameShowcaseRoutes.flatMap(route => {
          const other = gameShowcases.find(item=>item.path===route.path);
          return other && other.path!==game.path ? [`<a href="${escape(other.path)}">${escape(other.label)}</a>`] : [];
        }).join('');
        const footer=`<nav class="other-games" aria-label="Other game showcases"><strong>More from the Arcade</strong>${otherGameLinks}</nav>`;
        writeFileSync(pagePath,page.replace(managedHead,()=>metadata(game.title,game.description,game.path,origin,indexing,game.share)).replace(footerMarker,footer));

      }
      const workDir=resolve(output,'work');mkdirSync(workDir,{recursive:true});
      // The archive provides a separate share card but stays non-indexed so
      // search results prefer the individual case and game showcase pages.
      const workMetadata=metadata(plainWorkTitle,plainWorkDescription,'/work/',origin,false,portfolioShareImage,false);
      writeFileSync(resolve(workDir,'index.html'),plainWorkPage(workMetadata));
      writeFileSync(resolve(output,'robots.txt'),`User-agent: *\nAllow: /\n${indexing?`Sitemap: ${origin}/sitemap.xml\n`:''}`);
      if(indexing)writeFileSync(resolve(output,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/',...gameShowcases.map(game=>game.path),...projectRoutes.map(project=>`/projects/${project.slug}/`)].map(path=>`<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`);
      writeFileSync(resolve(output,'launch-status.json'),JSON.stringify({publicOriginConfigured:!!origin,canonicalOrigin:origin || publicSiteOrigin,searchIndexing:indexing,projectPages:projectRoutes.length,physicalPhoneTest:'pending'},null,2));
    },
  };
}
