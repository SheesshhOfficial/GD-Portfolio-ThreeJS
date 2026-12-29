import { PortfolioIcon } from './PortfolioIcon';
import {useEffect,useRef} from 'react';
import {usePortfolio} from '../../context/PortfolioContext';
import './StudioTour.css';
const chapters = [
  { label:'Multiplayer', location:'THE TRANSFORMATION BENCH', title:'One disguise, two players.', text:'Start with a cone becoming a crate. Both local Unreal players saw the same disguise, and the allowance dropped from ten to nine.', id:'EX-PH-TRANSFORM', action:'Open Prop Hunt', pillar:1 },
  { label:'Client work', location:'THE GAMEPLAY CONSOLE', title:'Two games, one learning project.', text:'See how Flying Math and Shabd Machine turn arithmetic and Marathi word-building into playable interactions. The public case uses a schematic, not client gameplay.', id:'EX-NT-LEARNING', action:'Open NIPUN Tarang', pillar:1 },
  { label:'3D craft', location:'THE TECHNICAL ART WALL', title:'From silhouette to wireframe.', text:'Finish with the original Telephone Booth model: a Blender turntable that shows both the shaped asset and its export topology.', id:'EX-3D-ASSET-01', action:'Open Telephone Booth', pillar:3 },
];
export default function StudioTour({ blocked = false }: { blocked?: boolean }){
  const {state,dispatch}=usePortfolio();
  const panel=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const original=document.activeElement as HTMLElement|null;
    panel.current?.querySelector<HTMLButtonElement>('button')?.focus();
    return()=>{requestAnimationFrame(()=>{if(document.activeElement===document.body&&original?.isConnected)original.focus();});};
  },[]);
  useEffect(()=>{
    if(blocked)return;
    const close=(e:KeyboardEvent)=>{
      if(e.key!=='Escape'||e.defaultPrevented)return;
      e.preventDefault();
      e.stopImmediatePropagation();
      dispatch({type:'SET_TOUR_STEP',payload:null});
    };
    window.addEventListener('keydown',close);
    return()=>window.removeEventListener('keydown',close);
  },[blocked,dispatch]);
  if(state.tourStep===null)return null;
  const step=state.tourStep,chapter=chapters[step];
  const gallery=()=>{dispatch({type:'SET_GALLERY_FILTER',payload:chapter.pillar});dispatch({type:'SET_VIEW_MODE',payload:'2d'});};
  return <section className="studio-tour" ref={panel} role="region" aria-label="Guided studio tour" inert={blocked}>
    <header><span>THE STUDIO TOUR / {step+1} OF 3</span><button aria-label="Exit studio tour" onClick={()=>dispatch({type:'SET_TOUR_STEP',payload:null})}>×</button></header>
    <nav aria-label="Tour chapters">{chapters.map((item,index)=><button key={item.label} aria-current={index===step?'step':undefined} onClick={()=>dispatch({type:'SET_TOUR_STEP',payload:index})}>{item.label}</button>)}</nav>
    <div className="tour-story" aria-live="polite"><p className="tour-location">STUDIO LOCATION / {chapter.location}</p><h2>{chapter.title}</h2><p>{chapter.text}</p></div>
    {!state.webglSupported&&<p className="tour-fallback">You’re using the lightweight tour. Every study is available below.</p>}
    <div className="tour-actions"><button className="tour-open" onClick={()=>chapter.id?dispatch({type:'SET_ACTIVE_EXHIBIT',payload:chapter.id}):gallery()}>{chapter.action} <PortfolioIcon /></button>{chapter.id&&<button onClick={gallery}>Browse this discipline</button>}</div>
    <footer><button disabled={step===0} onClick={()=>dispatch({type:'SET_TOUR_STEP',payload:step-1})}>← Previous</button><span>No autoplay. Explore at your pace.</span><button disabled={step===2} onClick={()=>dispatch({type:'SET_TOUR_STEP',payload:step+1})}>Next →</button></footer>
  </section>;
}
