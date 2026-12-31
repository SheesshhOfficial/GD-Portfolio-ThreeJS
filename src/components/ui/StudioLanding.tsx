import type { MouseEvent } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { featuredProjects } from '../../data/featuredProjects';
import { projectPath, gameShowcasePath } from '../../data/projectRoutes';
import { PortfolioIcon } from './PortfolioIcon';
import './StudioLanding.css';

function isOrdinaryClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function StudioLanding() {
  const { state, dispatch } = usePortfolio();
  const hidden = Boolean(state.activeExhibitId) || state.isDirectMenuOpen || state.tourStep !== null;
  const openProject = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!isOrdinaryClick(event)) return;
    event.preventDefault();
    dispatch({ type: 'COMPLETE_ENTRANCE' });
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: id });
  };

  return (
    <div className="studio-editorial arcade-landing" hidden={hidden}>
      <section className="arcade-intro" aria-labelledby="studio-headline">
        <p className="arcade-kicker"><span aria-hidden="true" /> Interactive portfolio</p>
        <h1 id="studio-headline">The Arcade<span>.</span></h1>
        <p className="arcade-byline">Ashish Ranjan <span aria-hidden="true">/</span> Gameplay programmer</p>
        <p className="arcade-description">Three cabinets. Three ways to see how I build games, from multiplayer systems to Marathi learning games.</p>
        <div className="arcade-entry-actions">
          <button id="arcade-start-tour" className="arcade-primary" onClick={() => dispatch({ type: 'SET_TOUR_STEP', payload: 0 })}>
            Start cabinet tour <PortfolioIcon />
          </button>
          <a className="arcade-secondary" href="/?view=gallery" onClick={event => {
            if (!isOrdinaryClick(event)) return;
            event.preventDefault();
            dispatch({ type: 'SET_VIEW_MODE', payload: '2d' });
          }}>Back to Gallery</a>
        </div>
      </section>
      <nav className="arcade-projects" aria-label="Arcade cabinet projects">
        <ol>
          {featuredProjects.map((project, index) => (
            <li key={project.id}>
              <a href={gameShowcasePath(project.id) ?? projectPath(project.id)} onClick={event => { if (!gameShowcasePath(project.id)) openProject(event, project.id); }}>
                <span className="arcade-project-number" aria-hidden="true">0{index + 1}</span>
                <span className="arcade-project-copy"><span>{project.discipline}</span><strong>{project.title}</strong></span>
                <PortfolioIcon />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
