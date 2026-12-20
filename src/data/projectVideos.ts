import type { projectRoutes } from './projectRoutes';

type ProjectId = (typeof projectRoutes)[number]['id'];

export interface ProjectVideo {
  /** Lowercase name of the matching MP4 and WebP in public/portfolio-media/project-clips/. */
  slug: string;
  /** Describe the kind of recording, e.g. "Local co-op gameplay" or "Editor demonstration". */
  label: string;
  /** One short Gallery card line describing the recorded evidence, not the source audit. */
  shortCaption: string;
  /** Say what this particular build and recording show without broadening the case’s claims. */
  caption: string;
  width: number;
  height: number;
  /** Existing recording slots entirely covered by this clip. */
  covers?: readonly string[];
}

export const projectVideos: Partial<Record<ProjectId, ProjectVideo>> = {
  'EX-PG-DUNGEON': {
    slug: 'procedural-dungeons',
    label: 'Procedural Dungeons: same camera, different runs',
    shortCaption: 'Three local generations from one camera, then two other in-scene views.',
    caption: 'Three independent local generations from the same camera path, followed by lower-oblique and top-down views from separate Unreal Engine runs.',
    width: 800,
    height: 450,
  },
  'EX-PH-TRANSFORM': {
    slug: 'prop-disguise',
    label: 'Prop Hunt: cone-to-crate disguise',
    shortCaption: 'A traffic cone becomes a wooden crate in a local two-player test.',
    caption: 'One in-game input swaps a traffic cone for a textured wooden crate on the original map. Both local views matched, and the disguise count dropped from 10 to 9. Recorded from the host’s in-scene camera in Unreal Engine 5.9 during a two-player test on one PC. Pivot placement was not tested.',
    width: 768,
    height: 432,
  },
  'EX-PH-DECOY': {
    slug: 'decoy-placement',
    label: 'Prop Hunt: five decoys, then the limit',
    shortCaption: 'Five cone decoys settle; a sixth attempt does not add another.',
    caption: 'Traffic-cone decoys drop and settle in a two-player Unreal Engine 5.9 test on one PC. Both local worlds contained five decoys after a sixth placement attempt. Hunter destruction was not tested.',
    width: 768,
    height: 432,
  },
  'EX-TA-RAGDOLL': {
    slug: 'physics-ragdoll',
    label: 'Ragdoll: drop and settle',
    shortCaption: 'An isolated character drop and settle, recorded in-engine.',
    caption: 'A ground-level side camera shows a character dropping under gravity and settling on the ground. This isolated Unreal Engine 5.9 test uses the project’s existing StormTrooper physics asset. It is not gameplay or a Physics Asset Editor walkthrough.',
    width: 960,
    height: 540,
  },
  'EX-CLASS-PROJECT': {
    slug: 'level-experiments',
    label: 'Level & Interaction: approaching a coin',
    shortCaption: 'An in-scene camera follows the character toward a coin.',
    caption: 'An in-scene Unreal Engine 5.9 camera follows the character toward a coin in the original power-ups level. The local runtime briefly registered a score change from 0 to 1, but coin removal and score persistence were not verified.',
    width: 768,
    height: 432,
  },
  'EX-VP-GESTURE': {
    slug: 'visionplay',
    label: 'VisionPlay: recorded-input demo',
    shortCaption: 'The prototype scores a round using a replayed hand photo, not a live webcam.',
    caption: 'The native app recognizes scissors from a still hand photo, counts down, and scores one round. Uses the pretrained recognizer, not a live webcam or a trained custom model.',
    width: 1024,
    height: 640,
  },
};

export function projectVideoForId(id: string | null | undefined): ProjectVideo | undefined {
  return id && Object.hasOwn(projectVideos, id) ? projectVideos[id as ProjectId] : undefined;
}

export function projectClipPath(clip: ProjectVideo, extension: 'mp4' | 'webp'): string {
  return `/portfolio-media/project-clips/${clip.slug}.${extension}`;
}
