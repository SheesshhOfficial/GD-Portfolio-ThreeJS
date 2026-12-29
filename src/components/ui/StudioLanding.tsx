import type { MouseEvent } from 'react';
import { PortfolioIcon } from './PortfolioIcon';
import { usePortfolio } from '../../context/PortfolioContext';
import { featuredProjects } from '../../data/featuredProjects';
import { projectPath } from '../../data/projectRoutes';
import { projectVideoForId } from '../../data/projectVideos';
import { portfolioEmailLink } from '../../data/contact';
import './StudioLanding.css';

export function StudioLanding() {
  const { state, dispatch } = usePortfolio();
  const hidden = !!state.activeExhibitId || state.isDirectMenuOpen || state.tourStep !== null;
  const open = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dispatch({ type: 'COMPLETE_ENTRANCE' });
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: id });
  };
  return (
    <div className="studio-editorial" hidden={hidden}>
      <section className="studio-intro" aria-labelledby="studio-headline">
        <p className="eyebrow"><span /> THE INTERACTIVE PORTFOLIO</p>
        <h1 id="studio-headline">Ashish Ranjan.<br /><em>Gameplay programmer.</em></h1>
        <p className="studio-description">I build multiplayer gameplay and playable prototypes in Unity and Unreal, with a focus on how systems behave and how they feel.</p>
        <button className="studio-primary" onClick={() => dispatch({type:'SET_VIEW_MODE',payload:'2d'})}>Browse all projects <span aria-hidden="true"><PortfolioIcon /></span></button>
        <div className="studio-secondary-actions">
          <button className="studio-tour-start" onClick={()=>dispatch({type:'SET_TOUR_STEP',payload:0})}>Take a guided studio tour <span aria-hidden="true">→</span></button>
          <a className="studio-tour-start" href={portfolioEmailLink}>Email Ashish <PortfolioIcon /></a>
        </div>
        <div className="studio-disciplines"><span>UNREAL ENGINE + UNITY</span><span>GAMEPLAY SYSTEMS</span><span>TECHNICAL ART</span></div>
      </section>
      <div className="scene-caption" aria-hidden="true"><span className="caption-rule" /><span>01 / THE WORKSHOP<br /><small>A space for systems & imagination</small></span></div>
      <section className="studio-selected" aria-label="Selected portfolio work">
        <div className="selected-heading"><span>SELECTED WORK</span><span>Three projects to start with</span></div>
        <div className="selected-grid">
          {featuredProjects.map(project => (
            <a key={project.id} href={projectPath(project.id)} onClick={event => open(event, project.id)}>
              <span className={`project-glyph glyph-${project.tone}`} aria-hidden="true">{project.glyph}</span>
              <span className="selected-copy"><small>{projectVideoForId(project.id)?.placement === 'supporting' ? 'Case + supporting clip' : projectVideoForId(project.id) ? 'Recorded demo' : 'Client case · schematic'}</small><strong>{project.title}</strong><span>{project.description}</span></span>
              <span className="project-arrow" aria-hidden="true"><PortfolioIcon /></span>
            </a>
          ))}
        </div>
      </section>
      <footer className="studio-footer"><span>ASHISH RANJAN / GAMEPLAY PROGRAMMER</span><span>Built around curiosity. Made to be explored.</span></footer>
    </div>
  );
}
