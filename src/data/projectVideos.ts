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
  /** True when the visitor should explicitly choose to play the stereo recording. */
  stereoAudio?: boolean;
  /** English captions describing the recording’s audible cues. */
  captions?: true;
  /** Put supplementary evidence below the existing case hero instead of replacing its art. */
  placement?: 'supporting';
  /** Serve a new lead pair without invalidating the original public media URLs. */
  assetRevision?: string;
  /** Preserve this clip's native picture shape and leave a well for controls. */
  nativeFrame?: true;
  /** Named seek points checked against the published recording. */
  chapters?: readonly { at: number; label: string }[];

}

export const projectVideos: Partial<Record<ProjectId, ProjectVideo>> = {
  'EX-UO-DEPOT': {
    slug: 'undead-overtime',
    label: 'Survival Yard: solo prototype',
    shortCaption: 'Supporting video: hit feedback and a camera switch in the separate solo prototype.',
    caption: 'This scripted native Unity capture shows hit feedback and a third-person to first-person camera switch in the original solo Survival Yard graybox. It is not footage of the co-op Depot mission and does not verify full waves, co-op, or mission progression.',
    width: 960,
    height: 660,
    placement: 'supporting',
  },
  'EX-PG-DUNGEON': {
    slug: 'procedural-dungeons',
    label: 'Procedural Dungeons: same camera, different runs',
    shortCaption: 'Three local generations from one camera, then two other in-scene views.',
    caption: 'Three independent local generations from the same camera path, followed by lower-oblique and top-down views from separate Unreal Engine runs.',
    width: 800,
    height: 450,
    chapters: [
      { at: 1, label: 'Layout 1 · same camera' },
      { at: 3, label: 'Layout 2 · same camera' },
      { at: 5, label: 'Layout 3 · same camera' },
      { at: 8, label: 'Lower oblique · another run' },
      { at: 11, label: 'Top down · another run' },
    ],
  },
  'EX-PG-SESSIONS': {
    slug: 'multiplayer-lobbies',
    assetRevision: 'local-sessions',
    label: 'Local multiplayer: replicated movement and Direct-IP rejoin',
    shortCaption: 'Two local Unreal tests: the guest sees the host move, then leaves and rejoins in a separate session.',
    caption: 'In the first local Unreal Engine 5.9 test, the guest sees the host move in the generated dungeon. In a separate local session, a continuous host view shows the guest leave and reconnect by Direct IP without regenerating the layout. The tests did not cover lobby menus, Steam, online matchmaking, restoring player progress or synchronizing every furnishing.',
    width: 560,
    height: 768,
    chapters: [
      { at: 1, label: 'Movement in both views · first test' },
      { at: 5, label: 'Two players connected · separate local test' },
      { at: 7, label: 'Guest has left' },
      { at: 10, label: 'Guest has rejoined' },
    ],
  },
  'EX-VR-PROJECT': {
    slug: 'vr-workspace',
    label: 'Desktop preview; headset interaction not tested',
    shortCaption: 'An in-engine desktop view of the supplied Emberlight Harvest environment.',
    caption: 'Environment: supplied Emberlight Harvest. In a desktop Unreal Engine 5.9 test, the project’s player controller possessed its XR pawn at the original PlayerStart. This footage comes from a separate in-engine scene camera, not the pawn or a headset. Headset and controller interaction were not tested.',
    width: 960,
    height: 540,
  },
  'EX-ZT-PROJECT': {
    slug: 'zombie-tomb',
    label: 'Native locomotion prototype',
    shortCaption: 'The original player character moves and stops in the prototype blockout.',
    caption: 'A separate in-engine camera records the original player character moving through a short movement test in the playable blockout. This clip shows locomotion only, not aiming, enemies, combat, or a finished game.',
    width: 768,
    height: 432,
  },
  'EX-PH-TRANSFORM': {
    slug: 'prop-disguise',
    label: 'Prop Hunt: crate and pottery disguises',
    shortCaption: 'Two in-scene takes show a traffic cone becoming a wooden crate or a pottery jug.',
    caption: 'Two in-scene Unreal Engine 5.9 takes show a traffic cone change into a textured wooden crate and, in a separate take, into a pottery jug. In the crate test on one PC, both local player views matched and the disguise count dropped from 10 to 9. The jug take shows the visible swap only. Pivot placement and separate-PC play were not tested.',
    width: 768,
    height: 432,
  },
  'EX-PH-DECOY': {
    slug: 'decoy-placement',
    label: 'Prop Hunt: cone and crate decoys',
    shortCaption: 'Traffic-cone decoys settle in one take; a wooden crate decoy drops in another.',
    caption: 'Two in-scene Unreal Engine 5.9 takes show traffic-cone decoys and a wooden crate decoy dropping into place. In the cone test on one PC, both local player worlds still contained five decoys after a sixth placement attempt. The crate take shows placement only. Hunter destruction was not tested.',
    width: 768,
    height: 432,
  },
  'EX-PH-COMBAT': {
    slug: 'hunter-combat',
    label: 'Native Hunter firing effect',
    shortCaption: 'One firing input triggers the Hunter’s original muzzle flash.',
    caption: 'An in-engine host camera shows the original Prop Hunt Hunter in an aiming stance and one brief muzzle flash. This is a firing-effect test only, not evidence of a hit, damage, or a full networked combat sequence.',
    width: 704,
    height: 396,
  },
  'EX-PH-AUDIO': {
    slug: 'spatial-audio',
    label: 'Spatial taunt: direction and distance',
    shortCaption: 'An offline stereo test compares left and right, then near and far.',
    caption: 'Headphones make this isolated Unreal Engine 5.9 test easier to hear. The original taunt was about 6.7 dB louder in the corresponding stereo channel when placed left or right at 7.06 m. Centered at 7.06 m, it was about 31.1 dB louder than at 25.60 m. The labels and meters summarize the measured audio. This is not live gameplay or evidence of cooldowns, voice chat, or in-match behavior.',
    width: 960,
    height: 540,
    stereoAudio: true,
    captions: true,
    chapters: [
      { at: 0, label: 'Left · 7.06 m' },
      { at: 3, label: 'Right · 7.06 m' },
      { at: 6, label: 'Near · centered at 7.06 m' },
      { at: 8, label: 'Far · centered at 25.60 m' },
    ],
  },
  'EX-PH-LIFECYCLE': {
    slug: 'round-lifecycle',
    assetRevision: 'opening-reset',
    label: 'Round opening and timer reset: two local tests',
    shortCaption: 'Two separate native tests show stock role assignment and an observed timer reset.',
    caption: 'In one same-machine test, starting a round assigned hunter and prop roles; both timers went from 5:30 to 5:26. In a separate run, both timers reached 0:00, Map1 reloaded, and both reset to 5:30. Timer values come from runtime logs and are added as text, not captured HUD. This edit does not show a full continuous match, a kill feed, or a winner.',
    width: 560,
    height: 768,
    chapters: [
      { at: 2, label: 'Roles assigned · host and client views' },
      { at: 5, label: 'Final seconds · separate local run' },
      { at: 8, label: 'Map reset · values from runtime logs' },
    ],
  },
  'EX-PH-CUSTOMIZATION': {
    slug: 'modular-characters',
    label: 'Prop Hunt: native wardrobe options',
    shortCaption: 'Two assembled costumes from the project, shown from an in-engine camera.',
    caption: 'A native Unreal Engine 5.9 camera compares two assembled looks on the project’s existing Blueprint characters in a fixed reference pose. It does not show gameplay, live outfit changes, or emote replication, and makes no claim about mesh or animation authorship.',
    width: 960,
    height: 540,
  },
  'EX-TA-IKRETARGET': {
    slug: 'ik-retargeting',
    label: 'IK retargeting: source jog and baked target',
    shortCaption: 'The original jog and its baked retarget play side by side.',
    caption: 'UE 5.9 capture-copy retarget test. The original jog plays on the blue source rig; the silver target plays its baked retarget. The comparison uses technical shading to make the two rigs easy to tell apart. The retarget setup was adjusted only in the capture copy; this does not verify the unchanged project asset, the full chain-mapping workflow, or authorship.',
    width: 960,
    height: 540,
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
    label: 'Level & Interaction: two views of a coin approach',
    shortCaption: 'A wide shot shows the route; a closer curbside take shows the character approach a coin.',
    caption: 'Two in-scene takes from the original Unreal Engine 5.9 power-ups level show the approach from wide and close curbside angles. One local runtime test briefly registered a score change from 0 to 1, but coin removal and score persistence were not verified.',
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
  'EX-3D-ASSET-01': {
    slug: 'hard-surface-modeling',
    label: 'Telephone Booth: shaded model and export topology',
    shortCaption: 'Ashish’s Blender telephone booth turns alongside the wireframe of its export mesh.',
    caption: 'A native Blender turntable compares Ashish Ranjan’s original Telephone Booth model in its four source materials with the wireframe of its export mesh. The source is 2.50 m tall; the mesh has 444 vertices, 744 edges, and 366 faces, including 360 quads. This preview does not verify the full modifier workflow, LODs, or export performance.',
    width: 1120,
    height: 630,
  },
  'EX-3D-TEXTURING': {
    slug: 'uv-pbr-texturing',
    label: 'Folded Fan: source UV layout and base color',
    shortCaption: 'A Blender comparison of the original shaded prop, its UV layout, and its packed base-color image.',
    caption: 'Ashish Ranjan’s original Folded Fan prop is shown shaded, beside its 0–1 UV layout (316 mesh-loop UV coordinates) and matching packed 1536 × 1024 base-color image. Roughness 0.50 and metallic 0.00 are material values, not image maps. Normal, roughness and metallic maps, texel density, and engine setup were not verified.',
    width: 1120,
    height: 630,
  },
};

export const supplementalProjectVideos: Partial<Record<ProjectId, ProjectVideo>> = {
  'EX-PH-TRANSFORM': {
    slug: 'prop-disguise-textured-swaps',
    label: 'Textured prop swaps',
    shortCaption: 'Two separate local Unreal takes show a Moroccan vase and an Egyptian sarcophagus.',
    caption: 'Two separate local Unreal Engine 5.9 gameplay takes show a traffic cone changing into a blue Moroccan vase and an Egyptian sarcophagus. These views show the swaps only; this clip does not verify cross-client behavior or collision.',
    width: 560,
    height: 520,
    nativeFrame: true,
  },
};

export function supplementalProjectVideoForId(id: string | null | undefined): ProjectVideo | undefined {
  return id && Object.hasOwn(supplementalProjectVideos, id) ? supplementalProjectVideos[id as ProjectId] : undefined;
}

export function projectVideoForId(id: string | null | undefined): ProjectVideo | undefined {
  return id && Object.hasOwn(projectVideos, id) ? projectVideos[id as ProjectId] : undefined;
}

export function projectClipPath(clip: ProjectVideo, extension: 'mp4' | 'webp' | 'en.vtt'): string {
  const revision = clip.assetRevision ? `-${clip.assetRevision}` : '';
  return `/portfolio-media/project-clips/${clip.slug}${revision}.${extension}`;
}

export function formatClipTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
