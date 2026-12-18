import { PortfolioIcon } from './PortfolioIcon';
import { usePortfolio } from '../../context/PortfolioContext';
import { featuredProjects } from '../../data/featuredProjects';
import { portfolioEmailLink } from '../../data/contact';
import './StudioLanding.css';

export function StudioLanding() {
  const { state, dispatch } = usePortfolio();
  if (state.activeExhibitId || state.isDirectMenuOpen || state.tourStep!==null) return null;
  const open = (id: string) => {
    dispatch({ type: 'COMPLETE_ENTRANCE' });
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: id });
  };
  return (
    <div className="studio-editorial">
      <section className="studio-intro" aria-labelledby="studio-headline">
        <p className="eyebrow"><span /> THE INTERACTIVE PORTFOLIO</p>
        <h1 id="studio-headline">Ashish Ranjan.<br /><em>Game developer.</em></h1>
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
        <div className="selected-heading"><span>SELECTED WORK</span><span>Gameplay, engineering, and technical art</span></div>
        <div className="selected-grid">
          {featuredProjects.map(project => (
            <button key={project.id} onClick={() => open(project.id)}>
              <span className={`project-glyph glyph-${project.tone}`} aria-hidden="true">{project.glyph}</span>
              <span><small>{project.discipline}</small><strong>{project.title}</strong><span>{project.description}</span></span>
              <span className="project-arrow" aria-hidden="true"><PortfolioIcon /></span>
            </button>
          ))}
        </div>
      </section>
      <footer className="studio-footer"><span>ASHISH RANJAN / GAME DEVELOPER</span><span>Built around curiosity. Made to be explored.</span></footer>
    </div>
  );
}
