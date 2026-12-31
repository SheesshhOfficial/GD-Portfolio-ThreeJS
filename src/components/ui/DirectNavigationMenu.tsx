import React, { useEffect, useRef } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { EXHIBIT_INDEX } from '../../data/exhibits';
import { gameShowcasePath, projectPath } from '../../data/projectRoutes';
import { featuredProjects } from '../../data/featuredProjects';
import { EvidenceStatus } from '../../types/portfolio';
import styles from './DirectNavigationMenu.module.css';

export const DirectNavigationMenu: React.FC = () => {
  const { state, dispatch } = usePortfolio();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const originatingTriggerRef = useRef<HTMLElement | null>(null);

  // Capture originating trigger element and handle focus entry/cleanup
  useEffect(() => {
    if (state.isDirectMenuOpen) {
      if (document.activeElement && document.activeElement !== document.body) {
        originatingTriggerRef.current = document.activeElement as HTMLElement;
      }

      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [state.isDirectMenuOpen]);

  // Trap focus and handle Escape
  useEffect(() => {
    if (!state.isDirectMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
        return;
      }

      if (e.key === 'Tab') {
        if (!drawerRef.current) return;
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !drawerRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !drawerRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.isDirectMenuOpen]);

  if (!state.isDirectMenuOpen) return null;

  const handleClose = () => {
    dispatch({ type: 'SET_DIRECT_MENU', payload: false });
    const original = originatingTriggerRef.current;
    const target = original?.isConnected ? original : document.getElementById('direct-portfolio-btn');
    if (target && typeof target.focus === 'function') {
      setTimeout(() => target.focus(), 0);
    }
  };

  const openExhibit = (event: React.MouseEvent<HTMLAnchorElement>, exhibitId: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dispatch({ type: 'SET_ACTIVE_EXHIBIT', payload: exhibitId });
  };

  const getBadgeClass = (status: EvidenceStatus, badgeLabel: string) => {
    if (badgeLabel === 'Evidence needed' || status === 'EVIDENCE_REQUIRED') {
      return styles.statusRequired;
    }
    if (status==='USER_CONFIRMED' || badgeLabel === 'Asset presence verified' || status === 'ASSET_PRESENCE_VERIFIED') {
      return styles.statusSetup;
    }
    return styles.statusVerified;
  };

  const sections = [
    { pillar: 1, heading: 'Gameplay, C++ systems & project workspaces' },
    { pillar: 2, heading: 'Technical art, rigging & animation' },
    { pillar: 3, heading: '3D asset & texturing pipelines' },
  ];

  return (
    <div
      className={styles.backdrop}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Direct Portfolio Index"
      id="direct-navigation-menu"
    >
      <div
        ref={drawerRef}
        className={styles.drawer}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>Direct Portfolio Index</h2>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            aria-label="Close Direct Portfolio Index"
          >
            ✕
          </button>
        </div>

        <div className={styles.content}>
          {/* Recruiter Overview & Fast Stats */}
          <div className={styles.recruiterHeader}>
            <div className={styles.recruiterStats}>
              <span className={styles.statPill}><strong>{EXHIBIT_INDEX.length}</strong> Technical breakdowns</span>
              <span className={styles.statPill}><strong>3</strong> Technical Pillars</span>
              <span className={styles.statPillHighlight}>Unity / Unreal Engine / Blender</span>
            </div>
            <p className={styles.recruiterSummary}>
              Open a game for its premise and evidence. Choose a technical breakdown for a specific mechanic or workflow.
            </p>
          </div>

          <nav className={styles.gameShowcases} aria-label="Game showcases">
            <h3>Game showcases</h3>
            <ul>
              {featuredProjects.map(project => {
                const path = gameShowcasePath(project.id);
                return path ? <li key={project.id}><a href={path}>{project.title}</a></li> : null;
              })}
            </ul>
          </nav>

          {sections.map(({ pillar, heading }) => (
            <section key={pillar} className={styles.section}>
              <h3 className={styles.pillarTag}>{heading}</h3>
              <div className={styles.caseList}>
                {EXHIBIT_INDEX.filter(exhibit => exhibit.pillarId === pillar).map(exhibit => {
                  return (
                    <article key={exhibit.id} className={styles.itemCard}>
                      <div className={styles.itemHeader}>
                        <h4 className={styles.itemTitle}>
                          <a className={styles.caseLink} href={projectPath(exhibit.id)}
                            onClick={event => openExhibit(event, exhibit.id)}>{exhibit.title}</a>
                        </h4>
                        <div className={styles.itemBadges}>
                          <span className={styles.engineBadge}>{exhibit.shortId}</span>
                          <span className={getBadgeClass(exhibit.evidenceStatus, exhibit.badgeLabel)}>
                            {exhibit.badgeLabel}
                          </span>
                        </div>
                      </div>
                      <p className={styles.itemDesc}>{exhibit.summary}</p>
                      <span className={styles.actionHint} aria-hidden="true">Open case study →</span>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}

        </div>
      </div>
    </div>
  );
};

export default DirectNavigationMenu;
