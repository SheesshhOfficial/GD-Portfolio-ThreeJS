import { useId, useLayoutEffect } from 'react';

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
