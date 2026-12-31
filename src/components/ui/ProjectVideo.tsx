import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { formatClipTime, projectClipPath, type ProjectVideo as ProjectVideoData } from '../../data/projectVideos';
import styles from './ExhibitCard.module.css';

export interface ProjectVideoHandle {
  playOrFocus: () => void;
}

export function ProjectVideo({ clip, ref }: { clip: ProjectVideoData; ref?: Ref<ProjectVideoHandle> }) {
  const projectVideoCaption = useId();
  const player = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const source = projectClipPath(clip, 'mp4');
  const poster = projectClipPath(clip, 'webp');
  const frameAtNativeAspect = clip.nativeFrame || clip.width < clip.height;
  useLayoutEffect(() => {
    const video = player.current;
    return () => { if (video && !video.paused) video.pause(); };
  }, []);

  const playLabel = hasError
    ? (clip.stereoAudio ? 'Retry with stereo audio' : 'Try playing again')
    : (clip.stereoAudio ? 'Play with stereo audio' : 'Play video');
  useLayoutEffect(() => {
    if (loaded) player.current?.focus({ preventScroll: true });
    else if (hasError) playButton.current?.focus({ preventScroll: true });
  }, [loaded, hasError]);

  const play = (start?: number) => {
    const video = player.current;
    if (!video) return;
    setHasError(false);
    setLoaded(true);
    // Assign no media URL until a user actually interacts. Stay in the gesture
    // handler for play() so browsers do not treat it as unsolicited playback.
    if (!loaded) video.src = source;
    if (start !== undefined) {
      try { video.currentTime = start; }
      catch { video.addEventListener('loadedmetadata', () => { video.currentTime = start; }, { once: true }); }
      requestAnimationFrame(() => {
        if (!video.isConnected) return;
        video.scrollIntoView({ block: 'nearest' });
        video.focus({ preventScroll: true });
      });
    }
    void video.play().catch(() => {
      // If playing is disallowed, native controls remain available.
    });
  };
  useImperativeHandle(ref, () => ({
    playOrFocus: () => {
      const video = player.current;
      if (!loaded) {
        play();
        return;
      }
      video?.focus({ preventScroll: true });
      // Repeated use of the Gallery's Watch link should resume a paused clip,
      // without assigning its source again or losing the current position.
      if (video?.paused) void video.play().catch(() => { /* Keep native controls available. */ });
    },
  }), [loaded, source]);

  const fail = () => {
    setLoaded(false);
    setHasError(true);
  };

  return <figure className={clip.nativeFrame ? `${styles.videoFigure} ${styles.supplementalFigure}` : styles.videoFigure}>
    <div className={frameAtNativeAspect ? `${styles.videoViewport} ${styles.portraitViewport}` : styles.videoViewport}
        style={frameAtNativeAspect ? { aspectRatio: `${clip.width} / ${clip.height}` } : undefined}>
      {!loaded && <>
        <img src={poster} alt="" width={clip.width} height={clip.height} decoding="async" />
        <button ref={playButton} type="button" onClick={() => play()} aria-label={`${playLabel}: ${clip.label}`}>
          <span aria-hidden="true">▶</span> {playLabel}
        </button>
      </>}
      <video ref={player} hidden={!loaded} controls playsInline preload="none"
        width={clip.width} height={clip.height} tabIndex={0} aria-label={clip.label} aria-describedby={projectVideoCaption} onError={fail}>
        {loaded && clip.captions && <track kind="captions" label="English" srcLang="en" src={projectClipPath(clip, 'en.vtt')} />}
      </video>
    </div>
    <figcaption><strong>{clip.label}</strong><span id={projectVideoCaption}>{clip.caption}</span>
      {!!clip.chapters?.length && <details className={styles.clipChapters}>
        <summary>Jump to a view</summary>
        <ol>{clip.chapters.map(chapter => <li key={chapter.at}><a href={`${source}#t=${chapter.at}`} onClick={event => {
          if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
              !player.current?.canPlayType('video/mp4')) return;
          event.preventDefault();
          play(chapter.at);
        }}><time dateTime={`PT${chapter.at}S`}>{formatClipTime(chapter.at)}</time> {chapter.label}</a></li>)}</ol>
      </details>}

      {hasError && <p role="status">The embedded player could not open this clip. <a href={source}>{clip.stereoAudio ? 'Open the MP4 with stereo audio' : 'Open the MP4 directly'}</a>.</p>}
    </figcaption>
  </figure>;
}
