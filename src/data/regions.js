import { BODY_PARTS } from './bodyAnatomyData'
import heartThoraxData from './heartThoraxData.json'

const normalizedBodyParts = BODY_PARTS.map((part) => {
  const shortRegion = part.regionTag.split('·')[0].trim()
  const isBodyOnly = !part.views.includes('skeleton') && part.views.includes('body')

  return {
    ...part,
    system: shortRegion,
    syllabusTag: isBodyOnly ? 'Body Form · Visceral' : `Whole Body · ${shortRegion}`,
    position: [0, part.focusY * 0.45, 0],
    overview: {
      summary: part.topics.osteology.summary,
      depth: part.latinName,
      keyFact: part.spotterHint,
    },
    layers: part.topics.osteology.points,
    clinical: part.topics.clinical.points,
    viva: part.topics.viva,
    recall: part.topics.recall,
  }
})

export const REGIONS = [
  {
    id: 'whole-body',
    mode: 'full-body',
    label: 'Whole Body',
    volume: 'Vol. I · Skeletal & Body Atlas',
    eyebrow: 'Interactive Medical Atlas · Whole Body',
    heroTitleBefore: 'Human anatomy,',
    heroHighlight: 'floating in full',
    heroTitleAfter: 'male & female.',
    heroDescription:
      'Toggle between the articulated skeleton, male, and female body forms. Click any region on the floating figure to choose exactly what you want to study.',
    defaultModelUrl: null,
    cameraPosition: [0.95, 0.28, 8.4],
    cameraTarget: [0, 0.02, 0],
    presets: [],
    data: normalizedBodyParts,
  },
  {
    id: 'heart-thorax',
    mode: 'layered',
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