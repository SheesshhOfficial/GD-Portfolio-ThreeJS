import { PortfolioIcon } from './PortfolioIcon';
import {lazy,Suspense,useLayoutEffect,useRef,useState,type MouseEvent} from 'react';
import {usePortfolio,projectHistoryDepth,projectTrigger} from '../../context/PortfolioContext';
import {ALL_EXHIBITS,EXHIBITS_MAP} from '../../data/exhibits';
import {browserStudyForUrl,browserStudyKind,projectForId,projectPath,gameShowcasePath,propHuntGamePath,relatedPropHuntProjects} from '../../data/projectRoutes';
import {OverviewStoryboardSvg,TransformStoryboardSvg} from '../diagrams/MediaStoryboardDiagrams';
import {ProjectArtwork} from './ProjectArtwork';
import {ProjectVideo} from './ProjectVideo';
import {projectVideoForId,supplementalProjectVideoForId} from '../../data/projectVideos';
import { revealKeyboardFocus } from './focusVisibility';
import { ErrorBoundary } from '../common/ErrorBoundary';
import styles from './ExhibitCard.module.css';
const InteractiveStudy=lazy(()=>import('../studies/InteractiveStudy'));

export function ExhibitCard(){
 const {state,dispatch}=usePortfolio();
 const card=useRef<HTMLDivElement>(null),close=useRef<HTMLButtonElement>(null),origin=useRef<HTMLElement|null>(null);
 const demoButton=useRef<HTMLButtonElement>(null), toolbar=useRef<HTMLDivElement>(null);
 const [demoOpen,setDemoOpen]=useState(false),[shareStatus,setShareStatus]=useState('');
 const pauseCaseMedia=(except?:HTMLVideoElement)=>{
  card.current?.querySelectorAll('video').forEach(video=>{if(video!==except&&!video.paused)video.pause();});
 };
 useLayoutEffect(()=>{if(state.isBreakdownOpen)pauseCaseMedia();},[state.isBreakdownOpen]);
 const exhibit=state.activeExhibitId?EXHIBITS_MAP[state.activeExhibitId]:null;
 const handleClose=()=>{const returnsThroughHistory=projectHistoryDepth()>0;dispatch({type:'SET_ACTIVE_EXHIBIT',payload:null});if(returnsThroughHistory)return;requestAnimationFrame(()=>{const target=projectTrigger()||origin.current;(target?.isConnected&&target!==document.body?target:document.getElementById('direct-portfolio-btn'))?.focus();});};
 useLayoutEffect(()=>{
  if(!exhibit)return;
  const directStudy = browserStudyForUrl(new URL(window.location.href));
  const requested = Boolean(directStudy && directStudy.id === projectForId(exhibit.id)?.id);
  setDemoOpen(requested);setShareStatus('');
  if(!card.current?.contains(document.activeElement))origin.current=document.activeElement as HTMLElement;
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  card.current?.scrollTo(0,0);
  if (requested && demoButton.current) {
    demoButton.current.scrollIntoView({block:'start',behavior:'instant'});
    demoButton.current.focus({preventScroll:true});
  } else close.current?.focus({preventScroll:true});
  return()=>{document.body.style.overflow=previous;};
 },[exhibit]);
 useLayoutEffect(()=>{
  if(!exhibit)return;
  const key=(e:KeyboardEvent)=>{
   if(state.isBreakdownOpen)return;
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();handleClose();}
   if(e.key==='Tab'&&card.current){
    const items=Array.from(card.current.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),summary,video[controls],[tabindex]:not([tabindex="-1"])')).filter(el=>el.getClientRects().length>0);
    const first=items[0],last=items[items.length-1];
    if(e.shiftKey&&(document.activeElement===first||!card.current.contains(document.activeElement))){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&(document.activeElement===last||!card.current.contains(document.activeElement))){e.preventDefault();first?.focus();}
   }
  };
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[exhibit,state.isBreakdownOpen,dispatch]);
 if(!exhibit)return null;
 const related=relatedPropHuntProjects(exhibit.id);
 const projectId=projectForId(exhibit.id)?.id;
 const relatedProcedural=projectId==='EX-PG-DUNGEON'?'EX-PG-SESSIONS':projectId==='EX-PG-SESSIONS'?'EX-PG-DUNGEON':null;
 const openRelated=(event:MouseEvent<HTMLAnchorElement>,id:string)=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  dispatch({type:'SET_ACTIVE_EXHIBIT',payload:id});
 };
 const gamePath=(projectId && gameShowcasePath(projectId)) || (related.length ? propHuntGamePath : undefined);
 const clip=projectVideoForId(projectId);
 const supplement=supplementalProjectVideoForId(projectId);
 const supportingClip=clip?.placement==='supporting';
 const missingMedia=exhibit.mediaPlaceholders.filter(slot=>!clip?.covers?.includes(slot.id));
 const required=exhibit.evidenceStatus==='EVIDENCE_REQUIRED';
 const kind=browserStudyKind(exhibit.id);
 const url=new URL(projectPath(exhibit.id),window.location.origin).href;
 const copy=async()=>{try{await navigator.clipboard.writeText(url);setShareStatus('Technical breakdown link copied.');}catch{setShareStatus('Copy the project address below.');}};
 const index=ALL_EXHIBITS.findIndex(item=>item.id===exhibit.id),next=ALL_EXHIBITS[(index+1)%ALL_EXHIBITS.length];
 return <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="study-title" inert={state.isBreakdownOpen} aria-hidden={state.isBreakdownOpen || undefined}>
  <div ref={card} className={styles.page} onFocus={event=>revealKeyboardFocus(event, toolbar.current)} onPlayCapture={event=>{
   if(event.target instanceof HTMLVideoElement)pauseCaseMedia(event.target);
  }}>
   <div ref={toolbar} className={styles.toolbar}><button onClick={handleClose}>← Back to portfolio</button><span>THE WORK / {exhibit.shortId}</span><button ref={close} onClick={handleClose} aria-label="Close Exhibit Card">✕</button></div>
   <div className={styles.hero}>
    {clip&&!supportingClip
      ? <ProjectVideo key={clip.slug} clip={clip}/>
      : <figure><ProjectArtwork id={exhibit.id}/><figcaption>Concept illustration, not captured gameplay</figcaption></figure>}
    <div className={styles.intro}><p className={styles.eyebrow}>{exhibit.category}</p><h1 id="study-title">{exhibit.title}</h1><p className={styles.subtitle}>{exhibit.subtitle}</p><div className={styles.badges}><span>{exhibit.engine}</span><span>{exhibit.badgeLabel}</span></div><div className={styles.introActions}>{gamePath && <a className={styles.studyGameLink} href={gamePath}>Open the game showcase <PortfolioIcon /></a>}<button className={styles.share} onClick={copy}>Copy technical breakdown link <PortfolioIcon /></button></div><p className={styles.shareStatus} role="status">{shareStatus}</p>{shareStatus==='Copy the project address below.'&&<input aria-label="Project address" readOnly value={url} onFocus={e=>e.target.select()}/>}</div>
   </div>
   <div className={styles.content}>
    <article className={styles.main}>
     <section><p className={styles.eyebrow}>01 / THE STUDY</p><h2>{required?'What this study will show':'A closer look at the system.'}</h2><p className={styles.summary}>{exhibit.summary}</p><div className={styles.tools}>{exhibit.tools.map(tool=><span key={tool}>{tool}</span>)}</div></section>
     {kind&&<section><button ref={demoButton} className={styles.demo} aria-expanded={demoOpen} aria-controls="browser-study" onClick={()=>setDemoOpen(!demoOpen)}>{demoOpen?'Close interactive study':'Try the interactive study'} <span>{demoOpen?'−':<PortfolioIcon />}</span></button><div id="browser-study" hidden={!demoOpen}>
       {demoOpen&&<ErrorBoundary key={exhibit.id} fallback={<p className={styles.loading} role="status">This browser simulation couldn’t open. The recording and technical breakdown on this page are still available.</p>}>
        <Suspense fallback={<p className={styles.loading} role="status">Opening browser study…</p>}><InteractiveStudy kind={kind}/></Suspense>
       </ErrorBoundary>}
      </div></section>}
     <section><p className={styles.eyebrow}>02 / HOW IT IS STRUCTURED</p><h2>{required?'Submission standards':'Technical notes, at your pace.'}</h2><p>Expand a section for the implementation detail and its limits.</p><div className={styles.steps}>{exhibit.steps.map((step,i)=><details key={exhibit.id+'-'+i} open={i===0?true:undefined}><summary><span>{String(i+1).padStart(2,'0')}</span>{step.title}</summary><div><p>{step.desc}</p>{step.codeSnippet&&<pre><code>{step.codeSnippet}</code></pre>}</div></details>)}</div>{(!exhibit.evidenceLinks || exhibit.mediaPlaceholders.length > 0) && <button className={styles.secondary} id={['sheeshh-prop-hunt','EX-PH-TRANSFORM'].includes(exhibit.id)?'inspect-transform-btn':'inspect-architecture-btn'} onClick={()=>dispatch({type:'SET_BREAKDOWN_OPEN',payload:true})}>{required?'Open full submission checklist':'Open architecture diagrams & evidence'} →</button>}</section>
     {exhibit.evidenceLinks && <section><p className={styles.eyebrow}>03 / PROJECT EVIDENCE</p><h2>Explore the evidence.</h2>{exhibit.evidenceIntro && <p>{exhibit.evidenceIntro}</p>}<ul className={styles.evidenceLinks}>{exhibit.evidenceLinks.map(link => <li key={link.href}><a href={link.href}>{link.label} <PortfolioIcon /></a></li>)}</ul></section>}
     {clip&&supportingClip && <section><p className={styles.eyebrow}>SUPPORTING PREVIEW</p><h2>Separate solo prototype: Survival Yard</h2><ProjectVideo key={clip.slug} clip={clip}/></section>}
     {supplement && <section aria-labelledby="additional-gameplay"><p className={styles.eyebrow}>SUPPLEMENTAL FOOTAGE</p><h2 id="additional-gameplay">More disguise examples</h2><ProjectVideo key={supplement.slug} clip={supplement}/></section>}
     {missingMedia.length>0 && <section><p className={styles.eyebrow}>{exhibit.evidenceLinks?'04':'03'} / RECORDING SCOPE</p><h2>{clip ? 'What the recording doesn’t show' : 'No public recording is included'}</h2><p>{clip ? 'These are the next checks that would extend the evidence.' : 'The artwork is conceptual. The checks below describe what a real recording would need to show.'}</p><div className={styles.media}>{missingMedia.map(media=><article key={media.id}><span className={styles.pending}>{required?'Source asset needed':'Not shown in public footage'}</span><h3>{media.label}</h3><p>{media.description}</p>{['PH-OVERVIEW','PH-TRANSFORM'].includes(media.id)&&<details><summary>View capture storyboard</summary>{media.id==='PH-OVERVIEW'?<OverviewStoryboardSvg/>:<TransformStoryboardSvg/>}</details>}</article>)}</div></section>}
    </article>
    <aside className={styles.notes} aria-label="Study evidence and credits"><section><p className={styles.eyebrow}>WHAT IS ESTABLISHED</p><h3>{exhibit.badgeLabel}</h3><p>{exhibit.boundaryDescription}</p>{exhibit.boundaryFormula&&<code>{exhibit.boundaryFormula}</code>}</section><section><p className={styles.eyebrow}>CONTRIBUTION & CREDITS</p><p>{exhibit.authorshipStatus}</p><details><summary>Source and provenance</summary><p>{exhibit.provenanceNote}</p></details></section>{related.length>0 && <section><h3>More from Sheeshh Prop Hunt</h3><ul className={styles.evidenceLinks}>{related.map(project => <li key={project.id}><a href={projectPath(project.id)} onClick={event=>openRelated(event,project.id)}>{EXHIBITS_MAP[project.id].shortTitle} <PortfolioIcon /></a></li>)}</ul></section>}{relatedProcedural && <section><h3>From the same Unreal project</h3><ul className={styles.evidenceLinks}><li><a href={projectPath(relatedProcedural)} onClick={event=>openRelated(event,relatedProcedural)}>{EXHIBITS_MAP[relatedProcedural].shortTitle} <PortfolioIcon /></a></li></ul></section>}</aside>
   </div>
   <footer className={styles.footer}><button onClick={handleClose}>← All portfolio work</button><button onClick={()=>dispatch({type:'SET_ACTIVE_EXHIBIT',payload:next.id})}>Next study: {next.shortTitle} →</button></footer>
  </div>
 </div>;
}
export default ExhibitCard;
