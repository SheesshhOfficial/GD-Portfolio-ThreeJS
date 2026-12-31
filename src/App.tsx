import React, { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { TopBar } from './components/ui/TopBar';
import { CinematicSkipButton } from './components/ui/CinematicSkipButton';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { StudioLanding } from './components/ui/StudioLanding';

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

  const cancelWorkOpening = () => {
    dispatch({ type: 'SET_DIRECT_MENU', payload: false });
    requestAnimationFrame(() => document.getElementById('direct-portfolio-btn')?.focus());
  };

  useLayoutEffect(() => {
    if (!state.isDirectMenuOpen) return;
    const cancelPending = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.getElementById('direct-navigation-menu')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      cancelWorkOpening();
    };
    window.addEventListener('keydown', cancelPending);
    return () => window.removeEventListener('keydown', cancelPending);
  }, [state.isDirectMenuOpen, dispatch]);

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

  const handleCanvasError = () => {
    console.error('Canvas error occurred. Switching to 2D view.');
    dispatch({ type: 'SET_WEBGL_SUPPORTED', payload: false });
  };

  const studyLoading=<div className="study-loading" role="status">Opening study…</div>;
  return (
    <>
      {/* Accessible skip link */}
      <a href="#main-content" className="skip-link" inert={backgroundBlocked}>
        Skip to main content
      </a>

      {/* Global Top Bar Navigation */}
      <TopBar onPanelOpenChange={setPanelOpen} />
      <Suspense fallback={null}>{state.tourStep!==null&&<StudioTour blocked={backgroundBlocked} />}</Suspense>

      {/* Direct Navigation Drawer Overlay */}
      <Suspense fallback={state.isDirectMenuOpen ? <div className="study-loading work-index-pending" role="dialog" aria-modal="true" aria-labelledby="pending-work-title">
        <div className="work-loading-card">
          <h2 id="pending-work-title">Opening work index…</h2>
          <button type="button" onClick={cancelWorkOpening} autoFocus>Cancel</button>
        </div>
      </div> : null}>
        {state.isDirectMenuOpen && <DirectNavigationMenu />}
      </Suspense>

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
          <Suspense fallback={state.activeExhibitId?studyLoading:null}>
            {state.activeExhibitId && <ExhibitCard />}
          </Suspense>

          {/* Deep-Dive Technical Breakdown Drawer */}
          <Suspense fallback={null}>
            {state.isBreakdownOpen && <TransformationBreakdownDrawer />}
          </Suspense>

        </main>
      ) : (
        <>
          <Suspense
            fallback={
              <div className="study-loading" role="status">Opening project gallery…</div>
            }
          >
            <Static2DView blocked={backgroundBlocked} />
          </Suspense>
          <Suspense fallback={state.activeExhibitId?studyLoading:null}>
            {state.activeExhibitId && <ExhibitCard />}
          </Suspense>
          <Suspense fallback={null}>
            {state.isBreakdownOpen && <TransformationBreakdownDrawer />}
          </Suspense>
        </>
      )}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <PortfolioProvider>
      <PortfolioApp />
    </PortfolioProvider>
  );
};

export default App;
