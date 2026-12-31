import type { ExhibitData } from '../types/portfolio';

const source = 'https://github.com/SheesshhOfficial/VisionPlay_Project/blob/f1cba07ecb9f7e34f39e48e02363ad66671728be';

export const VISION_PLAY: ExhibitData = {
  id: 'EX-VP-GESTURE',
  shortId: 'VP / 01',
  title: 'VisionPlay: Webcam-Controlled Rock–Paper–Scissors',
  shortTitle: 'VisionPlay',
  subtitle: 'Python prototype · gesture stability, round rules, and a recorded-input demonstration',
  category: 'Gameplay Input & Prototyping',
  pillarId: 1,
  evidenceStatus: 'VERIFIED_IMPLEMENTATION',
  badgeLabel: 'Recorded-input test',
  role: 'Gameplay prototyping',
  engine: 'Python / OpenCV',
  tools: ['Python', 'OpenCV', 'MediaPipe', 'scikit-learn'],
  summary: 'VisionPlay commits the opponent’s move before the countdown, then cancels the round without scoring if a hand gesture never stabilizes. The video shows a still-photo input scored by the native app using MediaPipe’s pretrained recognizer.',
  steps: [
    { title: 'Turn a hand pose into input', tag: 'Gesture recognition', desc: 'MediaPipe supplies 21 hand landmarks. The trainable classifiers use wrist-centered, scale-normalized coordinates; a pretrained recognizer is also available.', codeSnippet: '' },
    { title: 'Keep round rules separate from the camera', tag: 'Game state', desc: 'The state machine hides the computer move until reveal. Draws and canceled rounds do not count toward the first-to-three match.', codeSnippet: '' },
    { title: 'Test on a separate recording session', tag: 'Evaluation', desc: 'The trainable classifiers hold out a complete recording session rather than mixing adjacent frames. The saved MLP is the evaluated model; the live SVM is refit separately.', codeSnippet: '' },
  ],
  boundaryTitle: 'Prototype evidence and limits',
  boundaryDescription: 'The 51 automated tests and blank-frame check in the public verification notes address software behavior, not live-camera performance or recognition accuracy on new players. The recorded input is not live footage.',
  authorshipStatus: 'Portfolio evidence focuses on the round rules and gesture-input design. The linked source documents the implementation; MediaPipe supplies the pretrained recognizer.',
  provenanceNote: 'The recording shows the native prototype using a replayed hand photo rather than a live camera. The input photo, LSQ v.jpg, is in the public domain via Wikimedia Commons.',
  mediaPlaceholders: [],
  evidenceIntro: 'The code and verification notes document the round rules and a session-level evaluation design. That setup avoids mixing adjacent frames; the notes do not establish accuracy on new players.',
  evidenceLinks: [
    { label: 'Inspect the round state machine', href: `${source}/game_state.py#L1-L125` },
    { label: 'See the gesture recognition pipeline', href: `${source}/TEACHER_GUIDE.md#L5-L27` },
    { label: 'Read how the holdout and live models differ', href: `${source}/README.md#L83-L85` },
    { label: 'Read the software verification notes', href: `${source}/VERIFICATION.txt#L1-L30` },
    { label: 'See the replay’s public-domain hand photo (Wikimedia Commons)', href: 'https://commons.wikimedia.org/wiki/File:LSQ_v.jpg' },
  ],
};
