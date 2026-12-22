import type { ExhibitData } from '../types/portfolio';

const source = 'https://github.com/SheesshhOfficial/VisionPlay_Project/blob/f1cba07ecb9f7e34f39e48e02363ad66671728be';

export const VISION_PLAY: ExhibitData = {
  id: 'EX-VP-GESTURE',
  shortId: 'VP / 01',
  title: 'VisionPlay: Webcam-Controlled Rock–Paper–Scissors',
  shortTitle: 'VisionPlay',
  subtitle: 'A prototype that turns webcam gestures into game input.',
  category: 'Gameplay Input & Prototyping',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Python source inspected',
  role: 'Gameplay prototyping',
  engine: 'Python / OpenCV',
  tools: ['Python', 'OpenCV', 'MediaPipe', 'scikit-learn'],
  summary: 'Play rock–paper–scissors using your hand instead of a controller. The opponent locks its move before the countdown, and a round with no stable gesture is canceled without changing the score.',
  steps: [
    { title: 'Turn a hand pose into input', tag: 'Gesture recognition', desc: 'MediaPipe supplies 21 hand landmarks. The trainable classifiers use wrist-centered, scale-normalized coordinates; a pretrained recognizer is also available.', codeSnippet: '' },
    { title: 'Keep round rules separate from the camera', tag: 'Game state', desc: 'The state machine hides the computer move until reveal. Draws and canceled rounds do not count toward the first-to-three match.', codeSnippet: '' },
    { title: 'Test on a separate recording session', tag: 'Evaluation', desc: 'The training workflow holds out a complete recording session rather than shuffling adjacent webcam frames between training and evaluation.', codeSnippet: '' },
  ],
  boundaryTitle: 'Prototype evidence and limits',
  boundaryDescription: 'The public project documents source, software tests and a blank-frame inference check. That does not establish current physical webcam performance, accuracy on new players, or support across devices.',
  authorshipStatus: 'Project by Ashish Ranjan. See the public source for the gameplay and gesture-recognition implementation.',
  provenanceNote: 'The recording shows the native prototype using a replayed hand photo rather than a live camera. The input photo, LSQ v.jpg, is in the public domain via Wikimedia Commons.',
  mediaPlaceholders: [],
  evidenceIntro: 'Review the game state and recognition pipeline directly in the public project repository.',
  evidenceLinks: [
    { label: 'Inspect the round state machine', href: `${source}/game_state.py#L1-L94` },
    { label: 'See the gesture recognition pipeline', href: `${source}/TEACHER_GUIDE.md#L5-L27` },
    { label: 'Read the software verification notes', href: `${source}/VERIFICATION.txt#L1-L30` },
    { label: 'See the replay’s public-domain hand photo (Wikimedia Commons)', href: 'https://commons.wikimedia.org/wiki/File:LSQ_v.jpg' },
  ],
};
