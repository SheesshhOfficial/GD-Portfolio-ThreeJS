import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { projectClipPath, type ProjectVideo as ProjectVideoData } from '../../data/projectVideos';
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
  const playLabel = clip.stereoAudio ? 'Play with stereo audio' : 'Play project video';
  const playAccessibleLabel = clip.stereoAudio ? 'Play with stereo audio' : 'Play video';
  useLayoutEffect(() => {
    if (loaded) player.current?.focus({ preventScroll: true });
    else if (hasError) playButton.current?.focus({ preventScroll: true });
  }, [loaded, hasError]);

  const play = () => {
    const video = player.current;
    if (!video) return;
    setHasError(false);
    setLoaded(true);
    // Assign no media URL until a user actually interacts. Stay in the gesture
    // handler for play() so browsers do not treat it as unsolicited playback.
    video.src = source;
    void video.play().catch(() => {
      // If playing is disallowed, native controls remain available.
    });
  };
  useImperativeHandle(ref, () => ({
    playOrFocus: () => {
      if (loaded) player.current?.focus({ preventScroll: true });
      else play();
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
        <button ref={playButton} type="button" onClick={play} aria-label={`${playAccessibleLabel}: ${clip.label}`}>
          <span aria-hidden="true">▶</span> {hasError && !clip.stereoAudio ? 'Try playing again' : playLabel}
        </button>
      </>}
      <video ref={player} hidden={!loaded} controls playsInline preload="none"
        width={clip.width} height={clip.height} tabIndex={0} aria-label={clip.label} aria-describedby={projectVideoCaption} onError={fail} />
    </div>
    <figcaption><strong>{clip.label}</strong><span id={projectVideoCaption}>{clip.caption}</span>
      {hasError && <p role="status">The embedded player could not open this clip. <a href={source}>{clip.stereoAudio ? 'Open the MP4 with stereo audio' : 'Open the MP4 directly'}</a>.</p>}
    </figcaption>
  </figure>;
}
