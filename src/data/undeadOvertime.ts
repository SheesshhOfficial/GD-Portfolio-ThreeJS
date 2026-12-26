import type { ExhibitData } from '../types/portfolio';

const repository = 'https://github.com/SheesshhOfficial/Undead-Overtime';
const testedRevision = 'a0630500599742cb3a4d64ebda7a6719815ba28d';
const evidenceRevision = '93f0d9f50e14db01e25837fa6ef4eb37622b497c';

export const UNDEAD_OVERTIME: ExhibitData = {
  id: 'EX-UO-DEPOT',
  shortId: 'EX-UO-DEPOT',
  title: 'Undead Overtime: Co-op Depot Mission',
  shortTitle: 'Undead Overtime',
  subtitle: 'A Unity Windows prototype with host-authoritative gameplay and a complete depot mission loop.',
  category: 'Multiplayer Gameplay & Systems',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Windows prototype tested',
  role: 'Gameplay systems development',
  engine: 'Unity 6',
  tools: ['C#', 'Netcode for GameObjects', 'Unity Input System', 'EditMode', 'PlayMode'],
  summary: 'Restore power, survive three waves, and bring the group to extraction. The host owns progression so players share one mission state from power restoration to team extraction.',
  steps: [
    { title: 'One owner for mission state', tag: 'Network architecture', desc: 'Players submit actions, while the host owns wave progression, downing, gates and round outcome.', codeSnippet: '' },
    { title: 'Make extraction a team decision', tag: 'Gameplay rules', desc: 'A connected player who is downed must be revived before the team can extract. The loop has an explicit round reset for another attempt.', codeSnippet: '' },
    { title: 'Exercise the playable slice', tag: 'Verification', desc: 'The accepted depot baseline passed 383 EditMode and 112 PlayMode tests, built on Windows, and ran range and mission checks with two processes on a single PC.', codeSnippet: '' },
  ],
  boundaryTitle: 'Scope of native verification',
  boundaryDescription: 'The documented native acceptance applies to revision a063050. It does not establish separate-PC LAN, ten-player scale, production visuals or performance. The larger city concept is not part of this delivered prototype.',
  authorshipStatus: 'Gameplay and systems work documented in Ashish’s game-development résumé.',
  provenanceNote: 'The linked repository and acceptance notes distinguish the tested depot baseline from later changes and temporary prototype assets.',
  mediaPlaceholders: [
    {
      id: 'UO-DEPOT-MOTION',
      label: 'Co-op Depot mission footage',
      duration: 'Pending',
      requirement: 'RUNTIME_VERIFIED',
      description: 'A separate recording of the actual Depot mission is still needed, showing the power objective, wave defense, and team extraction.',
      whatCaptureProves: 'Documents the Depot mission itself, not the separate Survival Yard prototype.',
    },
  ],
  evidenceLinks: [
    { label: 'Read mission logic at the tested revision', href: `${repository}/blob/${testedRevision}/Assets/UndeadOvertime/Core/CoopMissionProgression.cs#L57-L92` },
    { label: 'Read native acceptance notes', href: `${repository}/blob/${evidenceRevision}/Documentation/NATIVE_ACCEPTANCE_A063050.md#automated-acceptance` },
    { label: 'View project repository', href: repository },
  ],
};
