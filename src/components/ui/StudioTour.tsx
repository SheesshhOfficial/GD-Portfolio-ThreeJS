import { useEffect, useRef } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { featuredProjects } from '../../data/featuredProjects';
import { projectPath, gameShowcasePath } from '../../data/projectRoutes';
import { PortfolioIcon } from './PortfolioIcon';
import './StudioTour.css';

const chapters = [
  {
    project: featuredProjects[0],
    title: 'Hide in plain sight.',
    text: 'Explore the full Prop Hunt game: how a round plays, native gameplay, and the skills behind the prototype.',
  },
  {
    project: featuredProjects[1],
    title: 'Two games for learning in Marathi.',
    text: 'Flying Math and Shabd Machine turn arithmetic and word-building into play. The game showcase uses original schematics, not client footage.',
  },
  {
    project: featuredProjects[2],
    title: 'Keep the depot running together.',
    text: 'Visit the full prototype showcase. It separates the documented co-op mission from the related solo Survival Yard footage.',
  },
] as const;

export default function StudioTour({ blocked = false, onRetryStudio }: { blocked?: boolean; onRetryStudio: () => void }) {
  const { state, dispatch } = usePortfolio();
  const closeButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(true);
  const returnTarget = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const current = document.activeElement;
    if (current instanceof HTMLElement && current !== document.body && current !== document.documentElement && !current.closest('.arcade-tour')) {
      returnTarget.current = current;
    }
    closeButton.current?.focus();
    return () => {
      if (!restoreFocus.current) return;
      requestAnimationFrame(() => {
        if (document.activeElement !== document.body && document.activeElement !== document.documentElement) return;
        const original = returnTarget.current;
        if (original?.isConnected && original.getClientRects().length > 0) {
          original.focus();
        } else {
          (document.getElementById('arcade-start-tour') || document.getElementById('view-mode-toggle-btn'))?.focus();
        }
      });
    };
  }, []);

  useEffect(() => {
    if (blocked) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      dispatch({ type: 'SET_TOUR_STEP', payload: null });
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [blocked, dispatch]);

  if (state.tourStep === null) return null;
  const step = state.tourStep;
  const textTour = state.viewMode === '2d';
  const chapter = chapters[step];
  const showcase = gameShowcasePath(chapter.project.id);
  const move = (index: number) => {
    if (index >= 0 && index < chapters.length && index !== step) {
      dispatch({ type: 'SET_TOUR_STEP', payload: index });
    }
  };

  return (
    <section className="studio-tour arcade-tour" aria-labelledby="arcade-tour-heading" inert={blocked} data-mode={textTour ? 'text' : 'room'}>
      <header className="arcade-tour-header">
        <h2 id="arcade-tour-heading">Cabinet tour</h2>
        <p><span aria-hidden="true" /> {step + 1} of {chapters.length}</p>
        <button
          ref={closeButton}
          className="arcade-tour-close"
          type="button"
          aria-label="Exit cabinet tour"
          onClick={() => dispatch({ type: 'SET_TOUR_STEP', payload: null })}
        >×</button>
      </header>
      <a className="arcade-tour-open" href={showcase ?? projectPath(chapter.project.id)} onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (showcase) {
          window.history.replaceState({...window.history.state, portfolioGameReturn: step}, '');
          return;
        }
        event.preventDefault();
        restoreFocus.current = false;
        dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: chapter.project.id });
      }}><span>Open {chapter.project.title}</span> <PortfolioIcon /></a>
      <div className="arcade-tour-content">
        <nav aria-label="Tour cabinets">
          <ol className="arcade-tour-tabs">
            {chapters.map(({ project }, index) => (
              <li key={project.id}>
                <button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => move(index)}>
                  <span aria-hidden="true">0{index + 1}</span><span className="arcade-tab-label">{project.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="arcade-tour-story" aria-live="polite" aria-atomic="true">
          <p className="arcade-tour-discipline">{chapter.project.discipline}</p>
          <h3>{chapter.title}</h3>
          <p>{chapter.text}</p>
        </div>
        {textTour && <p className="arcade-tour-fallback">{state.webglSupported
          ? 'You’re using the text Arcade. Open any project without loading the 3D room.'
          : 'The 3D room isn’t available right now. You can still open each project.'}</p>}
        {!state.webglSupported && <button type="button" className="arcade-tour-retry" onClick={() => {
          closeButton.current?.focus({ preventScroll: true });
          onRetryStudio();
        }}>Retry 3D room</button>}
        <footer className="arcade-tour-footer">
          <button type="button" aria-disabled={step === 0} onClick={() => move(step - 1)}><span aria-hidden="true">←</span> Previous</button>
          <button type="button" aria-disabled={step === chapters.length - 1} onClick={() => move(step + 1)}>Next <span aria-hidden="true">→</span></button>
        </footer>
      </div>
    </section>
  );
}
