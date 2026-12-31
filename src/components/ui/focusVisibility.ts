import type { FocusEvent } from 'react';

/** A browser can reveal focus at the edge of a scroller, underneath its sticky controls. */
export function revealKeyboardFocus(event: FocusEvent<HTMLElement>, sticky?: HTMLElement | null) {
  const target = event.target;
  const scroller = event.currentTarget;
  if (!(target instanceof HTMLElement) || target === scroller || sticky?.contains(target) ||
      !target.matches(':focus-visible')) return;
  requestAnimationFrame(() => {
    if (document.activeElement !== target || !scroller.contains(target)) return;
    const start = scroller.getBoundingClientRect().top;
    const visibleTop = sticky
      ? Math.max(start, sticky.getBoundingClientRect().bottom) + 8
      : start + (parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0);
    const { top, bottom } = target.getBoundingClientRect();
    if (top < visibleTop && bottom <= visibleTop) scroller.scrollTop += top - visibleTop;
  });
}
