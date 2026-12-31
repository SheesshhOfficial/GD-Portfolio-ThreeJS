import { PortfolioIcon } from './PortfolioIcon';
import React, { lazy, useCallback, useRef, useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import styles from './TopBar.module.css';
import { LoadablePanel, usePendingDialogCancel } from './PendingDialog';
const StudioPanel = lazy(()=>import('./StudioPanel'));

type Panel = 'about' | 'services' | 'settings';
export const TopBar: React.FC<{ onPanelOpenChange: (open: boolean) => void }> = ({ onPanelOpenChange }) => {
  const { state, dispatch } = usePortfolio();
  const [panel,setPanel] = useState<Panel | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const openPanel = (mode: Panel, button: HTMLButtonElement) => {
    trigger.current = button;
    setPanel(mode);
    onPanelOpenChange(true);
  };
  const closePanel = useCallback(() => {
    setPanel(null);
    onPanelOpenChange(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }, [onPanelOpenChange]);
  const openStudy = (id: string) => {
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: id, returnFocus: trigger.current });
    closePanel();
  };
  usePendingDialogCancel(panel !== null, 'studio-panel-title', closePanel);

  return (
    <header className={styles.topBar} role="banner">
      <div className={styles.brand}>
        <span className={styles.name}>ashish<span style={{color:'#81916b'}}>.</span></span>
        <span className={styles.divider} aria-hidden="true">|</span>
        <span className={styles.title}>GAMEPLAY PROGRAMMER</span>
      </div>

      <nav className={styles.controls} aria-label="Portfolio View Controls" inert={!!state.activeExhibitId || state.isDirectMenuOpen || !!panel}>
        <button className={`${styles.button} ${styles.aboutButton}`} onClick={event=>openPanel('about',event.currentTarget)} aria-haspopup="dialog">About</button>
        <button className={`${styles.button} ${styles.servicesButton}`} onClick={event=>openPanel('services',event.currentTarget)} aria-haspopup="dialog">Services</button>
        <button className={styles.button} onClick={event=>openPanel('settings',event.currentTarget)} aria-label="Studio settings" aria-haspopup="dialog"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M4 7h8m4 0h4M4 12h3m4 0h9M4 17h11m4 0h1"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>
        </svg><span className={styles.btnLabel}>Settings</span></button>
        {/* Direct Navigation Button */}
        <button
          id="direct-portfolio-btn"
          type="button"
          className={`${styles.button} ${styles.directButton} ${state.isDirectMenuOpen ? styles.buttonActive : ''}`}
          onClick={() => dispatch({ type: 'TOGGLE_DIRECT_MENU' })}
          aria-expanded={state.isDirectMenuOpen}
          aria-controls="direct-navigation-menu"
        >
          <span className={styles.btnLabel}>All work <PortfolioIcon /></span>
          <span className={styles.btnLabelShort}>Work <PortfolioIcon /></span>
        </button>

        {/* 3D / 2D View Mode Toggle */}
        <button
          id="view-mode-toggle-btn"
          type="button"
          className={`${styles.button} ${styles.modeButton}`}
          onClick={() => {
            if (!state.webglSupported) {
              dispatch({ type: 'SET_TOUR_STEP', payload: 0 });
              return;
            }
            dispatch({
              type: 'SET_VIEW_MODE',
              payload: state.viewMode === '3d' ? '2d' : '3d',
            });
          }}
          title={!state.webglSupported ? 'Open the text Arcade tour (no 3D required)' : `Switch to ${state.viewMode === '3d' ? '2D Gallery' : '3D Studio'} view`}
          aria-label={!state.webglSupported ? 'Open text Arcade tour' : state.viewMode === '3d' ? 'Gallery view: open the 2D portfolio' : 'Arcade view: open the 3D room'}
        >
          <span className={styles.btnLabel}>
            {!state.webglSupported
              ? 'Text Arcade'
              : state.viewMode === '3d'
              ? 'Gallery view'
              : 'Arcade view'}
          </span>
          <span className={styles.btnLabelShort}>
            {!state.webglSupported
              ? 'Arcade'
              : state.viewMode === '3d'
              ? 'Gallery'
              : 'Arcade'}
          </span>
        </button>

      </nav>
      {panel && <LoadablePanel key={panel} name={panel === 'about' ? 'About' : panel === 'services' ? 'Services' : 'Settings'}
        onClose={closePanel} fallbackLink={{href:'/work/',label:'Open the text portfolio'}}>
        <StudioPanel mode={panel} onClose={closePanel} onOpenStudy={openStudy} />
      </LoadablePanel>}
    </header>
  );
};
