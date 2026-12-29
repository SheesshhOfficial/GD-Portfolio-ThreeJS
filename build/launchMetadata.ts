import type {Plugin,ResolvedConfig} from 'vite';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {projectRoutes,relatedPropHuntProjects} from '../src/data/projectRoutes';
import {projectClipPath,projectVideoForId} from '../src/data/projectVideos';
import {portfolioEmailLink} from '../src/data/contact';
import {EXHIBITS_MAP} from '../src/data/exhibits';
import { plainContribution, plainFeaturedProjects, plainFeaturedProof, plainProjectVideo, plainWorkPage } from './plainWork';

const publicSiteOrigin='https://gd-portfolio-omega.vercel.app';
const homeTitle='Ashish Ranjan — Gameplay Programmer | Unity & Unreal';
const homeDescription='Selected gameplay programming work by Ashish Ranjan: Unity learning games, Unreal multiplayer mechanics, and tested prototypes.';
const escape=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
function metadata(title:string,description:string,path:string,origin:string,indexing:boolean){
  const url=origin?`${origin}${path}`:'';
  const image=`${origin || publicSiteOrigin}/social-preview.png?v=2`;
  return `<meta name="robots" content="${indexing?'index,follow':'noindex,follow'}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Ashish Ranjan · Interactive Portfolio" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Ashish Ranjan — gameplay programming portfolio, illustrated with an olive cube sculpture" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(title)}" />
    <meta name="twitter:description" content="${escape(description)}" />
    <meta name="twitter:image" content="${image}" />
    ${url?`<meta property="og:url" content="${url}" /><link rel="canonical" href="${url}" />`:''}
    <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,description,...(url?{url}:{}),about:{'@type':'Person',name:'Ashish Ranjan',jobTitle:'Gameplay Programmer',sameAs:['https://github.com/SheesshhOfficial','https://www.linkedin.com/in/sheesshh/']}}).replace(/</g,'\\u003c')}</script>`;
}
export function launchMetadata(rawOrigin:string,indexRequested:boolean):Plugin{
  let config:ResolvedConfig;
  const origin=rawOrigin.trim().replace(/\/$/,'');
  if(origin){const url=new URL(origin);if(url.protocol!=='https:'||url.pathname!=='/'||url.search||url.hash||url.username||url.password)throw new Error('SITE_URL must be a public HTTPS origin with no path, credentials, query or fragment.');}
  const indexing=!!origin&&indexRequested;
  return {
    name:'portfolio-launch-metadata',
    configResolved(value){config=value;},
    transformIndexHtml(html){return html.replace('<!-- LAUNCH_METADATA -->',metadata(homeTitle,homeDescription,'/',origin,indexing));},
    writeBundle(){
      const output=resolve(config.root,config.build.outDir);
      const home=readFileSync(resolve(output,'index.html'),'utf8');
      const plainMarker='<!-- PLAIN_PROJECT_CONTENT -->';
      const projectIndex=plainFeaturedProof()+plainFeaturedProjects();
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
        const poster=clip ? `<img class="case-poster" src="${escape(projectClipPath(clip, 'webp'))}" width="${clip.width}" height="${clip.height}" alt="${escape(clip.label)} still">` : '';
        const chapterTitle=related.length ? ' · Sheeshh Prop Hunt' : '';
        const title=`${project.title} — Ashish Ranjan`;
        const projectHeading=`<h1>${escape(project.title)}</h1><p class="subtitle">${escape(exhibit.subtitle)}</p>`;
        const page=`<!doctype html><html lang="en"><head><meta charset="utf-8">
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <meta name="theme-color" content="#f1f1e8">
          <link rel="icon" href="/favicon.svg"><title>${escape(title)}</title>
          <meta name="description" content="${escape(description)}">
          ${metadata(title,description,`/projects/${project.slug}/`,origin,indexing)}
          <style>
          :root{background:#f1f1e8;color:#283124;font:100%/1.6 system-ui,sans-serif}
          body{margin:0}main{max-width:51rem;margin:auto;padding:1rem clamp(1rem,5vw,3.5rem) 3rem}
          a{color:#334b28;text-underline-offset:.18em}a:focus-visible{outline:2px solid #516840;outline-offset:4px}
          .shortcuts{display:flex;flex-wrap:wrap;gap:.25rem 1rem;border-bottom:1px solid #aeb9a2;margin-bottom:1.4rem}
          .shortcuts a,.watch a{min-height:44px;display:inline-flex;align-items:center}
          header p{margin:.35rem 0}h1{font-size:clamp(2.05rem,6.8vw,4rem);line-height:1.06;letter-spacing:-.025em;margin:.35rem 0;overflow-wrap:anywhere}
          .label{font-size:.82rem;font-weight:650;color:#4c5d43}.subtitle{font-size:1.08rem;color:#4c5d43}
          h2{font-size:1.25rem;margin:1.55rem 0 .4rem}p{margin:.25rem 0 .7rem}ul{padding-left:1.2rem}
          .watch{background:#fafaf4;border:1px solid #aeb9a2;padding:1rem;border-radius:.4rem;margin-top:1.4rem}
          .watch h2{margin:.2rem 0 .5rem}.case-poster{display:block;width:min(100%,48rem);height:auto;border-radius:.3rem}
          .skip:not(:focus){position:absolute;clip:rect(0,0,0,0)}.skip:focus{display:inline-block;margin:1rem}
          </style></head><body><a class="skip" href="#case-title">Skip to project</a><main>
          <nav class="shortcuts" aria-label="Portfolio links"><a href="/">Back to portfolio</a><a href="/work/">All projects</a><a href="/portfolio-media/ashish-ranjan-gamedev-resume.pdf">Résumé (PDF)</a><a href="${escape(portfolioEmailLink)}">Email Ashish</a></nav>
          <article aria-labelledby="case-title">
          <header><p class="label">${escape(exhibit.engine)} · ${escape(exhibit.badgeLabel)}${chapterTitle}</p>${projectHeading.replace('<h1>', '<h1 id="case-title" tabindex="-1">')}</header>
          <h2>Project overview</h2><p>${escape(exhibit.summary)}</p>
          ${plainContribution(exhibit,'h2')}
          ${clip?`<section class="watch" aria-labelledby="case-recording"><h2 id="case-recording">Recorded evidence</h2>${poster}${plainProjectVideo(project.id)}</section>`:''}
          <h2>Evidence and scope</h2><p>${escape(exhibit.boundaryDescription)}</p>${exhibit.evidenceIntro?`<p>${escape(exhibit.evidenceIntro)}</p>`:''}${exhibit.evidenceLinks?.length?`<ul>${exhibit.evidenceLinks.map(link=>`<li><a href="${escape(link.href)}">${escape(link.label)}</a></li>`).join('')}</ul>`:''}
          ${relatedList}</article></main></body></html>`;
        const directory=resolve(output,'projects',project.slug);mkdirSync(directory,{recursive:true});writeFileSync(resolve(directory,'index.html'),page);
      }
      const workDir=resolve(output,'work');mkdirSync(workDir,{recursive:true});writeFileSync(resolve(workDir,'index.html'),plainWorkPage());
      writeFileSync(resolve(output,'robots.txt'),`User-agent: *\nAllow: /\n${indexing?`Sitemap: ${origin}/sitemap.xml\n`:''}`);
      if(indexing)writeFileSync(resolve(output,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/',...projectRoutes.map(project=>`/projects/${project.slug}/`)].map(path=>`<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`);
      writeFileSync(resolve(output,'launch-status.json'),JSON.stringify({publicOriginConfigured:!!origin,searchIndexing:indexing,projectPages:projectRoutes.length,physicalPhoneTest:'pending'},null,2));
    },
  };
}
