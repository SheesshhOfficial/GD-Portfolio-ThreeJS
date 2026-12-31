const playbackPositions = new WeakMap();

export function rememberVideoPosition(video, seconds) {
  playbackPositions.set(video, seconds);
}

export function addVideoRecovery(video) {
  if (!video.hasAttribute('tabindex')) video.tabIndex = 0;
  const panel = document.createElement('div');
  panel.className = 'media-recovery';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Retry playback';
  retry.hidden = true;
  panel.append(status, retry);
  video.after(panel);

  let trying = false;
  let recoveryTimer;
  const failed = () => {
    clearTimeout(recoveryTimer);
    trying = false;
    retry.removeAttribute('aria-disabled');
    status.textContent = 'The embedded video couldn’t start. Retry or use the direct MP4 link.';
    retry.hidden = false;
  };
  video.addEventListener('error', failed);
  // With a <source>, a failed request can leave video.error unset.
  for (const source of video.querySelectorAll('source')) source.addEventListener('error', failed);
  video.addEventListener('timeupdate', () => {
    if (video.readyState > 0) rememberVideoPosition(video, video.currentTime);
  });
  video.addEventListener('playing', () => {
    clearTimeout(recoveryTimer);
    trying = false;
    retry.removeAttribute('aria-disabled');
    status.textContent = '';
    if (document.activeElement === retry) video.focus({ preventScroll: true });
    retry.hidden = true;
  });

  retry.addEventListener('click', () => {
    if (trying) return;
    trying = true;
    retry.setAttribute('aria-disabled', 'true');
    status.textContent = 'Retrying embedded playback…';
    const position = playbackPositions.get(video) ?? video.currentTime;
    recoveryTimer = setTimeout(failed, 12000);
    video.load();
    try {
      video.currentTime = position;
    } catch {
      video.addEventListener('loadedmetadata', () => { video.currentTime = position; }, { once: true });
    }
    video.play().catch(failed);
  });
}
