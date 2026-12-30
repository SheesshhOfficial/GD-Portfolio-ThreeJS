const trailer = document.querySelector('#trailer video');

document.querySelectorAll('[data-trailer-time]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!trailer || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        !trailer.canPlayType('video/mp4')) return;
    const seconds = Number(link.dataset.trailerTime);
    if (!Number.isFinite(seconds)) return;
    try {
      trailer.currentTime = seconds;
    } catch {
      return;
    }
    event.preventDefault();
    trailer.scrollIntoView({ block: 'nearest' });
    trailer.focus({ preventScroll: true });
    trailer.play().catch(() => { /* Native playback controls remain available. */ });
  });
});
