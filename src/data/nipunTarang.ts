import type { ExhibitData } from '../types/portfolio';

export const NIPUN_TARANG: ExhibitData = {
  id: 'EX-NT-LEARNING',
  shortId: 'NT / 01',
  title: 'NIPUN Tarang: Marathi Learning Games',
  shortTitle: 'NIPUN Tarang',
  subtitle: 'Client project · Unity gameplay, Marathi UI, and reusable prefabs',
  category: 'Educational Gameplay & UI Systems',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Client work · schematic',
  role: 'Unity gameplay programming and UI implementation',
  engine: 'Unity 6',
  tools: ['Unity', 'C#', 'uGUI', 'TextMesh Pro'],
  summary: 'Flying Math turns arithmetic answers into a bird’s progress past obstacles. Shabd Machine asks players to build Marathi words from letter tiles. I contributed Unity gameplay programming, Marathi UI integration, and prefab and asset organization.',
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
      desc: 'In the reviewed build, image and word prompts guide the activity, with a saved checkpoint and a way to retry missed words. Separate home, instructions, play, and result prefabs let each screen layout be edited independently.',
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
  boundaryDescription: 'This case covers Unity implementation, not a public release or a claim about learning outcomes or cross-device performance. The résumé’s Android preview and EditMode checks apply to the Flying Math milestone.',
  provenanceNote: 'The portfolio illustration is a schematic, not a gameplay screenshot. Client source, artwork, recordings, and builds are not included.',
  authorshipStatus: 'Ashish Ranjan contributed Unity gameplay programming, Marathi UI integration, and prefab and asset organization to the client project.',
  mediaPlaceholders: [],
};
