import { addVideoRecovery, rememberVideoPosition } from './media-recovery.js';

const players = [...document.querySelectorAll('.case-recording video')];

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest('a[data-case-time]') : null;
  const video = link?.closest('.case-recording')?.querySelector('video');
  const time = Number(link?.dataset.caseTime);
  if (!video?.canPlayType('video/mp4') || !Number.isFinite(time) || time < 0) return;
  try {
    video.currentTime = time;
  } catch {
    return; // Keep the original MP4 link if the embedded player cannot seek.
  }
  rememberVideoPosition(video, time);
  event.preventDefault();
  video.scrollIntoView({ block: 'nearest' });
  video.focus({ preventScroll: true });
  video.play().catch(() => { /* The native controls and direct link stay available. */ });
});

for (const player of players) {
  addVideoRecovery(player);
  player.addEventListener('play', () => {
    for (const other of players) {
      if (other !== player && !other.paused) other.pause();
    }
  });
}
