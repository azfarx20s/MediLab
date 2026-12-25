import skinToBoneData from './anatomyData.json'
import heartThoraxData from './heartThoraxData.json'

export const REGIONS = [
  {
    id: 'skin-to-bone',
    label: 'Skin to Bone',
    volume: 'Vol. I · Integument to Bone',
    eyebrow: 'Interactive Medical Atlas · Cross-Section',
    heroTitleBefore: 'Human anatomy,',
    heroHighlight: 'peeled back',
    heroTitleAfter: 'layer by layer.',
    heroDescription:
      'Scroll to dissect from epidermis down to cortical bone. Click any structure to isolate it in 3D, drill oral viva flashcards, or launch a timed OSPE spotter run.',
    defaultModelUrl: null,
    cameraPosition: [5.6, 2.7, 6.2],
    cameraTarget: [0, 0.05, 0],
    presets: [
      { id: 'skin', label: 'Skin', spotterLabel: 'L1', peel: 0, order: 1 },
      { id: 'fascia', label: 'Fascia', spotterLabel: 'L4', peel: 0.43, order: 4 },
      { id: 'muscle', label: 'Muscle', spotterLabel: 'L5', peel: 0.58, order: 5 },
      { id: 'vessels', label: 'Vessels', spotterLabel: 'L6', peel: 0.72, order: 6 },
      { id: 'bone', label: 'Bone', spotterLabel: 'L7', peel: 0.86, order: 7 },
    ],
    data: skinToBoneData,
  },
  {
    id: 'heart-thorax',
    label: 'Heart & Thorax',
    volume: 'Vol. II · Cardiopulmonary Core',
    eyebrow: 'Interactive Medical Atlas · Thoracic Dissection',
    heroTitleBefore: 'The living thorax,',
    heroHighlight: 'opened layer',
    heroTitleAfter: 'to chamber.',
    heroDescription:
      'Lift away the ribcage and pericardial sac to trace the great vessels, epicardial coronaries, four chambers, and fibrous valve plane — with clinical pearls and timed OSPE practice.',
    defaultModelUrl: null,
    cameraPosition: [4.9, 2.0, 6.4],
    cameraTarget: [0, 0.08, 0],
    presets: [
      { id: 'ribs', label: 'Ribs', spotterLabel: 'L1', peel: 0, order: 1 },
      { id: 'sac', label: 'Sac', spotterLabel: 'L2', peel: 0.15, order: 2 },
      { id: 'heart', label: 'Heart', spotterLabel: 'L5', peel: 0.58, order: 5 },
      { id: 'chambers', label: 'Chambers', spotterLabel: 'L6', peel: 0.72, order: 6 },
      { id: 'valves', label: 'Valves', spotterLabel: 'L7', peel: 0.86, order: 7 },
    ],
    data: heartThoraxData,
  },
]