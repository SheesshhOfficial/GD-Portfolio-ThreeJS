import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PortfolioProvider, projectHistoryDepth, projectTrigger, usePortfolio } from './context/PortfolioContext';
import { TopBar } from './components/ui/TopBar';
import { CinematicSkipButton } from './components/ui/CinematicSkipButton';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { StudioLanding } from './components/ui/StudioLanding';
import { LoadablePanel, usePendingDialogCancel } from './components/ui/PendingDialog';

import { projectPath, propHuntGamePath } from './data/projectRoutes';

function PortfolioRecovery({ blocked = false, pending = false }: { blocked?: boolean; pending?: boolean }) {
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const previous = section.current;
    if (!pending || !previous) return;
    return () => {
      const focused = document.activeElement;
      if (!(focused instanceof HTMLAnchorElement) || !previous.contains(focused)) return;
      const href = focused.getAttribute('href');
      requestAnimationFrame(() => {
        if (document.activeElement !== document.body && document.activeElement !== document.documentElement) return;
        const equivalent = href === propHuntGamePath
          ? document.getElementById('gallery-hero-game')
          : document.querySelector<HTMLElement>('.gallery-footer a[href="/work/"]');
        equivalent?.focus();
      });
    };
  }, [pending]);
  return <main ref={section} id="main-content" className="portfolio-recovery" tabIndex={-1} inert={blocked}>
    {pending
      ? <p className="gallery-pending-title" role="status">Opening project gallery…</p>
      : <h1>The interactive portfolio couldn’t load.</h1>}
    <p>Open a game or read the technical breakdowns without waiting for the Gallery.</p>
    <nav aria-label="Direct portfolio links">
      <a href="/work/">Open the text portfolio</a>
      <a href={propHuntGamePath}>Open Prop Hunt</a>
    </nav>
  </main>;
}

// Lazy-load direct navigation menu drawer
const DirectNavigationMenu = lazy(() =>
  import('./components/ui/DirectNavigationMenu').then((m) => ({
    default: m.DirectNavigationMenu,
  }))
);

// Lazy-load static 2D view for non-3D / fallback modes
const Static2DView = lazy(() =>
  import('./components/ui/Static2DView').then((m) => ({
    default: m.Static2DView,
  }))
);

// Lazy-load 3D canvas bundle to keep initial HTML/CSS/2D shell minimal
const CanvasContainer = lazy(() => import('./components/3d/CanvasContainer'));

// Lazy-load deep-dive breakdown drawer to keep initial shell under budget
const TransformationBreakdownDrawer = lazy(() =>
  import('./components/ui/TransformationBreakdownDrawer').then((m) => ({
    default: m.TransformationBreakdownDrawer,
  }))
);

// Lazy-load interactive exhibit modal card
const ExhibitCard = lazy(() =>
  import('./components/ui/ExhibitCard').then((m) => ({
    default: m.ExhibitCard,
  }))
);
const StudioTour=lazy(()=>import('./components/ui/StudioTour'));

