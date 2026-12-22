import type { ExhibitData } from '../types/portfolio';

export const NIPUN_TARANG: ExhibitData = {
  id: 'EX-NT-LEARNING',
  shortId: 'NT / 01',
  title: 'NIPUN Tarang: Marathi Learning Games',
  shortTitle: 'NIPUN Tarang',
  subtitle: 'Flying Math and Shabd Machine, two Marathi learning games built in Unity.',
  category: 'Educational Gameplay & UI Systems',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Unity implementation reviewed',
  role: 'Unity gameplay programming and UI implementation',
  engine: 'Unity 6',
  tools: ['Unity', 'C#', 'uGUI', 'TextMesh Pro'],
  summary: 'Two learning games built around different interactions: solve arithmetic to help a bird pass stone obstacles in Flying Math, and rearrange Marathi letter tiles to make shorter words from a longer one in Shabd Machine.',
  steps: [
    {
      title: 'Flying Math: connect the story to the challenge',
      tag: 'Gameplay & narration',
      desc: 'A Marathi-narrated opening sets up the bird’s journey. The game has four campaign stages, with stage completion and a resume point saved on the device.',
      codeSnippet: '',
    },
    {
      title: 'Shabd Machine: build words with letter tiles',
      tag: 'Touch UI',
      desc: 'Image and word prompts guide players through 13 authored rounds, with a saved checkpoint and a way to retry missed words. The home, instructions, play, and results screens use separate prefabs so each layout can be edited independently.',
      codeSnippet: '',
    },
    {
      title: 'Build a reusable asset set',
      tag: 'Asset optimization',
      desc: 'Sprite sheets were split into reusable UI and gameplay pieces. Duplicate object artwork was consolidated, so rounds can reference the same sprite instead of keeping separate variants.',
      codeSnippet: '',
    },
  ],
  boundaryTitle: 'What this case study covers',
  boundaryDescription: 'This write-up describes the Unity implementation. It does not claim a public release, measured learning outcomes, or cross-device performance.',
  provenanceNote: 'The portfolio illustration is a schematic, not a gameplay screenshot. Client source, artwork, recordings, and builds are not included.',
  authorshipStatus: 'Ashish Ranjan contributed Unity gameplay programming, Marathi UI integration, and prefab and asset organization to the client project.',
  mediaPlaceholders: [],
};
