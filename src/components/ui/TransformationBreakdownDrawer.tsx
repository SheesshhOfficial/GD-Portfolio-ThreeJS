import React, { useLayoutEffect, useRef } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { EXHIBITS_MAP, EXHIBIT_TRANSFORM } from '../../data/exhibits';
import { BlueprintFlowDiagram } from '../diagrams/BlueprintFlowDiagram';
import {
  DecoySpawnFlowDiagram,
  CombatTraceFlowDiagram,
  AudioVoipDiagram,
  RoundLifecycleDiagram,
  EmotesLeaderPoseDiagram,
} from '../diagrams/SystemsDiagrams';
import {
  IKRetargeterDiagram,
  RagdollPhysicsDiagram,
  HardSurfaceSubmissionDiagram,
  UVTexturingSubmissionDiagram,
} from '../diagrams/TechArtDiagrams';
import { TransformStoryboardSvg } from '../diagrams/MediaStoryboardDiagrams';
import { EvidenceStatus } from '../../types/portfolio';
import styles from './TransformationBreakdownDrawer.module.css';

interface TransformationBreakdownDrawerProps {
  originatingButtonRef?: React.RefObject<HTMLElement | null>;
}

export const TransformationBreakdownDrawer: React.FC<TransformationBreakdownDrawerProps> = ({
  originatingButtonRef,
}) => {
  const { state, dispatch } = usePortfolio();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const cachedTriggerRef = useRef<HTMLElement | null>(null);

  const exhibit = state.activeExhibitId ? EXHIBITS_MAP[state.activeExhibitId] || EXHIBIT_TRANSFORM : EXHIBIT_TRANSFORM;

  useLayoutEffect(() => {
    if (state.isBreakdownOpen) {
      if (document.activeElement && document.activeElement !== document.body) {
        cachedTriggerRef.current = document.activeElement as HTMLElement;
      }
      closeButtonRef.current?.focus({ preventScroll: true });
    }
  }, [state.isBreakdownOpen]);

  useLayoutEffect(() => {
    if (!state.isBreakdownOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        e.stopPropagation();
        handleClose();
        return;
      }

      if (e.key === 'Tab') {
        if (!drawerRef.current) return;
        const focusable = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
        )).filter(element => element.getClientRects().length > 0 && !element.closest('[inert]'));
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
  }, [state.isBreakdownOpen]);

  if (!state.isBreakdownOpen) return null;

  const handleClose = () => {
    dispatch({ type: 'SET_BREAKDOWN_OPEN', payload: false });
    const inspectBtn =
      document.getElementById('inspect-transform-btn') ||
      document.getElementById('inspect-architecture-btn');
    const target =
      originatingButtonRef?.current && originatingButtonRef.current !== document.body
        ? originatingButtonRef.current
        : inspectBtn ||
          (cachedTriggerRef.current && cachedTriggerRef.current !== document.body
            ? cachedTriggerRef.current
            : null);
    if (target && typeof target.focus === 'function') {
      requestAnimationFrame(() => { if (target.isConnected) target.focus(); });
    }
  };

  const getStatusBadgeClass = (status: EvidenceStatus, badgeLabel: string) => {
    if (badgeLabel === 'Evidence needed' || status === 'EVIDENCE_REQUIRED') {
      return styles.statusRequired;
    }
    if (status==='USER_CONFIRMED' || badgeLabel === 'Asset presence verified' || status === 'ASSET_PRESENCE_VERIFIED') {
      return styles.statusSetup;
    }
    return styles.statusVerified;
  };

  const getStatusBadgeText = (status: EvidenceStatus, badgeLabel: string) => {
    if (status === 'EVIDENCE_REQUIRED' || badgeLabel === 'Evidence needed') {
      return 'Evidence needed';
    }
    if (status === 'ASSET_PRESENCE_VERIFIED' || badgeLabel === 'Asset presence verified') {
      return 'Asset presence verified';
    }
    return badgeLabel;
  };

  const isEvidenceRequired = exhibit.evidenceStatus === 'EVIDENCE_REQUIRED';

  return (
    <div
      id="transformation-breakdown-drawer"
      className={styles.backdrop}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${exhibit.title} Architecture Deep Dive`}
    >
      <div
        ref={drawerRef}
        className={styles.drawer}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <div className={styles.idBadgeRow}>
              <span className={styles.idBadge}>{exhibit.shortId}</span>
              <span className={getStatusBadgeClass(exhibit.evidenceStatus, exhibit.badgeLabel)}>
                {getStatusBadgeText(exhibit.evidenceStatus, exhibit.badgeLabel)}
              </span>
            </div>
            <h2 className={styles.title}>{exhibit.title}</h2>
            <p className={styles.subtitle}>{exhibit.subtitle}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            aria-label="Close Architecture Breakdown Drawer"
          >
            ✕
          </button>
        </div>

        <div className={styles.content} tabIndex={0} role="region" aria-label="Technical breakdown details">
          {/* Section 1: Inspected Implementation Steps or Submission Specifications */}
          <section className={styles.section}>
            <h3 className={styles.sectionHeading}>
              {isEvidenceRequired ? '1. Technical Standards & Submission Criteria' : exhibit.evidenceStatus==='USER_CONFIRMED'?'1. Project Snapshot & Capture Plan':exhibit.pillarId === 2 ? '1. Asset Inspection Checklist' : '1. Inspected Implementation Steps'}
            </h3>
            <p className={styles.stepDesc}>
              {isEvidenceRequired
                ? 'Required specifications for model authoring, topology, units, and media capture before this exhibit can be reviewed:'
                : exhibit.pillarId === 2
                ? 'Asset files are present. The following editor checks are still needed to verify their setup and motion quality:'
                : exhibit.evidenceStatus==='USER_CONFIRMED'?'Project descriptors and file structure were inspected. Gameplay and contribution evidence remain pending:':'Blueprint connectivity or C++ source paths were inspected. Runtime results and authorship are separate checks:'}
            </p>

            {/* Candidate Submission Checklist for Evidence Required Exhibits */}
            {isEvidenceRequired && exhibit.submissionRequirements && (
              <div className={styles.checklistCard}>
                <div className={styles.checklistHeading}>Candidate Submission Deliverables Checklist:</div>
                <ul className={styles.checklistList}>
                  {exhibit.submissionRequirements.map((req, rIdx) => (
                    <li key={rIdx} className={styles.checklistItem}>
                      <span className={styles.checklistIcon}>◻</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className={styles.stepGrid}>
              {exhibit.steps.map((step, idx) => (
                <div key={idx} className={styles.stepCard}>
                  <div className={styles.stepHeader}>
                    <h4 className={styles.stepTitle}>{step.title}</h4>
                    <span className={step.tag.includes('Evidence') ? styles.statusRequired : styles.stepTag}>
                      {step.tag}
                    </span>
                  </div>
                  <p className={styles.stepDesc}>{step.desc}</p>
                  <div className={styles.codeSnippet}>{step.codeSnippet}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 2: Interactive Vector Graph / Pipeline Diagram */}
          <section className={styles.section}>
            <h3 className={styles.sectionHeading}>
              {isEvidenceRequired
                ? '2. Pipeline Standards & Asset Specification Flow'
                : exhibit.pillarId === 2
                ? '2. Asset Setup & Rig Hierarchy Flow'
                : '2. System Graph Execution Flow'}
            </h3>
            <p className={styles.stepDesc}>
              {isEvidenceRequired
                ? 'Vector schematic illustrating the authoring criteria, conversion steps, and deliverables required for this pipeline:'
                : exhibit.pillarId === 2
                ? 'An inspection checklist for the available assets. Internal rig configuration and animation results remain unverified:'
                : exhibit.evidenceStatus==='USER_CONFIRMED'?'Capture the corresponding Blueprint or editor setup before adding a system diagram.':'Schematic outline of inspected logic. This is portfolio explanation, not an Unreal graph screenshot:'}
            </p>
            {exhibit.id.startsWith('EX-PG-')&&<ol className={styles.sourceFlow} aria-label="Inspected C++ source outline">{exhibit.steps.map(step=><li key={step.title}>{step.title}</li>)}</ol>}
            {exhibit.shortId === 'EX-PH-TRANSFORM' && <BlueprintFlowDiagram />}
            {exhibit.shortId === 'EX-PH-DECOY' && <DecoySpawnFlowDiagram />}
            {exhibit.shortId === 'EX-PH-COMBAT' && <CombatTraceFlowDiagram />}
            {exhibit.shortId === 'EX-PH-AUDIO' && <AudioVoipDiagram />}
            {(exhibit.shortId === 'EX-PH-LIFECYCLE' || exhibit.shortId === 'EX-PH-ROUND') && <RoundLifecycleDiagram />}
            {(exhibit.shortId === 'EX-PH-CUSTOMIZATION' || exhibit.shortId === 'EX-PH-EMOTES') && <EmotesLeaderPoseDiagram />}
            {exhibit.shortId === 'EX-TA-IKRETARGET' && <IKRetargeterDiagram />}
            {exhibit.shortId === 'EX-TA-RAGDOLL' && <RagdollPhysicsDiagram />}
            {exhibit.shortId === 'EX-3D-ASSET-01' && <HardSurfaceSubmissionDiagram />}
            {exhibit.shortId === 'EX-3D-TEXTURING' && <UVTexturingSubmissionDiagram />}
          </section>

          {/* Section 3: Technical Boundary & Unverified Claims Disclosure */}
          <section className={styles.section}>
            <h3 className={styles.sectionHeading}>
              {isEvidenceRequired
                ? '3. Candidate Submission Boundary: Asset Selection Pending'
                : '3. Technical Boundaries & Unverified Claims Disclosure'}
            </h3>
            <div className={styles.boundaryCard}>
              <div className={styles.boundaryHeader}>
                <span>⚠️ {exhibit.boundaryTitle}</span>
              </div>
              {exhibit.boundaryFormula && (
                <div className={styles.boundaryFormula}>{exhibit.boundaryFormula}</div>
              )}
              <p className={styles.boundaryText}>{exhibit.boundaryDescription}</p>
            </div>
          </section>

          {/* Section 4: Capture Viewport & Verification Requirements */}
          <section className={styles.section}>
            <h3 className={styles.sectionHeading}>
              {isEvidenceRequired
                ? '4. Verification Deliverables & Acceptance Checklist'
                : '4. Capture Prerequisite & Media Viewport'}
            </h3>
            <p className={styles.stepDesc}>
              {isEvidenceRequired
                ? 'Evidence deliverables required from Ashish Ranjan to verify and publish this 3D pipeline exhibit:'
                : exhibit.pillarId === 2
                ? 'Editor capture criteria required to record viewport demonstration and inspect asset configuration:'
                : 'Verified capture criteria required to transition this system from VERIFIED_IMPLEMENTATION to RUNTIME_VERIFIED:'}
            </p>
            {exhibit.shortId === 'EX-PH-TRANSFORM' ? (
              <TransformStoryboardSvg />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                {exhibit.mediaPlaceholders.map((media) => (
                  <div
                    key={media.id}
                    style={{
                      background: 'rgba(10, 14, 20, 0.75)',
                      border: isEvidenceRequired
                        ? '1px dashed rgba(245, 158, 11, 0.4)'
                        : '1px dashed rgba(56, 189, 248, 0.4)',
                      borderRadius: '6px',
                      padding: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: isEvidenceRequired ? '#fbbf24' : '#f59e0b',
                        }}
                      >
                        {isEvidenceRequired ? 'REQUIRED SUBMISSION' : 'PREREQUISITE'}: {media.id} ({media.duration})
                      </span>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontFamily: 'monospace',
                          color: isEvidenceRequired ? '#fbbf24' : '#38bdf8',
                        }}
                      >
                        {media.requirement}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.8125rem', color: '#cbd5e1', margin: '0 0 0.5rem 0' }}>
                      {media.description}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0, fontStyle: 'italic' }}>
                      Target Proof: {media.whatCaptureProves}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 5: Provenance & Sourcing */}
          <section className={styles.section}>
            <h3 className={styles.sectionHeading}>5. Provenance &amp; Authorship</h3>
            <div className={styles.provenanceBox}>
              <p className={styles.provenanceText}>{exhibit.provenanceNote}</p>
            </div>
          </section>
        </div>

        <div className={styles.footer}>
          <button type="button" className={styles.backBtn} onClick={handleClose}>
            Back to Exhibit Card
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransformationBreakdownDrawer;
