import { Suspense, useId, useLayoutEffect, type ReactNode } from 'react';
import { ErrorBoundary } from '../common/ErrorBoundary';

export function usePendingDialogCancel(active: boolean, mountedId: string, onCancel: () => void) {
  useLayoutEffect(() => {
    if (!active) return;
    const cancelPending = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.getElementById(mountedId)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onCancel();
    };
    window.addEventListener('keydown', cancelPending);
    return () => window.removeEventListener('keydown', cancelPending);
  }, [active, mountedId, onCancel]);
}

export function PendingDialog({ title, onCancel }: { title: string; onCancel: () => void }) {
  const titleId = useId();
  return <div className="study-loading pending-panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
    <div className="pending-panel-card">
      <h2 id={titleId}>{title}</h2>
      <button type="button" onClick={onCancel} onKeyDown={event => {
        // The temporary modal has exactly one control.
        if (event.key === 'Tab') event.preventDefault();
      }} autoFocus>Cancel</button>
    </div>
  </div>;
}

export function LoadablePanel({ name, onClose, fallbackLink, showPending = true, children }: {
  name: string;
  onClose: () => void;
  fallbackLink: { href: string; label: string };
  showPending?: boolean;
  children: ReactNode;
}) {
  const heading = useId();
  const recovery = <div className="study-loading pending-panel" role="dialog" aria-modal="true" aria-labelledby={heading}>
    <div className="pending-panel-card" onKeyDown={event => {
      if (event.key !== 'Tab') return;
      const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('button,a[href]')];
      const first = controls[0], last = controls.at(-1);
      if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }}>
      <h2 id={heading}>Couldn’t open {name}</h2>
      <p>The interactive panel didn’t load. The text version is still available.</p>
      <div className="panel-recovery-actions">
        <button type="button" autoFocus onClick={onClose}>Close</button>
        <a href={fallbackLink.href}>{fallbackLink.label}</a>
      </div>
    </div>
  </div>;
  return <ErrorBoundary fallback={showPending ? recovery : null}>
    <Suspense fallback={showPending ? <PendingDialog title={`Opening ${name}…`} onCancel={onClose} /> : null}>
      {children}
    </Suspense>
  </ErrorBoundary>;
}
