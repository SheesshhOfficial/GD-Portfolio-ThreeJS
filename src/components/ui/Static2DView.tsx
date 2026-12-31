import { PortfolioIcon } from './PortfolioIcon';
import { useEffect, useRef, useState, type FocusEvent, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import galleryExhibits from 'virtual:portfolio-gallery-index';
import { featuredProjects } from '../../data/featuredProjects';
import { portfolioEmailLink, portfolioLinkedIn } from '../../data/contact';
import { projectForId, projectPath, propHuntGamePath, gameShowcasePath } from '../../data/projectRoutes';
import { ProjectArtwork } from './ProjectArtwork';
import { ProjectVideo, type ProjectVideoHandle } from './ProjectVideo';
import { projectClipPath, projectVideoForId } from '../../data/projectVideos';
import './PortfolioGallery.css';

const featuredDemoId = 'EX-PH-TRANSFORM';
const featuredDemo = projectVideoForId(featuredDemoId);
const gameDescriptions = {
  'EX-PH-TRANSFORM': {
    play: 'Hide among props or hunt what looks out of place.',
    work: 'Disguise replication, round rules and HUD logic.',
  },
  'EX-NT-LEARNING': {
    play: 'Solve arithmetic and build Marathi words.',
    work: 'Unity gameplay, Marathi UI and reusable screen prefabs.',
  },
  'EX-UO-DEPOT': {
    play: 'Restore power, defend three waves, and extract together.',
    work: 'Host-owned mission progression and team extraction rules.',
  },
};

// Verified implementation terms that a reviewer might search by, independent of titles.
const searchKeywords: Record<string, string> = {
  'EX-PH-TRANSFORM': 'multiplayer server RPC Blueprint replication disguise allowance',
  'EX-UO-DEPOT': 'multiplayer host authority mission state team extraction',
  'EX-NT-LEARNING': 'local checkpoint Marathi UI reusable screen prefabs',
};

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function keepGalleryFocusVisible(event: FocusEvent<HTMLElement>) {
  const target = event.target;
  const root = event.currentTarget;
  if (!(target instanceof HTMLElement) || target === root || !target.matches(':focus-visible')) return;
  // Some engines can focus a control behind the fixed navigation even with
  // scroll-padding. Let native focus scrolling finish, then reveal it.
  requestAnimationFrame(() => {
    if (document.activeElement !== target || !root.contains(target)) return;
    const top = root.getBoundingClientRect().top + (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0);
    const { top: focusedTop, bottom } = target.getBoundingClientRect();
    if (focusedTop < top && bottom <= top) root.scrollTop += focusedTop - top;
  });
}

const categories = ['All work', 'Gameplay systems', 'Technical art', '3D pipeline'];
const galleryFragmentIds = new Set(['main-content','selected-work','project-index']);

export function Static2DView({ blocked = false }: { blocked?: boolean }) {
  const { state, dispatch } = usePortfolio();
  const filter = state.galleryFilter;
  const gallery = useRef<HTMLElement>(null);
  const initialFragmentApplied = useRef(false);
  useEffect(() => {
    if (blocked || initialFragmentApplied.current) return;
    initialFragmentApplied.current = true;
    const id = window.location.hash.slice(1);
    if (window.location.pathname !== '/' || !galleryFragmentIds.has(id)) return;
    const target = document.getElementById(id);
    if (!target || target.closest('[inert]')) return;
    // On a direct link, the fragment can precede the lazy Gallery markup.
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (document.activeElement === document.body || document.activeElement === document.documentElement) {
      target.focus({ preventScroll: true });
    }
  }, [blocked]);

  useEffect(() => {
    if (blocked) return;
    const restore = () => {
      const saved = window.history.state?.portfolioGalleryReturn;
      const root = gallery.current;
      if (!root || typeof saved?.id !== 'string' || !Number.isFinite(saved.top)) return;
      const { portfolioGalleryReturn: _, ...rest } = window.history.state;
      window.history.replaceState(rest, '');
      const anchor = document.getElementById(saved.id);
      if (!(anchor instanceof HTMLAnchorElement) || !root.contains(anchor)) return;
      root.scrollTop = saved.top;
      const bounds = anchor.getBoundingClientRect(), container = root.getBoundingClientRect();
      const topPadding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      if (bounds.bottom <= container.top + topPadding || bounds.top >= container.bottom) {
        anchor.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
      anchor.focus({ preventScroll: true });
    };
    const wasBack = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'back_forward';
    if (wasBack) restore();
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) restore(); };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [blocked]);

  const rememberGameLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event) || !gallery.current || !event.currentTarget.id) return;
    const id = event.currentTarget.id === 'gallery-demo-full-game' ? 'gallery-hero-game' : event.currentTarget.id;
    const portfolioGalleryReturn = { id, top: gallery.current.scrollTop };
    window.history.replaceState({ ...window.history.state, portfolioGalleryReturn }, '');
  };

  const [query, setQuery] = useState('');
  const [recordedOnly, setRecordedOnly] = useState(false);
  useEffect(() => {
    const root = gallery.current;
    if (!root) return;
    const stills = root.querySelectorAll<HTMLImageElement>('img[data-gallery-still]:not([src])');
    const show = (still: HTMLImageElement) => {
      if (still.dataset.galleryStill) still.src = still.dataset.galleryStill;
    };
    if (typeof IntersectionObserver !== 'function') {
      stills.forEach(show);
      return;
    }
    // The browser's built-in lazy image margin can prefetch most of the
    // archive before the visitor reaches it. Keep the hero independent.
    const near = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const still = entry.target as HTMLImageElement;
        show(still);
        near.unobserve(still);
      }
    }, { root, rootMargin: '180px 0px' });
    stills.forEach(still => near.observe(still));
    return () => near.disconnect();
  }, [filter, query, recordedOnly]);
  const [demoOpen, setDemoOpen] = useState(false);
  const demoLink = useRef<HTMLAnchorElement>(null);
  const demoSection = useRef<HTMLElement>(null);
  const demoPlayer = useRef<ProjectVideoHandle>(null);
  const closeDemo = () => {
    setDemoOpen(false);
    demoLink.current?.focus();
  };
  const watchDemo = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    // Mount only on request and call play within the original click gesture.
    if (!demoOpen) flushSync(() => setDemoOpen(true));
    demoSection.current?.scrollIntoView({ block: 'start' });
    demoPlayer.current?.playOrFocus();
  };

  const search = useRef<HTMLInputElement>(null);
  const clearSearch = () => { setQuery(''); search.current?.focus(); };
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = galleryExhibits.flatMap(item => {
    const route = projectForId(item.id);
    const clip = projectVideoForId(route?.id);
    const text = [route?.slug, route?.title, item.title, item.shortTitle, item.subtitle, item.engine, item.category, clip?.shortCaption, searchKeywords[route?.id ?? ''], ...item.tools].join(' ').toLowerCase();
    if (!terms.every(term => text.includes(term))) return [];
    return [{ item, clip }];
  });
  const inDiscipline = ({ item }: (typeof matches)[number], pillar: number) => pillar === 0 || item.pillarId === pillar;
  const recordedCount = matches.filter(match => match.clip && inDiscipline(match, filter)).length;
  const eligible = recordedOnly ? matches.filter(match => match.clip) : matches;
  const visible = eligible.filter(match => inDiscipline(match, filter));
  const reset = () => {
    clearSearch();
    setRecordedOnly(false);
    dispatch({ type: 'SET_GALLERY_FILTER', payload: 0 });
  };

  const openProject = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (demoSection.current?.contains(event.currentTarget)) {
      // Keep the trigger in the DOM when the case closes and restores focus.
      demoLink.current?.focus({ preventScroll: true });
    }
    setDemoOpen(false);
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: id });
  };
  return (
    <main ref={gallery} id="main-content" tabIndex={-1} className="portfolio-gallery" inert={blocked} onFocus={keepGalleryFocusVisible}>
      <div className="gallery-intro">
        <p className="eyebrow">GAMEPLAY PORTFOLIO</p>
        <h1>Ashish Ranjan.<br /><em>Gameplay programmer.</em></h1>
        <p>I build gameplay systems in Unity and Unreal. Explore a multiplayer prototype, two Marathi learning games, and the systems behind them.</p>
      </div>
      <div className="gallery-intro-actions">
        <a id="gallery-hero-game" className="gallery-tour gallery-primary-link" href={propHuntGamePath} onClick={rememberGameLink}>Explore Prop Hunt <PortfolioIcon /></a>
        {featuredDemo && <a className="gallery-tour" ref={demoLink} href={projectClipPath(featuredDemo, 'mp4')}
          aria-expanded={demoOpen} aria-controls={demoOpen ? 'featured-demo' : undefined} onClick={watchDemo}>Watch disguise test <PortfolioIcon /></a>}
        <a className="gallery-tour" href="#selected-work">Selected work <PortfolioIcon direction="down" /></a>
        <a className="gallery-tour" href="/portfolio-media/ashish-ranjan-gamedev-resume.pdf" download>Résumé (PDF) <PortfolioIcon direction="down" /></a>
        <a className="gallery-tour gallery-contact-link" href={portfolioEmailLink}>Email Ashish <PortfolioIcon /></a>
      </div>
      {featuredDemo && demoOpen && !blocked && (
        <section ref={demoSection} id="featured-demo" className="gallery-proof" aria-labelledby="featured-demo-title" onKeyDown={event => {
          if (event.key !== 'Escape' || document.fullscreenElement) return;
          event.preventDefault();
          event.stopPropagation();
          closeDemo();
        }}>
          <div className="gallery-proof-heading">
            <h2 id="featured-demo-title">Prop Hunt disguise test</h2>
            <button type="button" onClick={closeDemo}>Close demo</button>
          </div>
          <ProjectVideo clip={featuredDemo} ref={demoPlayer} />
          <nav className="gallery-proof-links" aria-label="Prop Hunt demo links">
            <a id="gallery-demo-full-game" onClick={rememberGameLink} href={propHuntGamePath}>View the full Prop Hunt game <PortfolioIcon /></a>
            <a href={projectPath(featuredDemoId)} onClick={event => openProject(event, featuredDemoId)}>Read the disguise breakdown <PortfolioIcon /></a>
            <a href={projectClipPath(featuredDemo, 'mp4')}>Open MP4 directly <PortfolioIcon /></a>
          </nav>
        </section>
      )}
      <section id="selected-work" tabIndex={-1} className="gallery-featured-section" aria-labelledby="gallery-featured-title">
        <div className="gallery-featured-heading">
          <h2 id="gallery-featured-title">Game showcases</h2>
          <a href="#project-index">Browse technical breakdowns <PortfolioIcon direction="down" /></a>
        </div>
        <nav className="gallery-featured" aria-labelledby="gallery-featured-title">
          {featuredProjects.map(project => {
            const showcase = gameShowcasePath(project.id);
            const clip = project.id === featuredDemoId ? featuredDemo : undefined;
            const label = clip ? 'In-engine still' : project.id === 'EX-UO-DEPOT' ? 'Mission schematic' : 'Learning schematic';
            return (
              <a id={`gallery-game-${project.id}`} key={project.id} href={showcase ?? projectPath(project.id)} onClick={event => { if (showcase) rememberGameLink(event); else openProject(event, project.id); }}>
                <div className="gallery-featured-art">
                  {clip
                    ? <img src={projectClipPath(clip, 'webp')} alt="" width={clip.width} height={clip.height} decoding="async" />
                    : <ProjectArtwork id={project.id} />}
                  <span className="gallery-featured-media-type">{label}</span>
                </div>
                <div className="gallery-featured-copy">
                  <small>{project.discipline}</small>
                  <strong>{project.title}</strong>
                  <p>{gameDescriptions[project.id].play}</p>
                  <p><b>My work:</b> {gameDescriptions[project.id].work}</p>
                  <span className="gallery-featured-cta">Explore the game <PortfolioIcon /></span>
                </div>
              </a>
            );
          })}
        </nav>
      </section>
      <section id="project-index" tabIndex={-1} className="gallery-index" aria-labelledby="gallery-index-title">
        <h2 id="gallery-index-title">Technical breakdowns</h2>
        <div className="gallery-search">
          <label htmlFor="portfolio-project-search">Find a project or skill</label>
          <div>
            <input ref={search} id="portfolio-project-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="e.g. multiplayer, C++, rigging" />
            {query && <button type="button" onClick={clearSearch}>Clear search</button>}
          </div>
        </div>
        <div className="gallery-filter-bar">
          <button
            type="button"
            className="gallery-recorded-filter"
            aria-pressed={recordedOnly}
            aria-controls="gallery-project-results"
            onClick={() => setRecordedOnly(value => !value)}
          >
            <svg className="gallery-recorded-icon" aria-hidden="true" viewBox="0 0 16 16" fill="none">
              <path d="M5 3.5v9l7-4.5z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
            </svg>
            Cases with recordings <span aria-hidden="true">{recordedCount}</span>
          </button>
          <nav className="gallery-filters" aria-label="Filter portfolio by discipline">
            {categories.map((label, index) => (
              <button key={label} type="button" aria-pressed={filter === index} aria-controls="gallery-project-results" onClick={() => dispatch({ type: 'SET_GALLERY_FILTER', payload: index })}>
                {label}<span>{eligible.filter(match => inDiscipline(match, index)).length}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="gallery-results-header">
          <p className="gallery-result-count" role="status">{visible.length} {visible.length === 1 ? 'breakdown' : 'breakdowns'}{recordedOnly ? ' with video' : ''}</p>
          <details className="gallery-evidence-guide">
            <summary>How to read the evidence labels</summary>
            <ul>
              <li><strong>Prototype tested:</strong> see the case for the tested version and limits.</li>
              <li><strong>Supporting video:</strong> footage of a related prototype, not a direct test of the case.</li>
              <li><strong>Source or graphs inspected:</strong> implementation was reviewed; runtime behavior may still be untested.</li>
              <li><strong>Assets present or evidence needed:</strong> files or study scope are shown without claiming a finished result.</li>
            </ul>
          </details>
        </div>
        <div id="gallery-project-results">
          {visible.length === 0 && (
            <div className="gallery-empty">
              <h3>No matching breakdowns</h3>
              <p>{recordedOnly ? 'No recordings match these filters. Try another discipline or show all breakdowns.' : 'Try a different search or reset the filters.'}</p>
              <button className="gallery-tour" onClick={reset}>Show all breakdowns</button>
            </div>
          )}
          <div className="gallery-grid">
            {visible.map(({ item, clip }) => {
              return <article className={`gallery-project pillar-${item.pillarId}`} key={item.id}>
                <div className="gallery-art">
                  {clip&&clip.placement!=='supporting'
                    ? <img className="gallery-video-still" data-gallery-still={projectClipPath(clip, 'webp')} alt="" width={clip.width} height={clip.height} loading="lazy" decoding="async" />
                    : <ProjectArtwork id={item.id} />}
                  <span className={clip ? 'art-caption gallery-video-badge' : 'art-caption'} id={clip ? `gallery-media-${item.id}` : undefined}>{clip?.placement==='supporting' ? 'SUPPORTING VIDEO IN CASE' : clip ? 'VIDEO IN CASE STUDY' : item.id === 'EX-NT-LEARNING' ? 'CLIENT CASE · SCHEMATIC' : 'CONCEPT ILLUSTRATION'}</span>
                </div>
                <div className="gallery-project-info">
                  <p>{item.category}</p>
                  <h3><a className="gallery-card-link" href={projectPath(item.id)} aria-describedby={clip ? `gallery-media-${item.id}` : undefined} onClick={event => openProject(event, item.id)}>{item.shortTitle}</a><span aria-hidden="true"><PortfolioIcon /></span></h3>
                  <p className="gallery-description">{clip?.shortCaption ?? item.subtitle}</p>
                  <span className="gallery-evidence">{item.badgeLabel}</span>
                </div>
              </article>;
            })}
          </div>
        </div>
        <p className="gallery-note">Open a case to see its evidence. Concept illustrations are not gameplay.</p>
      </section>
      <footer className="gallery-footer">
        <p>For game-development roles or project enquiries.</p>
        <a href={portfolioLinkedIn}>LinkedIn <PortfolioIcon /></a>
        <a href="/work/">Text-only project index <PortfolioIcon /></a>
        <button type="button" onClick={() => dispatch({ type: 'SET_TOUR_STEP', payload: 0 })}>Take the guided arcade tour <PortfolioIcon /></button>
      </footer>
    </main>
  );
}
