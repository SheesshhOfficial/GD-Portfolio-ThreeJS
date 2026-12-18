import type { ExhibitData } from '../types/portfolio';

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
  summary: 'Restore power, survive three waves, and bring the group to extraction. The key design choice is to let the host decide the mission state so that every peer follows the same round, even when a player is downed or reconnects.',
  steps: [
    { title: 'One owner for mission state', tag: 'Network architecture', desc: 'Players submit actions, while the host owns wave progression, downing, gates and round outcome.', codeSnippet: '' },
    { title: 'Make extraction a team decision', tag: 'Gameplay rules', desc: 'A downed teammate is not counted as extracted until the team resolves their state. The loop has an explicit round reset for another attempt.', codeSnippet: '' },
    { title: 'Exercise the playable slice', tag: 'Verification', desc: 'The accepted depot baseline passed 383 EditMode and 112 PlayMode tests, built on Windows, and ran range and mission checks with two processes on a single PC.', codeSnippet: '' },
  ],
  boundaryTitle: 'Scope of native verification',
  boundaryDescription: 'The documented native acceptance applies to revision a063050. It does not establish separate-PC LAN, ten-player scale, production visuals or performance. The larger city concept is not part of this delivered prototype.',
  authorshipStatus: 'Gameplay and systems work documented in Ashish’s game-development résumé.',
  provenanceNote: 'The linked repository and acceptance notes distinguish the tested depot baseline from later changes and temporary prototype assets.',
  mediaPlaceholders: [],
  evidenceLinks: [
    { label: 'View Unity source', href: 'https://github.com/SheesshhOfficial/Undead-Overtime' },
    { label: 'Read native acceptance notes', href: 'https://github.com/SheesshhOfficial/Undead-Overtime/blob/main/Documentation/NATIVE_ACCEPTANCE_A063050.md' },
  ],
};
