import type { ExhibitData } from '../types/portfolio';

const repository = 'https://github.com/SheesshhOfficial/Undead-Overtime';
const testedRevision = 'a0630500599742cb3a4d64ebda7a6719815ba28d';
const evidenceRevision = '93f0d9f50e14db01e25837fa6ef4eb37622b497c';

export const UNDEAD_OVERTIME: ExhibitData = {
  id: 'EX-UO-DEPOT',
  shortId: 'EX-UO-DEPOT',
  title: 'Undead Overtime: Co-op Depot Prototype',
  shortTitle: 'Undead Overtime',
  subtitle: 'Unity 6 · host-owned mission state · tested on two Windows processes on one PC',
  category: 'Multiplayer Gameplay & Systems',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Same-PC mission test',
  role: 'Gameplay systems development',
  engine: 'Unity 6',
  tools: ['C#', 'Netcode for GameObjects', 'Unity Input System', 'EditMode', 'PlayMode'],
  summary: 'In the Depot prototype, players restore power, survive three waves, and reach extraction. The host owns mission progression, and a connected downed player must be revived before the team can extract. The pinned acceptance notes document the co-op mission; the video shows the related solo Survival Yard only.',
  steps: [
    { title: 'One owner for mission state', tag: 'Network architecture', desc: 'Players submit actions, while the host owns wave progression, downing, gates and round outcome.', codeSnippet: '' },
    { title: 'Make extraction a team decision', tag: 'Gameplay rules', desc: 'A connected player who is downed must be revived before the team can extract. In the pinned host-rule test, each member could block extraction by remaining outside. Teams of 1 to 10 were modeled without network clients.', codeSnippet: '' },
    { title: 'Exercise the playable slice', tag: 'Verification', desc: 'The accepted depot baseline passed 383 EditMode and 112 PlayMode tests, built on Windows, and ran range and mission checks with two processes on a single PC. A guest rejoined in the lobby, then activated power and passed the reload check in round two. The test did not complete a second full mission.', codeSnippet: '' },
  ],
  boundaryTitle: 'Scope of native verification',
  boundaryDescription: 'Native acceptance at revision a063050 recorded 383 EditMode and 112 PlayMode passes, plus range and mission checks with two Windows processes on one PC. That does not establish separate-PC LAN, ten-player scale, production visuals, or performance.',
  authorshipStatus: 'Ashish’s documented gameplay work covers host-owned mission progression and team extraction rules.',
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
    { label: 'Read the simulated team-size extraction test', href: `${repository}/blob/${testedRevision}/Assets/UndeadOvertime/Tests/CoreEditMode/HostMissionTeamSizeTests.cs#L18-L43` },
    { label: 'Read the lobby return and rejoin test sequence', href: `${repository}/blob/${testedRevision}/Documentation/MISSION_LIFECYCLE.md#extended-mission-smoke` },
    { label: 'Read native acceptance notes', href: `${repository}/blob/${evidenceRevision}/Documentation/NATIVE_ACCEPTANCE_A063050.md#automated-acceptance` },
    { label: 'View project repository', href: repository },
  ],
};
