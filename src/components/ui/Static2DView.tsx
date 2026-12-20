import { PortfolioIcon } from './PortfolioIcon';
import { useRef, useState, type MouseEvent } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ALL_EXHIBITS } from '../../data/exhibits';
import { featuredProjects } from '../../data/featuredProjects';
import { portfolioEmailLink, portfolioLinkedIn } from '../../data/contact';
import { projectForId, projectPath } from '../../data/projectRoutes';
import { ProjectArtwork } from './ProjectArtwork';
import { projectClipPath, projectVideoForId } from '../../data/projectVideos';
import './PortfolioGallery.css';

const categories = ['All work', 'Gameplay systems', 'Technical art', '3D pipeline'];

export function Static2DView({ blocked = false }: { blocked?: boolean }) {
  const { state, dispatch } = usePortfolio();
  const filter = state.galleryFilter;
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const clearSearch = () => { setQuery(''); search.current?.focus(); };
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = ALL_EXHIBITS.filter(item => {
    const text = [item.title, item.shortTitle, item.subtitle, item.engine, item.category, ...item.tools].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  const visible = matches.filter(item => filter === 0 || item.pillarId === filter);
  const reset = () => {
    clearSearch();
    dispatch({ type: 'SET_GALLERY_FILTER', payload: 0 });
  };

  const openProject = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: id });
  };
  return (
    <main id="main-content" className="portfolio-gallery" inert={blocked}>
      <div className="gallery-intro">
        <p className="eyebrow">THE WORK / ASHISH RANJAN</p>
        <h1>Game development.<br /><em>Built to be explored.</em></h1>
        <p>I’m Ashish Ranjan. Explore my Unity and Unreal projects, from multiplayer systems to the technical art behind them.</p>
      </div>
      <div className="gallery-intro-actions">
        <a className="gallery-tour" href="/portfolio-media/ashish-ranjan-gamedev-resume.pdf" download>Download game-dev résumé (PDF) <PortfolioIcon direction="down" /></a>
        <button className="gallery-tour" onClick={() => dispatch({ type: 'SET_TOUR_STEP', payload: 0 })}>Take the guided studio tour <PortfolioIcon /></button>
        <a className="gallery-tour gallery-contact-link" href={portfolioEmailLink}>Email Ashish <PortfolioIcon /></a>
      </div>
      <nav className="gallery-featured" aria-label="Featured project starting points">
        {featuredProjects.map(project => (
          <a key={project.id} href={projectPath(project.id)} onClick={event => openProject(event, project.id)}>
            <small>{project.discipline}</small>
            <strong>{project.title} <span aria-hidden="true"><PortfolioIcon /></span></strong>
          </a>
        ))}
      </nav>
      <div className="gallery-search">
        <label htmlFor="portfolio-project-search">Find a project or skill</label>
        <div>
          <input ref={search} id="portfolio-project-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="e.g. multiplayer, C++, rigging" />
          {query && <button type="button" onClick={clearSearch}>Clear search</button>}
        </div>
      </div>
      <nav className="gallery-filters" aria-label="Filter portfolio work">
        {categories.map((label, index) => (
          <button key={label} aria-pressed={filter === index} onClick={() => dispatch({ type: 'SET_GALLERY_FILTER', payload: index })}>
            {label}<span>{matches.filter(item => index === 0 || item.pillarId === index).length}</span>
          </button>
        ))}
      </nav>
      <div className="gallery-results-header">
        <p className="gallery-result-count" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'}</p>
        <details className="gallery-evidence-guide">
          <summary>How to read the evidence labels</summary>
          <ul>
            <li><strong>Prototype tested:</strong> see the case for the tested version and limits.</li>
            <li><strong>Source or graphs inspected:</strong> implementation was reviewed; runtime behavior may still be untested.</li>
            <li><strong>Assets present or evidence needed:</strong> files or study scope are shown without claiming a finished result.</li>
          </ul>
        </details>
      </div>
      {visible.length === 0 && (
        <div className="gallery-empty">
          <h2>No matching projects</h2>
          <p>Try a different search or reset the filters.</p>
          <button className="gallery-tour" onClick={reset}>Show all projects</button>
        </div>
      )}
      <div className="gallery-grid">
        {visible.map(item => {
          const clip = projectVideoForId(projectForId(item.id)?.id);
          return <a
            className={`gallery-project pillar-${item.pillarId}`}
            key={item.id}
            href={projectPath(item.id)}
            aria-labelledby={`gallery-title-${item.id}`}
            aria-describedby={clip ? `gallery-media-${item.id}` : undefined}
            onClick={event => openProject(event, item.id)}
          >
            <div className="gallery-art">
              {clip
                ? <img className="gallery-video-still" src={projectClipPath(clip, 'webp')} alt="" width={clip.width} height={clip.height} loading="lazy" decoding="async" />
                : <ProjectArtwork id={item.id} />}
              <span className="art-caption" id={clip ? `gallery-media-${item.id}` : undefined}>{clip ? 'VIDEO IN CASE STUDY' : 'CONCEPT ILLUSTRATION'}</span>
            </div>
            <div className="gallery-project-info">
              <p>{item.category}</p>
              <h2 id={`gallery-title-${item.id}`}>{item.shortTitle}<span aria-hidden="true"><PortfolioIcon /></span></h2>
              <p className="gallery-description">{item.subtitle}</p>
              <span className="gallery-evidence">{item.badgeLabel}</span>
            </div>
          </a>;
        })}
      </div>
      <p className="gallery-note">Open a case to see its evidence. Concept illustrations are not gameplay.</p>
      <footer className="gallery-footer">
        <p>For game-development roles or project enquiries.</p>
        <a href={portfolioLinkedIn}>LinkedIn <PortfolioIcon /></a>
        <a href="/work/">Text-only project index <PortfolioIcon /></a>
      </footer>
    </main>
  );
}