const PortfolioApp: React.FC = () => {
  const { state, dispatch } = usePortfolio();
  const [studioReady, setStudioReady] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const backgroundBlocked = panelOpen || state.isDirectMenuOpen || !!state.activeExhibitId;
  // The floating text tour can cover Gallery links on a narrow screen.
  const galleryBlocked = backgroundBlocked || (state.viewMode === '2d' && state.tourStep !== null);

  const cancelWorkOpening = useCallback(() => {
    dispatch({ type: 'SET_DIRECT_MENU', payload: false });
    requestAnimationFrame(() => document.getElementById('direct-portfolio-btn')?.focus());
  }, [dispatch]);
  usePendingDialogCancel(state.isDirectMenuOpen, 'direct-navigation-menu', cancelWorkOpening);
  const cancelStudyOpening = useCallback(() => {
    const returnsThroughHistory = projectHistoryDepth() > 0;
    const original = projectTrigger();
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: null });
    if (!returnsThroughHistory) requestAnimationFrame(() => {
      (original?.isConnected && !original.closest('[inert]') ? original : document.getElementById('direct-portfolio-btn'))?.focus();
    });
  }, [dispatch]);
  usePendingDialogCancel(Boolean(state.activeExhibitId), 'study-title', cancelStudyOpening);
  const cancelArchitectureOpening = useCallback(() => {
    dispatch({ type: 'SET_BREAKDOWN_OPEN', payload: false });
    requestAnimationFrame(() => {
      (document.getElementById('inspect-transform-btn') || document.getElementById('inspect-architecture-btn'))?.focus();
    });
  }, [dispatch]);
  usePendingDialogCancel(state.isBreakdownOpen, 'transformation-breakdown-drawer', cancelArchitectureOpening);
  const cancelTourOpening = useCallback(() => {
    // If the GPU probe has not settled, return to Gallery so a late fallback
    // cannot reopen the text tour after the visitor cancelled.
    if (studioReady && state.webglSupported) dispatch({ type: 'SET_TOUR_STEP', payload: null });
    else dispatch({ type: 'SET_VIEW_MODE', payload: '2d' });
    requestAnimationFrame(() => {
      (document.getElementById('arcade-start-tour') || document.getElementById('view-mode-toggle-btn'))?.focus();
    });
  }, [dispatch, studioReady, state.webglSupported]);
  usePendingDialogCancel(state.tourStep !== null && !backgroundBlocked, 'arcade-tour-heading', cancelTourOpening);

  // The lightweight gallery needs neither a GPU probe nor the Studio bundle.
  useEffect(() => {
    if (state.viewMode !== '3d' || studioReady || !state.webglSupported) return;
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2');
      if (!gl) {
        console.warn('WebGL 2.0 context is unavailable. Falling back to 2D view.');
        dispatch({ type: 'SET_WEBGL_SUPPORTED', payload: false });
        return;
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      setStudioReady(true);
    } catch (e) {
      console.warn('WebGL check threw error. Falling back to 2D view.', e);
      dispatch({ type: 'SET_WEBGL_SUPPORTED', payload: false });
    }
  }, [dispatch, state.viewMode, state.webglSupported, studioReady]);

  const retryStudio = useCallback(() => {
    setStudioReady(false);
    dispatch({ type: 'RETRY_STUDIO' });
  }, [dispatch]);

  const handleCanvasError = () => {
    console.error('Canvas error occurred. Switching to 2D view.');
    dispatch({ type: 'SET_WEBGL_SUPPORTED', payload: false });
  };

  const studyPath = projectPath(state.activeExhibitId);
  const studyPanels = <>
    {state.activeExhibitId && <LoadablePanel key={state.activeExhibitId} name="study" onClose={cancelStudyOpening}
      fallbackLink={{href:studyPath,label:'Open the static case'}}>
      <ExhibitCard />
    </LoadablePanel>}
    {state.isBreakdownOpen && <LoadablePanel name="architecture" onClose={cancelArchitectureOpening}
      fallbackLink={{href:`${studyPath}#case-scope`,label:'Read the evidence notes'}}>
      <TransformationBreakdownDrawer />
    </LoadablePanel>}
  </>;
  return (
    <>
      {/* Accessible skip link */}
      <a href="#main-content" className="skip-link" inert={galleryBlocked}>
        Skip to main content
      </a>

      {/* Global Top Bar Navigation */}
      <TopBar onPanelOpenChange={setPanelOpen} />
      {state.tourStep !== null && <LoadablePanel name="cabinet tour" onClose={cancelTourOpening} showPending={!backgroundBlocked}
        fallbackLink={{href:'/work/#game-showcases',label:'Open the game index'}}>
        <StudioTour blocked={backgroundBlocked} onRetryStudio={retryStudio} />
      </LoadablePanel>}

      {/* Direct Navigation Drawer Overlay */}
      {state.isDirectMenuOpen && <LoadablePanel name="work index" onClose={cancelWorkOpening}
        fallbackLink={{href:'/work/',label:'Open the text portfolio'}}>
        <DirectNavigationMenu />
      </LoadablePanel>}

      {/* Primary Content Presentation */}
      {state.viewMode === '3d' && state.webglSupported ? (
        <main id="main-content" className="arcade-studio" tabIndex={-1} style={{ width: '100%', height: '100%', position: 'relative' }}>
          <div className="studio-background" inert={backgroundBlocked}>
          {/* Skip Intro button during 2.5s cinematic entrance */}
          <CinematicSkipButton />

          <ErrorBoundary
            fallback={
              <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading gallery...</div>}>
                <Static2DView blocked={backgroundBlocked} />
              </Suspense>
            }
            onError={handleCanvasError}
          >
            <Suspense
              fallback={
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#f1f1e8',
                    color: '#506045',
                    fontFamily: 'sans-serif',
                  }}
                >
                  Opening the 3D arcade…
                </div>
              }
            >
              {studioReady ? <CanvasContainer /> : <div className="study-loading" role="status">Checking 3D support…</div>}
            </Suspense>
          </ErrorBoundary>
          <StudioLanding />
          </div>

          {/* Interactive Exhibit Card (Overlaid above Canvas) */}
          {studyPanels}

        </main>
      ) : (
        <>
          <ErrorBoundary fallback={<PortfolioRecovery blocked={galleryBlocked} />}>
            <Suspense fallback={<PortfolioRecovery pending blocked={galleryBlocked} />}>
              <Static2DView blocked={galleryBlocked} />
            </Suspense>
          </ErrorBoundary>
          {studyPanels}
        </>
      )}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <PortfolioProvider>
      <ErrorBoundary fallback={<PortfolioRecovery />}>
        <PortfolioApp />
      </ErrorBoundary>
    </PortfolioProvider>
  );
};

export default App;
