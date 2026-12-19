import type { projectRoutes } from './projectRoutes';

type ProjectId = (typeof projectRoutes)[number]['id'];

export interface ProjectVideo {
  /** Lowercase name of the matching MP4 and WebP in public/portfolio-media/project-clips/. */
  slug: string;
  /** Describe the kind of recording, e.g. "Local co-op gameplay" or "Editor demonstration". */
  label: string;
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
    label: 'Procedural Dungeons: Unreal camera flyover',
    caption: 'A Sequencer camera moves over one locally generated layout in Unreal Engine 5.9, showing the room arrangement, door openings, and finishes. It is an engine render, not multiplayer gameplay or a test of overlap rejection.',
    width: 800,
    height: 450,
  },
  'EX-VP-GESTURE': {
    slug: 'visionplay',
    label: 'VisionPlay: recorded-input demo',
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
