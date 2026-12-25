export const PEEL_PRESETS = [
  { id: 'skin', label: 'Skin', spotterLabel: 'L1', peel: 0.0, order: 1 },
  { id: 'fascia', label: 'Fascia', spotterLabel: 'L2', peel: 0.18, order: 2 },
  { id: 'muscles', label: 'Muscle', spotterLabel: 'L3', peel: 0.36, order: 3 },
  { id: 'blood', label: 'Blood', spotterLabel: 'L4', peel: 0.54, order: 4 },
  { id: 'nerves', label: 'Nerves', spotterLabel: 'L5', peel: 0.7, order: 5 },
  { id: 'organs', label: 'Organs', spotterLabel: 'L6', peel: 0.84, order: 6 },
  { id: 'bone', label: 'Bone', spotterLabel: 'L7', peel: 0.96, order: 7 },
]

export const FULL_ATLAS_DATA = [
  {
    id: 'skin',
    peelOrder: 1,
    targetPeel: 0.0,
    microView: 'skin',
    color: '#D7A384',
    system: 'Integument',
    syllabusTag: 'Layer 1 · Skin & Fascia',
    name: 'Skin & Integument',
    latinName: 'Cutis (Epidermis & Dermis)',
    focusY: 0.35,
    focusDistance: 7.4,
    position: [0, 0.35, 0],
    spotterHint: 'Outermost stratified squamous barrier protecting the entire body.',
    overview: {
      summary:
        'Largest organ by surface area. Shields deeper tissues via keratinized epidermis, vascularized dermis housing glands and follicles, and insulating hypodermis.',
      depth: 'Superficial · 0.5–4.0 mm',
      keyFact: 'Epidermis is avascular and nourished strictly by diffusion from dermal papillary loops.',
    },
    layers: [
      'Epidermis — Stratum corneum, lucidum (thick skin), granulosum, spinosum, and basale (melanocytes).',
      'Papillary Dermis — Loose connective tissue, Meissner corpuscles, and capillary loops.',
      'Reticular Dermis — Dense irregular collagen/elastin, sweat glands, sebaceous glands, and hair follicles.',
      'Hypodermis — Subcutaneous adipose lobules anchoring skin to deep fascia.',
    ],
    clinical: [
      'Rule of Nines estimates total body surface area in burn resuscitation.',
      'Langer cleavage lines guide surgical incisions to minimize scar tension.',
      'Cyanosis and pallor appear first in thin vascular beds (lips, nail beds).',
    ],
    topics: {
      structure: 'Three primary strata (epidermis, dermis, hypodermis) plus hair, nails, sweat, and sebaceous glands.',
      blood: 'Subpapillary and deep dermal arterial plexuses drive thermoregulation via arteriovenous shunts.',
      nerves: 'Free nerve endings (pain/temp), Meissner (fine touch), Pacinian (deep vibration/pressure).',
      sexDiff: {
        male: 'Thicker dermis (~20% thicker collagen density), denser terminal facial/chest hair, oilier sebum output.',
        female: 'Slightly thinner epidermis, thicker subcutaneous adipose cushion, softer contour over hips and chest.',
      },
    },
    viva: [
      { q: 'Which epidermal layer contains mitotically active stem cells?', a: 'Stratum basale (stratum germinativum).' },
      { q: 'Why does a superficial partial-thickness burn blister and hurt intensely?', a: 'Fluid splits the epidermis from intact dermal pain receptors (free nerve endings).' },
    ],
    recall: [
      'Name the five layers of thick skin from superficial to deep.',
      'Which receptor senses vibration in the deep dermis/hypodermis?',
    ],
  },
  {
    id: 'fascia',
    peelOrder: 2,
    targetPeel: 0.18,
    color: '#D9AE6C',
    system: 'Connective',
    syllabusTag: 'Layer 1 · Skin & Fascia',
    name: 'Subcutaneous & Deep Fascia',
    latinName: 'Tela Subcutanea & Fascia Profunda',
    focusY: 0.15,
    focusDistance: 7.2,
    position: [0, 0.15, 0],
    spotterHint: 'Fibrous collagen sheath and yellow adipose layer directly deep to the dermis.',
    overview: {
      summary:
        'Fat-rich subcutaneous cushion transitions into tight, inelastic deep fascia that divides limb muscles into neurovascular compartments and aids venous return.',
      depth: 'Depth · 4 mm – 3 cm',
      keyFact: 'Deep fascia wraps muscles tightly like a stocking, creating the musculovenous pump.',
    },
    layers: [
      'Superficial Fatty Layer (Camper) — Thermal insulation and energy reserve.',
      'Membranous Layer (Scarpa) — Anchors to fascia lata and perineum.',
      'Deep Fascia — Dense parallel collagen sheets forming intermuscular septa.',
      'Epimysium — Fine investing sheath surrounding individual muscle bellies.',
    ],
    clinical: [
      'Compartment syndrome arises when swelling inside unyielding deep fascia cuts off capillary perfusion.',
      'Subcutaneous injections (insulin, heparin) deposit directly into the fatty superficial layer.',
    ],
    topics: {
      structure: 'Continuous fibrous web linking skin, bone periosteum, and intermuscular septa.',
      blood: 'Superficial veins (cephalic, basilic, great saphenous) travel inside the subcutaneous fascia.',
      nerves: 'Cutaneous sensory nerves pierce deep fascia at predictable anatomical landmarks.',
      sexDiff: {
        male: 'Greater visceral/abdominal fat partitioning with firmer fibrous septa across the thighs.',
        female: 'More prominent subcutaneous fat over thighs, gluteals, and breasts with looser vertical septa.',
      },
    },
    viva: [
      { q: 'Why does leg fascia assist venous blood return to the heart?', a: 'Tight deep fascia prevents outward muscle bulging, compressing deep veins during contraction.' },
      { q: 'What surgical emergency occurs after severe tibial fracture swelling?', a: 'Acute compartment syndrome requiring urgent fasciotomy.' },
    ],
    recall: [
      'Differentiate Camper vs. Scarpa fascia of the anterior abdominal wall.',
    ],
  },
  {
    id: 'muscles',
    peelOrder: 3,
    targetPeel: 0.36,
    color: '#A13430',
    system: 'Muscular',
    syllabusTag: 'Layer 2 · Musculoskeletal',
    name: 'Superficial Muscles',
    latinName: 'Systema Musculare',
    focusY: 0.12,
    focusDistance: 7.4,
    position: [0, 0.12, 0],
    spotterHint: 'Striated voluntary contractile bundles producing movement, heat, and posture.',
    overview: {
      summary:
        'Over 600 skeletal muscles organized into synergistic compartments: pectorals, deltoids, rectus abdominis, obliques, quadriceps, and gastrocnemius.',
      depth: 'Mid-Superficial Layer',
      keyFact: 'Muscle fibers receive somatic motor supply strictly from alpha motor neurons.',
    },
    layers: [
      'Neck & Shoulder — Sternocleidomastoid, trapezius, deltoid, and pectoralis major.',
      'Anterior Trunk — Rectus abdominis (linea alba/tendinous intersections) and external oblique.',
      'Upper Limb — Biceps brachii, triceps brachii, brachioradialis, and forearm flexors.',
      'Lower Limb — Quadriceps femoris, sartorius, adductors, and gastrocnemius.',
    ],
    clinical: [
      'Intramuscular injections commonly target deltoid, ventrogluteal, or vastus lateralis sites.',
      'Creatine kinase spikes sharply in rhabdomyolysis or acute muscle crush injury.',
    ],
    topics: {
      structure: 'Striated multinucleated fibers bundled inside endomysium, perimysium, and epimysium.',
      blood: 'Dense capillary networks dilate dramatically during exercise to meet ATP demand.',
      nerves: 'Motor endplates release acetylcholine at the neuromuscular junction (NMJ).',
      sexDiff: {
        male: 'Higher average upper-body and pectoral muscle mass ratio driven by androgen signaling.',
        female: 'Proportionally stronger lower-body ratio relative to total lean mass; broader pelvic lever geometry.',
      },
    },
    viva: [
      { q: 'Which protein blocks actin binding sites at rest?', a: 'Tropomyosin (shifted away when Ca²⁺ binds troponin C).' },
      { q: 'Name the three layers of connective tissue wrapping skeletal muscle.', a: 'Epimysium (whole muscle), perimysium (fascicle), endomysium (single fiber).' },
    ],
    recall: [
      'State the innervation and primary action of the deltoid muscle.',
    ],
  },
  {
    id: 'blood',
    peelOrder: 4,
    targetPeel: 0.54,
    microView: 'blood',
    color: '#C82328',
    system: 'Cardiovascular',
    syllabusTag: 'Layer 3 · Blood & Nerves',
    name: 'Blood, Arteries & Veins',
    latinName: 'Systema Vasculare & Sanguis',
    focusY: 0.1,
    focusDistance: 7.2,
    position: [0, 0.1, 0],
    spotterHint: 'Pulsatile red arterial tree, valved blue venous return, and circulating blood cells.',
    overview: {
      summary:
        'A closed double-circuit transport network: thick-walled arteries distribute oxygenated hemoglobin-rich blood while valved veins return deoxygenated blood to the heart.',
      depth: 'Neurovascular Plane',
      keyFact: 'Mature red blood cells lack nuclei so they can carry maximum hemoglobin (~270M molecules each).',
    },
    layers: [
      'Red Blood Cells (Erythrocytes) — Biconcave discs carrying O₂ and CO₂ (~120-day lifespan).',
      'White Blood Cells (Leukocytes) — Neutrophils, lymphocytes, monocytes driving immunity.',
      'Platelets (Thrombocytes) — Cell fragments initiating hemostatic plug formation.',
      'Vessel Walls — Tunica intima (endothelium), tunica media (smooth muscle), tunica externa (adventitia).',
    ],
    clinical: [
      'Arteriosclerosis stiffens the tunica media, widening systolic-diastolic pulse pressure.',
      'Deep vein thrombosis (DVT) forms in slow-flowing leg veins and risks pulmonary embolism.',
      'Complete Blood Count (CBC) tracks RBCs, hemoglobin, hematocrit, WBCs, and platelets.',
    ],
    topics: {
      structure: 'Arteries carry thick muscular walls under high pressure; veins have thinner walls and one-way valves.',
      blood: '55% plasma (water, albumin, clotting factors) and 45% formed elements (RBCs, WBCs, platelets).',
      nerves: 'Sympathetic vasomotor fibers modulate arterial tone (vasoconstriction vs. dilation).',
      sexDiff: {
        male: 'Typical reference hemoglobin 13.5–17.5 g/dL; slightly higher circulating blood volume (~5.5 L).',
        female: 'Typical reference hemoglobin 12.0–15.5 g/dL; average circulating volume (~4.5 L).',
      },
    },
    viva: [
      { q: 'Why are red blood cells biconcave in shape?', a: 'Maximizes surface-area-to-volume ratio for gas diffusion and lets them squeeze through narrow capillaries.' },
      { q: 'Which tunica layer is thickest in elastic and muscular arteries?', a: 'Tunica media (smooth muscle and elastic lamellae).' },
    ],
    recall: [
      'Trace arterial flow from the left ventricle to the radial pulse.',
      'List the three formed elements of blood and their primary roles.',
    ],
  },
  {
    id: 'nerves',
    peelOrder: 5,
    targetPeel: 0.7,
    color: '#EAB308',
    system: 'Nervous',
    syllabusTag: 'Layer 3 · Blood & Nerves',
    name: 'Central & Peripheral Nerves',
    latinName: 'Systema Nervosum',
    focusY: 0.45,
    focusDistance: 7.4,
    position: [0, 0.45, 0],
    spotterHint: 'Brain, spinal cord, brachial plexus, and branching golden peripheral trunks.',
    overview: {
      summary:
        'Rapid electrochemical command network linking the brain and spinal cord to every dermatome, myotome, and visceral organ via myelinated peripheral nerves.',
      depth: 'Deep Neurovascular Core',
      keyFact: 'Saltatory conduction leaps between Nodes of Ranvier up to 120 m/s in myelinated axons.',
    },
    layers: [
      'CNS — Cerebrum, cerebellum, brainstem, and spinal cord (ends around L1–L2 in adults).',
      'Brachial Plexus (C5–T1) — Radial, median, and ulnar nerves supplying the upper limb.',
      'Intercostal Nerves — Segmental thoracic motor and sensory supply along costal grooves.',
      'Lumbosacral Plexus — Femoral nerve anteriorly and thick sciatic nerve posteriorly.',
    ],
    clinical: [
      'Lumbar puncture enters safely at L3–L4 or L4–L5 below the conus medullaris.',
      'Median nerve compression inside the carpal tunnel causes thenar tingling and weakness.',
    ],
    topics: {
      structure: 'Neurons wrapped in Schwann cells (PNS) or oligodendrocytes (CNS), bundled inside epineurium.',
      blood: 'Brain uses ~20% of body oxygen via internal carotid and vertebral (Circle of Willis) flow.',
      nerves: 'Afferent sensory tracts ascend dorsally; efferent motor fibers descend ventrally.',
      sexDiff: {
        male: 'Average absolute brain volume slightly larger proportional to lean body stature.',
        female: 'Comparable cortical neuron density with subtle differences in regional white-matter connectivity.',
      },
    },
    viva: [
      { q: 'At which vertebral level does the adult spinal cord terminate?', a: 'Lower border of L1 (occasionally L2) as the conus medullaris.' },
      { q: 'Which nerve injury produces wrist drop?', a: 'Radial nerve injury (typically midshaft humeral fracture).' },
    ],
    recall: [
      'Name the three terminal nerves of the brachial plexus tested in the hand.',
    ],
  },
  {
    id: 'organs',
    peelOrder: 6,
    targetPeel: 0.84,
    hasHeartCutaway: true,
    color: '#C75B62',
    system: 'Visceral',
    syllabusTag: 'Layer 4 · Viscera & Skeleton',
    name: 'Thoracic & Abdominal Organs',
    latinName: 'Viscera Thoracis et Abdominis',
    focusY: 0.55,
    focusDistance: 4.9,
    position: [0, 0.55, 0],
    spotterHint: 'Beating heart, twin lungs, liver, stomach, intestines, and retroperitoneal kidneys.',
    overview: {
      summary:
        'Vital internal organs housed inside the thoracic cage and abdominopelvic cavity, separated cleanly by the dome-shaped respiratory diaphragm.',
      depth: 'Intracavitary Core',
      keyFact: 'The heart beats ~100,000 times daily while the lungs exchange gas across ~70 m² of alveoli.',
    },
    layers: [
      'Heart — Four-chamber muscular pump nestled obliquely in the middle mediastinum.',
      'Lungs — Right (3 lobes) and left (2 lobes + cardiac notch) surrounded by pleura.',
      'Liver & Stomach — Metabolic center in the right upper quadrant; J-shaped stomach on the left.',
      'Intestines & Kidneys — Nutrient absorption coils plus paired retroperitoneal filters (T12–L3).',
    ],
    clinical: [
      'Right kidney sits slightly lower than the left due to the large right lobe of the liver.',
      'Use "Open Heart Cutaway" below to inspect the chambers, valves, and coronary arteries up close.',
    ],
    topics: {
      structure: 'Serous membranes (pericardium, pleura, peritoneum) reduce friction between moving organs.',
      blood: 'Dual hepatic supply (portal vein + hepatic artery) and huge renal blood flow (~20% cardiac output).',
      nerves: 'Vagus nerve (CN X) provides parasympathetic tone to heart, lungs, and foregut/midgut.',
      sexDiff: {
        male: 'Slightly larger lung volume and resting stroke volume proportional to height; pelvic prostate.',
        female: 'Reproductive viscera (uterus, fallopian tubes, ovaries) occupy the true pelvis posterior to bladder.',
      },
    },
    viva: [
      { q: 'Why does the left lung only have two lobes?', a: 'To accommodate the cardiac notch where the apex of the heart projects leftward.' },
      { q: 'Which nerve innervates the respiratory diaphragm?', a: 'Phrenic nerve (C3, C4, C5 — "keeps the diaphragm alive").' },
    ],
    recall: [
      'Distinguish intraperitoneal vs. retroperitoneal abdominal organs.',
    ],
  },
  {
    id: 'skull',
    peelOrder: 7,
    targetPeel: 0.96,
    color: '#DFCFAF',
    system: 'Axial Skeleton',
    syllabusTag: 'Layer 4 · Viscera & Skeleton',
    name: 'Skull & Cranium',
    latinName: 'Cranium et Mandibula',
    focusY: 2.15,
    focusDistance: 3.3,
    position: [0, 2.15, 0],
    spotterHint: '22 interlocking cranial and facial bones protecting the brain and special senses.',
    overview: {
      summary:
        'Calvaria vault protects the cerebrum via fibrous sutures while the viscerocranium frames orbits, nasal cavity, and the mobile temporomandibular joint.',
      depth: 'Deep Bone · Axial',
      keyFact: 'The pterion (H-shaped junction) overlies the anterior branch of the middle meningeal artery.',
    },
    layers: [
      'Cranial Vault (8 bones) — Frontal, 2 parietal, 2 temporal, occipital, sphenoid, ethmoid.',
      'Facial Skeleton (14 bones) — Maxillae, zygomatics, nasal, lacrimals, mandible.',
      'Major Sutures — Coronal, sagittal, lambdoid, and squamous.',
      'Cranial Fossae — Anterior, middle, and posterior floors cradling brain lobes.',
    ],
    clinical: [
      'Pterion trauma can tear the middle meningeal artery causing an epidural hematoma.',
      'Basilar skull fractures classically present with periorbital ecchymosis (raccoon eyes).',
    ],
    topics: {
      structure: 'Outer and inner compact bone tables sandwiching spongy diploë for lightweight strength.',
      blood: 'Supplied externally by ECA branches; dural sinuses drain internally via internal jugular veins.',
      nerves: 'Twelve pairs of cranial nerves exit through basal foramina and fissures.',
      sexDiff: {
        male: 'Pronounced supraorbital ridge, sharper glabella, larger mastoid process, squarer chin angle.',
        female: 'Smoother frontal contour, sharper supraorbital margins, smaller mastoid process, rounder chin.',
      },
    },
    viva: [
      { q: 'Which vessel runs immediately deep to the pterion?', a: 'Anterior division of the middle meningeal artery.' },
    ],
    recall: [
      'Name the four bones meeting at the pterion.',
    ],
  },
  {
    id: 'spine-thorax',
    peelOrder: 8,
    targetPeel: 0.96,
    color: '#D5C39F',
    system: 'Axial Skeleton',
    syllabusTag: 'Layer 4 · Viscera & Skeleton',
    name: 'Spine & Ribcage',
    latinName: 'Columna Vertebralis & Cavea Thoracis',
    focusY: 0.88,
    focusDistance: 4.5,
    position: [0, 0.88, 0],
    spotterHint: 'Segmented vertebral column, sternum, and 12 pairs of curved costal arches.',
    overview: {
      summary:
        'Central load-bearing pillar (33 vertebrae) paired with an elastic osteocartilaginous cage that shields cardiopulmonary viscera and powers breathing.',
      depth: 'Deep Bone · Axial',
      keyFact: 'True ribs (1–7) attach directly to the sternum; floating ribs (11–12) have no anterior attachment.',
    },
    layers: [
      'Cervical (7) & Thoracic (12) — Atlas/axis rotation and costal facet articulations.',
      'Lumbar (5) & Sacrum (5 fused) — Thick kidney-shaped bodies carrying upper-body load.',
      'Sternum — Manubrium, body, and xiphoid process (sternal angle marks T4–T5 and rib 2).',
      'Costal Arches — Curved ribs housing the VAN neurovascular bundle in each subcostal groove.',
    ],
    clinical: [
      'Sternal angle (of Louis) is the primary landmark for counting ribs and locating the aortic arch.',
      'Insert chest tubes just above the upper border of a rib to avoid tearing intercostal vessels.',
    ],
    topics: {
      structure: 'Intervertebral discs (annulus fibrosus + nucleus pulposus) absorb axial compression.',
      blood: 'Posterior intercostal arteries branch from the thoracic aorta; anterior from internal thoracic.',
      nerves: 'Segmental spinal nerves exit through intervertebral foramina below each corresponding pedicle (C1–C7 above).',
      sexDiff: {
        male: 'Wider vertebral bodies and taller, broader sternum and ribcage profile.',
        female: 'Narrower thoracic base and slightly more pronounced natural lumbar lordotic curve.',
      },
    },
    viva: [
      { q: 'Why are chest tubes placed along the superior rib border?', a: 'The intercostal Vein-Artery-Nerve (VAN) runs safely tucked inside the inferior costal groove.' },
    ],
    recall: [
      'List the order of structures in the costal groove from superior to inferior.',
    ],
  },
  {
    id: 'pelvis',
    peelOrder: 9,
    targetPeel: 0.96,
    color: '#CAB58F',
    system: 'Appendicular',
    syllabusTag: 'Layer 4 · Viscera & Skeleton',
    name: 'Pelvic Girdle',
    latinName: 'Pelvis (Os Coxae & Sacrum)',
    focusY: -0.25,
    focusDistance: 3.9,
    position: [0, -0.25, 0],
    spotterHint: 'Weight-transfer ring formed by paired hip bones, sacrum, and pubic symphysis.',
    overview: {
      summary:
        'Fused ilium, ischium, and pubis form the deep acetabulum for each femur head while anchoring trunk posture, pelvic floor musculature, and lower viscera.',
      depth: 'Deep Bone · Girdle',
      keyFact: 'The subpubic angle is the single clearest skeletal distinction between male and female pelves.',
    },
    layers: [
      'Ilium — Flared superior wing carrying the iliac crest (L4 reference plane).',
      'Ischium — Thick posterior-inferior weight bearer when seated (ischial tuberosity).',
      'Pubis — Anterior arch joining at the fibrocartilaginous pubic symphysis.',
      'Acetabulum — Cup-shaped socket meeting the femoral head at the hip joint.',
    ],
    clinical: [
      'Iliac crests sit at the level of the L4–L5 interspace (supracristal plane) for lumbar puncture.',
      'Pelvic ring fractures can cause severe retroperitoneal hemorrhage from venous plexuses.',
    ],
    topics: {
      structure: 'Closed bony ring designed to transmit axial weight into both lower limbs.',
      blood: 'Internal iliac artery supplies pelvic viscera and gluteal muscles.',
      nerves: 'Sciatic nerve exits below the piriformis muscle through the greater sciatic foramen.',
      sexDiff: {
        male: 'Narrower, taller gynecoid-free heart-shaped inlet; subpubic angle < 70° (acute).',
        female: 'Wider, shallower oval inlet for childbirth; subpubic angle > 85–90° (obtuse).',
      },
    },
    viva: [
      { q: 'Which three bones fuse to form the acetabulum?', a: 'Ilium, ischium, and pubis (via the triradiate cartilage).' },
    ],
    recall: [
      'Compare male vs. female subpubic angle and pelvic inlet shape.',
    ],
  },
  {
    id: 'limbs',
    peelOrder: 10,
    targetPeel: 0.96,
    color: '#D2C09C',
    system: 'Appendicular',
    syllabusTag: 'Layer 4 · Viscera & Skeleton',
    name: 'Upper & Lower Limb Bones',
    latinName: 'Ossa Membri Superioris et Inferioris',
    focusY: -1.15,
    focusDistance: 5.8,
    position: [0, -1.15, 0],
    spotterHint: 'Long lever bones: humerus, radius, ulna, femur, patella, tibia, and fibula.',
    overview: {
      summary:
        'Mobility-tuned upper levers (humerus, radius, ulna, hand) balanced against massive load-bearing lower pillars (femur, tibia, fibula, foot arches).',
      depth: 'Deep Bone · Appendicular',
      keyFact: 'The femur is the longest, strongest, and heaviest bone in the human skeleton.',
    },
    layers: [
      'Upper Arm & Forearm — Humerus, lateral radius (rotates in pronation), medial ulna.',
      'Hands — 8 carpals, 5 metacarpals, 14 phalanges per side.',
      'Thigh & Knee — Femoral head/neck/shaft + sesamoid patella protecting the knee.',
      'Leg & Foot — Weight-bearing tibia, lateral fibula, 7 tarsals, 5 metatarsals, 14 phalanges.',
    ],
    clinical: [
      'Femoral neck fracture risks avascular necrosis of the head by disrupting medial circumflex arteries.',
      'Colles fracture (distal radius) classically produces a dorsal "dinner-fork" deformity.',
    ],
    topics: {
      structure: 'Hollow cortical shafts filled with medullary cavity (yellow marrow in adults).',
      blood: 'Nutrient arteries pierce the midshaft obliquity; periosteal vessels supply outer cortex.',
      nerves: 'Axillary wraps surgical neck of humerus; common fibular wraps neck of fibula.',
      sexDiff: {
        male: 'Slightly longer average long bones and thicker cortical cross-sections.',
        female: 'Greater Q-angle from wider pelvic inlet alters patellofemoral tracking alignment.',
      },
    },
    viva: [
      { q: 'Which nerve wraps around the fibular neck and causes foot drop if injured?', a: 'Common fibular (peroneal) nerve.' },
    ],
    recall: [
      'Name the bone most commonly fractured in elderly hip falls.',
    ],
  },
]