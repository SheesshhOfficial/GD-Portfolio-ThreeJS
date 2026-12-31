import { addVideoRecovery, rememberVideoPosition } from '/portfolio-media/media-recovery.js';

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
    rememberVideoPosition(trailer, seconds);
    event.preventDefault();
    trailer.scrollIntoView({ block: 'nearest' });
    trailer.focus({ preventScroll: true });
    trailer.play().catch(() => { /* Native playback controls remain available. */ });
  });
});

const players = [...document.querySelectorAll('main video')];
players.forEach((player) => {
  addVideoRecovery(player);
  player.addEventListener('play', () => {
    for (const other of players) {
      if (other !== player && !other.paused) other.pause();
    }
  });
});

const optionalClips = document.querySelector('.extra-media');
optionalClips?.addEventListener('toggle', () => {
  if (optionalClips.open) return;
  for (const player of optionalClips.querySelectorAll('video')) {
    if (!player.paused) player.pause();
  }
});
