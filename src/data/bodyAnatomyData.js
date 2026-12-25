export const STUDY_TOPICS = [
  {
    id: 'osteology',
    label: 'Osteology & Landmarks',
    shortLabel: 'Osteology',
    description: 'Bones, joints, foramina & palpable surface landmarks',
  },
  {
    id: 'muscles',
    label: 'Muscles & Attachments',
    shortLabel: 'Muscles',
    description: 'Compartments, origins, insertions & primary actions',
  },
  {
    id: 'neurovascular',
    label: 'Blood Supply & Nerves',
    shortLabel: 'Vessels & Nerves',
    description: 'Arteries, venous drainage, peripheral nerves & roots',
  },
  {
    id: 'clinical',
    label: 'Clinical Anatomy',
    shortLabel: 'Clinical',
    description: 'Fractures, physical exam signs, pathology & procedures',
  },
  {
    id: 'sexSpecific',
    label: 'Male & Female Relevance',
    shortLabel: 'Sex Differences',
    description: 'Dimorphism, endocrine/visceral anatomy & risk profiles',
  },
  {
    id: 'viva',
    label: 'Viva & Active Recall',
    shortLabel: 'Viva & MCQ',
    description: 'Oral exam flashcards and single-best-answer question',
  },
]

export const BODY_PARTS = [
  {
    id: 'head',
    peelOrder: 1,
    name: 'Skull & Cranium',
    bodyName: 'Head & Neck',
    latinName: 'Cranium & Collum',
    regionTag: 'Axial · Superior',
    color: '#e8e1d5',
    views: ['skeleton', 'body'],
    meshNames: ['head', 'skull', 'cranium', 'mandible', 'face', 'neck', 'cervical_viscera'],
    focusY: 1.92,
    focusDistance: 3.1,
    spotterHint:
      'Houses the neurocranium, facial skeleton, orbits, and mandible; its thinnest lateral junction overlies the middle meningeal artery.',
    topics: {
      osteology: {
        title: 'Cranium, Sutures & Foramina',
        summary:
          '22 cranial and facial bones articulate primarily via fibrous sutures (except the mobile synovial temporomandibular joint).',
        points: [
          'Neurocranium (8 bones): frontal, paired parietal, paired temporal, occipital, sphenoid, and ethmoid protect the brain and meninges.',
          'Viscerocranium (14 bones): paired maxillae, zygomatics, nasals, lacrimals, palatines, inferior nasal conchae, plus vomer and mandible.',
          'Key cranial base exits: optic canal (CN II), superior orbital fissure (CN III, IV, V1, VI), foramen rotundum (V2), foramen ovale (V3), jugular foramen (CN IX, X, XI), and foramen magnum.',
          'The pterion (H-shaped junction of frontal, parietal, temporal, and sphenoid bones) is the thinnest point of the lateral skull vault.',
        ],
      },
      muscles: {
        title: 'Mastication, Expression & Neck Triangles',
        summary:
          'Functional muscle groups separate into facial expression (CN VII), mastication (CN V3), and cervical positioning.',
        points: [
          'Muscles of mastication: temporalis, masseter, medial pterygoid (elevate mandible), and lateral pterygoid (protrudes and opens jaw).',
          'Sternocleidomastoid (CN XI) divides the neck into anterior and posterior triangles; unilateral contraction turns the chin to the opposite side.',
          'Suprahyoid and infrahyoid (strap) muscles stabilize the hyoid bone and elevate/depress the larynx during swallowing and speech.',
          'Extraocular muscles operate under LR6(SO4)3 — lateral rectus (CN VI), superior oblique (CN IV), and remaining four muscles (CN III).',
        ],
      },
      neurovascular: {
        title: 'Carotid, Vertebral & Cranial Nerve Pathways',
        summary:
          'Dual anterior (internal carotid) and posterior (vertebral) circulations anastomose inside the Circle of Willis at the brain base.',
        points: [
          'Common carotid artery bifurcates at the upper border of the thyroid cartilage (C3–C4) into internal (brain/orbit) and external (face/scalp) branches.',
          'Facial nerve (CN VII) exits the stylomastoid foramen and courses through the parotid gland to supply muscles of facial expression.',
          'Trigeminal nerve (CN V) supplies general facial sensation via ophthalmic (V1), maxillary (V2), and mandibular (V3) divisions.',
          'Venous drainage travels via dural venous sinuses into the internal jugular vein; emissary veins connect extracranial scalp veins to intracranial sinuses.',
        ],
      },
      clinical: {
        title: 'Hematomas, Airway & Neurological Landmarks',
        summary:
          'Bony junctions predict intracranial hemorrhage patterns and emergency airway access points.',
        points: [
          'Epidural hematoma: blunt trauma to the pterion tears the middle meningeal artery, causing a lens-shaped bleed and classic lucid interval.',
          'Subdural hematoma: tearing of bridging veins between cortex and dural sinuses produces a crescent-shaped bleed crossing suture lines.',
          'Cricothyrotomy landmark: the cricothyroid membrane sits immediately inferior to the thyroid cartilage and superior to the cricoid ring.',
          'Le Fort I–III fractures categorize midfacial trauma patterns across the maxilla, orbital floor, and nasofrontal junction.',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Cranial & Cervical Features',
          summary:
            'Testosterone-mediated cranial growth produces heavier muscular attachment crests and a sharper thyroid cartilage angle.',
          points: [
            'More prominent supraorbital ridges, glabella, mastoid processes, and external occipital protuberance (nuchal crest).',
            'Mandible typically exhibits a squarer chin (mental protuberance) and a sharper, closer-to-90° gonial angle.',
            'Thyroid cartilage laminae meet at an acute ~90° angle, forming the prominent laryngeal prominence and longer vocal folds (lower voice pitch).',
          ],
        },
        female: {
          badge: 'Female Cranial & Cervical Features',
          summary:
            'Gracile cranial contours combine smoother supraorbital margins with a broader thyroid cartilage angle.',
          points: [
            'Vertical forehead contour with flatter glabella, sharper superior orbital rims, and smaller mastoid processes.',
            'Mandible tends toward a softer rounded chin and a slightly more obtuse gonial angle.',
            'Thyroid cartilage laminae meet at ~120° with shorter vocal folds (higher fundamental voice pitch); higher clinical prevalence of autoimmune thyroid disease warrants routine neck palpation.',
          ],
        },
      },
      viva: [
        {
          q: 'Which vessel lies directly deep to the pterion, and what type of hemorrhage does its rupture cause?',
          a: 'The anterior division of the middle meningeal artery. Rupture produces an arterial epidural (extradural) hematoma that appears biconvex (lens-shaped) on CT and cannot cross cranial sutures.',
        },
        {
          q: 'At what vertebral level does the common carotid artery classically bifurcate?',
          a: 'At C3–C4, corresponding to the superior border of the thyroid cartilage (a key palpable surface landmark in the anterior triangle of the neck).',
        },
      ],
      recall: {
        question: 'Which cranial nerves exit the skull through the jugular foramen?',
        options: [
          'CN VII, VIII, and IX',
          'CN IX, X, and XI',
          'CN III, IV, and VI',
          'CN V2, V3, and XII',
        ],
        answerIndex: 1,
        explanation:
          'The glossopharyngeal (IX), vagus (X), and accessory (XI) nerves exit together through the jugular foramen alongside the internal jugular vein.',
      },
    },
  },
  {
    id: 'spine',
    peelOrder: 2,
    name: 'Vertebral Column',
    bodyName: 'Back & Spine',
    latinName: 'Columna Vertebralis',
    regionTag: 'Axial · Posterior Core',
    color: '#e5ddd0',
    views: ['skeleton', 'body'],
    meshNames: ['spine', 'vertebra', 'vertebrae', 'vertebral', 'sacrum', 'coccyx', 'back'],
    focusY: 0.72,
    focusDistance: 3.9,
    spotterHint:
      'Segmented axial column protecting the spinal cord and cauda equina; adult lumbar punctures enter below the L1–L2 conus medullaris.',
    topics: {
      osteology: {
        title: 'Regional Vertebral Anatomy & Curvatures',
        summary:
          '33 vertebrae (7 cervical, 12 thoracic, 5 lumbar, 5 fused sacral, 4 coccygeal) absorb axial load through alternating lordotic and kyphotic curves.',
        points: [
          'Cervical (C1–C7): transverse foramina transmit vertebral arteries (C1–C6); C1 (atlas) lacks a body and C2 (axis) bears the dens (odontoid process) for head rotation.',
          'Thoracic (T1–T12): heart-shaped bodies with costal demifacets for rib articulation and long downward-sloping spinous processes.',
          'Lumbar (L1–L5): massive kidney-shaped bodies, short horizontal spinous processes, and broad laminae optimized for weight bearing.',
          'Intervertebral discs feature an outer fibrocartilaginous annulus fibrosus and a hydrated gel-like nucleus pulposus that absorbs shock.',
        ],
      },
      muscles: {
        title: 'Intrinsic Back & Stabilization Muscles',
        summary:
          'Layered paraspinal muscles extend, rotate, and stabilize the vertebral column across three functional tiers.',
        points: [
          'Superficial extrinsic layer (trapezius, latissimus dorsi, rhomboids, levator scapulae) links the spine to the upper limb.',
          'Erector spinae (iliocostalis, longissimus, spinalis) runs longitudinally as the prime extensor of the vertebral column.',
          'Transversospinalis group (semispinalis, multifidus, rotatores) produces fine segmental rotation and posture stabilization.',
          'Posterior primary rami of spinal nerves innervate all true (intrinsic) deep back muscles.',
        ],
      },
      neurovascular: {
        title: 'Spinal Cord, Roots & Vascular Supply',
        summary:
          '31 pairs of spinal nerves emerge systematically while spinal arteries reinforce the cord from cervical to lumbar levels.',
        points: [
          'In adults, the spinal cord terminates as the conus medullaris at L1–L2; inferior lumbar roots travel inside the dural sac as the cauda equina.',
          'Cervical nerves C1–C7 exit ABOVE their corresponding vertebrae; C8 exits below C7, and T1–L5 exit BELOW their corresponding vertebrae.',
          'One anterior spinal artery supplies the anterior two-thirds of the cord; paired posterior spinal arteries supply the dorsal columns.',
          'The great radicular artery of Adamkiewicz typically arises on the left (T9–T12) and reinforces blood flow to the lower thoracic and lumbar cord.',
        ],
      },
      clinical: {
        title: 'Lumbar Puncture, Disc Herniation & Trauma',
        summary:
          'Exact surface landmarks prevent cord injury during procedures and localize nerve root compression.',
        points: [
          'Tuffier’s line (joining both iliac crests) marks the L4 spinous process or L4–L5 interspace — lumbar punctures target L3–L4 or L4–L5 safely below the cord.',
          'Posterolateral lumbar disc herniation (most often L4–L5 or L5–S1) compresses the traversing lower nerve root (e.g., L4–L5 disc compresses L5).',
          'Cauda equina syndrome (saddle anesthesia, urinary retention, bilateral sciatica) is a surgical decompression emergency.',
          'Epidural vs. spinal needle layers pass through skin → subcutaneous tissue → supraspinous → interspinous → ligamentum flavum → epidural space (± dura & arachnoid).',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Spinal & Sacral Alignment',
          summary:
            'A taller vertebral column and narrower, more curved sacrum accommodate higher average axial loading.',
          points: [
            'Sacrum is typically longer, narrower, and demonstrates a pronounced anterior concavity projecting into the true pelvis.',
            'Lumbar lordosis angle is slightly flatter than in females, keeping the center of gravity aligned directly over the narrower pelvis.',
            'Ankylosing spondylitis classically presents more frequently in young men with chronic morning inflammatory back stiffness and sacroiliitis.',
          ],
        },
        female: {
          badge: 'Female Spinal & Obstetric Alignment',
          summary:
            'Greater lumbar lordosis and a shorter, wider sacrum optimize upright balance during pregnancy and expand the birth canal.',
          points: [
            'Sacrum is shorter, broader, and tilts more posteriorly, enlarging the anteroposterior pelvic outlet diameter.',
            'Slightly increased lumbar lordosis and wedging of lower lumbar vertebrae help shift torso mass backward over the hips during gestation.',
            'Postmenopausal estrogen decline drives accelerated trabecular bone loss, making thoracic/lumbar vertebral compression fractures a hallmark sign of osteoporosis.',
          ],
        },
      },
      viva: [
        {
          q: 'If an L4–L5 intervertebral disc herniates posterolaterally, which nerve root is most classically compressed?',
          a: 'The L5 nerve root (the lower, traversing root). The L4 root exits higher in the foramen above the level of a typical posterolateral disc bulge.',
        },
        {
          q: 'At what vertebral level is the spinal cord expected to end in a healthy adult, and where is a lumbar puncture performed?',
          a: 'The conus medullaris terminates around L1–L2 in adults, so lumbar puncture is safely performed in the lumbar cistern at L3–L4 or L4–L5 along Tuffier’s line.',
        },
      ],
      recall: {
        question: 'Which ligament gives the characteristic "pop" as a lumbar puncture needle enters the epidural space?',
        options: [
          'Anterior longitudinal ligament',
          'Ligamentum flavum',
          'Posterior longitudinal ligament',
          'Nuchal ligament',
        ],
        answerIndex: 1,
        explanation:
          'The dense, elastic ligamentum flavum bridges adjacent laminae; piercing it produces a distinct tactile loss of resistance as the needle enters the epidural space.',
      },
    },
  },
  {
    id: 'thorax',
    peelOrder: 3,
    name: 'Thoracic Cage & Sternum',
    bodyName: 'Thorax & Chest',
    latinName: 'Cavea Thoracis',
    regionTag: 'Axial · Cardiopulmonary',
    color: '#e1d8ca',
    views: ['skeleton', 'body'],
    meshNames: ['thorax', 'ribcage', 'ribs', 'rib', 'sternum', 'chest', 'breast', 'heart', 'lungs'],
    focusY: 0.92,
    focusDistance: 3.7,
    spotterHint:
      'Protective osseocartilaginous shield spanning sternum and 12 rib pairs; shelters heart, great vessels, lungs, and mediastinum.',
    topics: {
      osteology: {
        title: 'Sternum, Ribs & Thoracic Apertures',
        summary:
          'The manubrium, sternal body, xiphoid process, and 12 pairs of ribs create an expandable cage for ventilation and visceral protection.',
        points: [
          'True ribs (1–7) attach directly to the sternum via hyaline costal cartilage; false ribs (8–10) attach indirectly; floating ribs (11–12) end freely in abdominal musculature.',
          'The sternal angle (angle of Louis) marks the 2nd costal cartilage, T4–T5 vertebral level, tracheal bifurcation (carina), and start/end of the aortic arch.',
          'The costal groove along each rib’s inferior border shields the intercostal vein, artery, and nerve.',
          'Ribs pivot in "pump-handle" (upper ribs, AP expansion) and "bucket-handle" (lower ribs, transverse expansion) axes during inspiration.',
        ],
      },
      muscles: {
        title: 'Muscles of Respiration & Thoracic Wall',
        summary:
          'Three intercostal muscle layers plus the thoracoabdominal diaphragm drive negative-pressure breathing.',
        points: [
          'Diaphragm (innervated by phrenic nerves, C3–C5: "C3, 4, 5 keep the diaphragm alive") generates ~70–80% of quiet inspiratory volume.',
          'External intercostals (hands-in-pockets fiber orientation) elevate ribs during inspiration; internal intercostals depress ribs during forced expiration.',
          'Pectoralis major and minor anchor anteriorly on the sternum/ribs to move the scapula and adduct/medially rotate the arm.',
          'Accessory inspiratory muscles (sternocleidomastoid, scalenes) engage during dyspnea or strenuous exercise.',
        ],
      },
      neurovascular: {
        title: 'Intercostal VAN & Thoracic Viscera',
        summary:
          'Segmental vessels trace every intercostal space while the mediastinum hosts the heart, great vessels, and vagal/phrenic pathways.',
        points: [
          'Costal groove order superior-to-inferior: Vein, Artery, Nerve (VAN), running between internal and innermost intercostal muscles.',
          'Internal thoracic (mammary) artery descends behind costal cartilages 1–6 and divides into superior epigastric and musculophrenic arteries.',
          'Heart auscultation areas: Aortic (2nd R ICS), Pulmonary (2nd L ICS), Tricuspid (4th–5th L sternal border), Mitral/Apex (5th L ICS, midclavicular line).',
          'Left recurrent laryngeal nerve hooks beneath the aortic arch at the ligamentum arteriosum; right hooks beneath the right subclavian artery.',
        ],
      },
      clinical: {
        title: 'Chest Tubes, Tamponade & Coronary Landmarks',
        summary:
          'Surface rib counts guide safe invasive thoracic procedures and emergency resuscitation.',
        points: [
          'Insert chest tubes and thoracocentesis needles immediately ABOVE the superior border of a rib in the midaxillary "safe triangle" to avoid the VAN bundle.',
          'Cardiac tamponade produces Beck’s triad: hypotension, muffled heart sounds, and jugular venous distension (JVD).',
          'Tension pneumothorax shifts the trachea away from the affected side with hyperresonance and absent breath sounds; decompress in the 2nd ICS midclavicular or 5th ICS anterior axillary line.',
          'LAD coronary artery occlusion classically causes anterior wall and septal myocardial infarction.',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Thoracic & Pectoral Anatomy',
          summary:
            'Broader sternal/costal breadth and prominent pectoralis musculature surround minimal rudimentary glandular tissue.',
          points: [
            'Slightly greater thoracic volume and wider anteroposterior lower ribcage support larger average lung vital capacity.',
            'Mammary tissue consists of rudimentary ducts deep to the areola; palpable enlargement (gynecomastia) requires evaluation of estrogen/androgen balance, medications, or liver/endocrine causes.',
            'Lower subareolar lymphatic drainage mirrors female quadrants, so male breast masses (~1% of breast cancers) still require axillary assessment.',
          ],
        },
        female: {
          badge: 'Female Thoracic & Mammary Gland Anatomy',
          summary:
            'Mammary glands lie within superficial fascia from the 2nd to 6th rib, spanning lateral sternal border to midaxillary line.',
          points: [
            '15–20 lactiferous lobes drain via lactiferous ducts to the nipple, anchored to overlying dermis by suspensory ligaments of Cooper.',
            'Retromammary space separates the gland from pectoralis major fascia, enabling mobility and surgical dissection planes.',
            '~75% of mammary lymph drains into axillary lymph nodes (especially the anterior/pectoral group); medial quadrants drain partly to parasternal (internal thoracic) nodes.',
            'Note clinical chest exam landmarks: slightly smaller average ribcage width and shorter sternum relative to height.',
          ],
        },
      },
      viva: [
        {
          q: 'Name four key anatomical events occurring at the transverse thoracic plane (sternal angle / T4–T5).',
          a: 'Attachment of the 2nd costal cartilage, start and end of the aortic arch, tracheal bifurcation into main bronchi (carina), and superior boundary of the fibrous pericardium.',
        },
        {
          q: 'Where does the majority of lymphatic fluid from the female mammary gland drain?',
          a: 'Approximately 75% drains to the axillary lymph nodes (primarily the pectoral/anterior group), with medial quadrants also sending lymph to parasternal (internal thoracic) nodes.',
        },
      ],
      recall: {
        question: 'When inserting a thoracostomy chest tube, where should the needle/tube pass relative to the ribs?',
        options: [
          'Directly beneath the inferior border of the upper rib',
          'Directly above the superior border of the lower rib',
          'Through the center of the costal cartilage',
          'Midway across the posterior rib angle',
        ],
        answerIndex: 1,
        explanation:
          'Passing just above the superior border of a rib avoids the intercostal Vein, Artery, and Nerve protected inside the costal groove of the rib above.',
      },
    },
  },
  {
    id: 'abdomen',
    peelOrder: 4,
    name: 'Abdominal Wall & Cavity',
    bodyName: 'Abdomen',
    latinName: 'Abdomen & Cavitas Peritonealis',
    regionTag: 'Body · Visceral Core',
    color: '#e5dfd4',
    views: ['body'],
    meshNames: ['abdomen', 'abdominal', 'belly', 'torso_lower', 'waist', 'gut', 'liver', 'kidney'],
    focusY: 0.28,
    focusDistance: 3.4,
    spotterHint:
      'Region bounded superiorly by the costal margin and inferiorly by the iliac crests and inguinal ligaments; divided clinically into nine regions or four quadrants.',
    topics: {
      osteology: {
        title: 'Bony Boundaries & Surface Landmarks',
        summary:
          'Although largely muscular anteriorly, rigid osteological frames anchor abdominal muscles and divide surgical quadrants.',
        points: [
          'Superior frame: xiphoid process and costal margins (ribs 7–10).',
          'Inferior frame: bilateral iliac crests, anterior superior iliac spines (ASIS), inguinal ligaments, pubic tubercles, and pubic symphysis.',
          'Transpyloric plane (L1, midway between jugular notch and pubic symphysis) crosses the pylorus, neck of pancreas, gallbladder fundus, and renal hila.',
          'McBurney’s point lies one-third of the distance from the ASIS toward the umbilicus (surface projection of the appendiceal base).',
        ],
      },
      muscles: {
        title: 'Anterolateral Wall & Rectus Sheath',
        summary:
          'Three flat muscle sheets wrap the abdomen to compress viscera, flex the trunk, and protect retroperitoneal organs.',
        points: [
          'Flat muscles superficial-to-deep: external oblique, internal oblique, and transversus abdominis.',
          'Rectus abdominis is encased inside the aponeurotic rectus sheath; below the arcuate line, all three aponeuroses pass ANTERIOR to the rectus.',
          'Posteriorly, quadratus lumborum and psoas major stabilize the spine and flex the thigh.',
          'The inguinal canal (~4 cm oblique tunnel above the medial half of the inguinal ligament) connects deep and superficial inguinal rings.',
        ],
      },
      neurovascular: {
        title: 'Thoracoabdominal Nerves & Aortic Branches',
        summary:
          'Segmental T7–L1 nerves innervate wall layers while three unpaired midline aortic branches supply the GI tract.',
        points: [
          'Umbilicus dermatome is T10 (classic early visceral-to-somatic shift in appendicitis begins periumbilically at T10 before shifting to RLQ).',
          'Unpaired midline abdominal aorta branches: celiac trunk (T12, foregut), superior mesenteric artery (L1, midgut), and inferior mesenteric artery (L3, hindgut).',
          'Hepatic portal vein drains nutrient-rich blood from GI viscera and spleen into the liver; key portosystemic anastomoses sit at esophagus, rectum, umbilicus, and retroperitoneum.',
          'Inferior epigastric artery (branch of external iliac) forms the lateral border of Hesselbach’s inguinal triangle.',
        ],
      },
      clinical: {
        title: 'Inguinal Hernias & Retroperitoneal Pathologies',
        summary:
          'Anatomical triangles distinguish hernia types, while fascial planes guide trauma and pain localization.',
        points: [
          'Indirect inguinal hernia exits LATERAL to inferior epigastric vessels via the deep ring; direct hernia pushes MEDIAL to those vessels through Hesselbach’s triangle.',
          'Retroperitoneal organs (SAD PUCKER): Suprarenal glands, Aorta/IVC, Duodenum (2nd–4th parts), Pancreas (except tail), Ureters, Colon (ascending/descending), Kidneys, Esophagus (distal), Rectum (middle/lower).',
          'Cullen’s sign (periumbilical ecchymosis) and Grey Turner’s sign (flank ecchymosis) indicate retroperitoneal bleeding or severe hemorrhagic pancreatitis.',
          'Paracentesis avoids the inferior epigastric artery by entering lateral to the rectus sheath in the left lower quadrant.',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Inguinal Canal & Wall Relevance',
          summary:
            'The testicular descent pathway creates a wider persistent opening in the abdominal wall.',
          points: [
            'Inguinal canal transmits the spermatic cord (ductus deferens, testicular artery, pampiniform venous plexus, ilioinguinal nerve, genital branch of genitofemoral nerve).',
            'Because the processus vaginalis obliterates around the larger spermatic cord, indirect inguinal hernias occur far more commonly in males.',
            'Typical android visceral fat distribution favors intra-abdominal (omental/visceral) deposition, a stronger driver of cardiometabolic insulin resistance.',
          ],
        },
        female: {
          badge: 'Female Inguinal Canal & Pregnancy Adaptations',
          summary:
            'The canal is narrower, carrying the round ligament of the uterus, while the wall adapts dynamically to gestation.',
          points: [
            'Inguinal canal transmits the round ligament of the uterus (anchoring the uterine fundus into the labia majora) and the ilioinguinal nerve.',
            'Femoral hernias (passing inferior to the inguinal ligament, medial to the femoral vein) occur relatively more frequently in females due to a wider pelvic ring and femoral canal.',
            'Pregnancy can stretch the linea alba (diastasis recti) and compress the IVC when supine — relieved clinically by left lateral tilt positioning.',
          ],
        },
      },
      viva: [
        {
          q: 'Which artery distinguishes an indirect inguinal hernia from a direct inguinal hernia?',
          a: 'The inferior epigastric artery. Indirect hernias pass lateral to it (through the deep inguinal ring); direct hernias protrude medial to it (through Hesselbach’s triangle).',
        },
        {
          q: 'What makes up the posterior wall of the rectus sheath inferior to the arcuate line?',
          a: 'Only the transversalis fascia and parietal peritoneum — all three flat abdominal aponeuroses pass anterior to the rectus abdominis below the arcuate line.',
        },
      ],
      recall: {
        question: 'Which dermatomal level corresponds to the skin of the umbilicus?',
        options: ['T6', 'T8', 'T10', 'L1'],
        answerIndex: 2,
        explanation:
          'The T10 spinal nerve supplies the umbilical dermatome, explaining why early midgut appendicitis presents with vague periumbilical pain.',
      },
    },
  },
  {
    id: 'upper_limb',
    peelOrder: 5,
    name: 'Shoulder Girdle & Arm',
    bodyName: 'Shoulder & Arm',
    latinName: 'Cingulum Pectorale & Brachium',
    regionTag: 'Appendicular · Upper',
    color: '#e8e2d6',
    views: ['skeleton', 'body'],
    meshNames: ['upper_limb', 'shoulder', 'clavicle', 'scapula', 'humerus', 'arm', 'biceps', 'deltoid'],
    focusY: 0.9,
    focusDistance: 3.4,
    spotterHint:
      'Connects the axial trunk to the free upper limb via the S-shaped clavicle, triangular scapula, and mobile glenohumeral ball-and-socket joint.',
    topics: {
      osteology: {
        title: 'Clavicle, Scapula & Humerus',
        summary:
          'Mobility is prioritized over stability at the shallow glenohumeral joint, relying on muscular cuffs and capsular ligaments.',
        points: [
          'Clavicle (first bone to begin ossification, last to complete) is the only bony strut linking upper limb to axial skeleton via the sternoclavicular joint.',
          'Scapular landmarks: spine, acromion, coracoid process, and glenoid cavity (deepened slightly by the fibrocartilaginous glenoid labrum).',
          'Humerus key vulnerability zones: surgical neck (axillary nerve), radial/spiral groove (radial nerve), distal shaft (median/brachial), medial epicondyle (ulnar nerve).',
          'Humeroulnar hinge joint permits flexion/extension; proximal radioulnar pivot permits pronation/supination.',
        ],
      },
      muscles: {
        title: 'Rotator Cuff & Brachial Compartments',
        summary:
          'Four cuff muscles dynamically center the humeral head while anterior/posterior arm compartments flex and extend the elbow.',
        points: [
          'Rotator cuff (SITS): Supraspinatus (initiates 0–15° abduction), Infraspinatus & Teres minor (external rotation), Subscapularis (internal rotation).',
          'Deltoid (axillary nerve, C5–C6) takes over abduction from 15° to 90°; trapezius & serratus anterior rotate the scapula above 90°.',
          'Anterior compartment (musculocutaneous nerve, C5–C7): biceps brachii, brachialis (strongest elbow flexor), and coracobrachialis.',
          'Posterior compartment (radial nerve, C5–T1): triceps brachii extends the elbow.',
        ],
      },
      neurovascular: {
        title: 'Brachial Plexus & Brachial Artery',
        summary:
          'Roots C5–T1 weave through trunks, divisions, cords, and five major terminal branches inside the axilla.',
        points: [
          'Brachial plexus mnemonic: Roots → Trunks → Divisions → Cords → Branches ("Remember To Drink Cold Beer").',
          'Axillary artery becomes the brachial artery at the inferior border of teres major; profunda brachii runs alongside the radial nerve in the radial groove.',
          'Key upper-trunk injury (Erb-Duchenne palsy, C5–C6): loss of abduction, external rotation, and elbow flexion ("waiter’s tip" posture).',
          'Lower-trunk injury (Klumpke palsy, C8–T1): claw hand affecting intrinsic hand muscles, often accompanied by Horner syndrome.',
        ],
      },
      clinical: {
        title: 'Humeral Fractures & Dislocations',
        summary:
          'Knowledge of nerve proximity predicts exact motor and sensory deficits after upper-limb trauma.',
        points: [
          'Anterior shoulder dislocation accounts for >90% of glenohumeral dislocations; check deltoid "regimental badge" sensation (axillary nerve).',
          'Midshaft humeral fracture injures the radial nerve → wrist drop (loss of wrist/finger extension) and sensory loss over dorsal first web space.',
          'Clavicle fractures typically occur at the junction of middle and lateral thirds; the medial fragment pulls upward via sternocleidomastoid.',
          'Serratus anterior paralysis (long thoracic nerve, C5–C7) causes winged scapula when pushing against a wall.',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Pectoral Girdle Proportions',
          summary:
            'Wider biacromial breadth and denser deltoid/pectoral tuberosities reflect higher upper-body lever torque.',
          points: [
            'Clavicles are generally longer and thicker with sharper muscular ridges for trapezius, deltoid, and pectoralis attachments.',
            'Carrying angle of the extended elbow averages roughly 5°–10°, keeping the forearm aligned closer to the sagittal plane.',
            'Higher occupational and contact-sport trauma rates contribute to greater incidence of anterior shoulder dislocation in young males.',
          ],
        },
        female: {
          badge: 'Female Pectoral Girdle Proportions',
          summary:
            'Narrower biacromial shoulder span pairs with a slightly greater elbow carrying angle to clear wider hips.',
          points: [
            'Shorter, more gracile clavicles yield a narrower biacromial-to-bi-iliac ratio compared with typical male skeletons.',
            'Elbow carrying angle averages roughly 10°–15° laterally so the hands swing naturally clear of the wider gynecoid pelvis during gait.',
            'Increased average ligamentous laxity can predispose to multidirectional shoulder instability during overhead sports.',
          ],
        },
      },
      viva: [
        {
          q: 'Which nerve is endangered by a fracture of the surgical neck of the humerus, and which muscle is tested to check it?',
          a: 'The axillary nerve (with the posterior circumflex humeral artery). Test deltoid abduction (15°–90°) and sensory integrity over the lateral "regimental badge" skin patch.',
        },
        {
          q: 'Which rotator cuff muscle initiates the first 15 degrees of shoulder abduction?',
          a: 'Supraspinatus, innervated by the suprascapular nerve (C5–C6).',
        },
      ],
      recall: {
        question: 'A midshaft humeral fracture producing wrist drop most likely injured which nerve?',
        options: ['Axillary nerve', 'Median nerve', 'Radial nerve', 'Ulnar nerve'],
        answerIndex: 2,
        explanation:
          'The radial nerve courses tightly along the radial (spiral) groove of the humeral shaft; injury knocks out forearm extensors, resulting in wrist drop.',
      },
    },
  },
  {
    id: 'forearm_hand',
    peelOrder: 6,
    name: 'Forearm & Hand',
    bodyName: 'Forearm & Hand',
    latinName: 'Antebrachium & Manus',
    regionTag: 'Appendicular · Distal Upper',
    color: '#eae3d7',
    views: ['skeleton', 'body'],
    meshNames: ['forearm_hand', 'forearm', 'radius', 'ulna', 'wrist', 'hand', 'carpal', 'fingers'],
    focusY: -0.05,
    focusDistance: 3.1,
    spotterHint:
      'Dual parallel bones (lateral radius, medial ulna) meeting 8 carpal bones, 5 metacarpals, and 14 phalanges for precision grip and pronation.',
    topics: {
      osteology: {
        title: 'Radius, Ulna & Carpal Rows',
        summary:
          'In anatomical position the radius sits laterally (thumb side) and the ulna medially (little finger side), bridged by an interosseous membrane.',
        points: [
          'Proximal carpal row (lateral-to-medial): Scaphoid, Lunate, Triquetrum, Pisiform.',
          'Distal carpal row (lateral-to-medial): Trapezium, Trapezoid, Capitate, Hamate ("Some Lovers Try Positions That They Can’t Handle").',
          'The anatomical snuffbox floors the scaphoid and trapezium and transmits the radial artery.',
          'First carpometacarpal (trapezium–thumb) saddle joint enables true opposition.',
        ],
      },
      muscles: {
        title: 'Flexors, Extensors & Hand Intrinsics',
        summary:
          'Anterior forearm flexors/pronators balance posterior extensors/supinators, while intrinsic hand muscles fine-tune grip.',
        points: [
          'Anterior flexor compartment: innervated primarily by the median nerve (exceptions: flexor carpi ulnaris & ulnar half of FDP → ulnar nerve).',
          'Posterior extensor compartment: innervated entirely by the radial nerve / posterior interosseous nerve.',
          'Thenar muscles (opposition, abduction, flexion of thumb) → recurrent branch of median nerve.',
          'Most intrinsic hand muscles (interossei, hypothenar, adductor pollicis, medial 2 lumbricals) → ulnar nerve (LOAF rule for median).',
        ],
      },
      neurovascular: {
        title: 'Palmar Arches & Carpal Tunnel',
        summary:
          'Ulnar and radial arteries form dual redundant palmar arches while median and ulnar nerves share precision sensation.',
        points: [
          'Carpal tunnel contents: 1 median nerve + 9 tendons (4 FDS, 4 FDP, 1 flexor pollicis longus). Note palmar cutaneous branch of median nerve travels SUPERFICIAL to the retinaculum.',
          'Superficial palmar arch derives mainly from the ulnar artery; deep palmar arch derives mainly from the radial artery.',
          'Allen’s test verifies collateral circulation between radial and ulnar arteries before radial arterial line insertion or blood gas sampling.',
          'Sensory hand split: palmar thumb to lateral 3½ digits (median); medial 1½ digits (ulnar); dorsal lateral hand excluding fingertips (radial).',
        ],
      },
      clinical: {
        title: 'Colles’, Scaphoid & Compression Syndromes',
        summary:
          'Outstretched-hand falls produce distinct classic fractures with predictable vascular complications.',
        points: [
          'Colles’ fracture: distal radius fracture with dorsal displacement/angulation causing classic "dinner-fork" deformity.',
          'Scaphoid fracture: tenderness in anatomical snuffbox; retrograde blood supply risks avascular necrosis (AVN) of the proximal pole.',
          'Carpal tunnel syndrome: numbness in lateral 3½ palmar digits with sparing of the central palm, Tinel’s and Phalen’s signs, and late thenar atrophy.',
          'Lunate dislocation compresses the median nerve inside the carpal tunnel (often missed on standard AP wrist films).',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Hand & Distal Forearm Metrics',
          summary:
            'Higher average metacarpal cortical thickness and forearm flexor strength support greater grip force.',
          points: [
            'Distal radial metaphysis typically exhibits higher peak bone mass and thicker cortical shell.',
            'Slightly lower incidence of idiopathic carpal tunnel syndrome compared with females, though heavy repetitive vibratory tool use elevates risk.',
            'Dupuytren’s palmar fascia contracture (typically ring/little fingers) occurs substantially more frequently in men over 50.',
          ],
        },
        female: {
          badge: 'Female Hand & Distal Forearm Metrics',
          summary:
            'A smaller carpal tunnel cross-section and postmenopausal trabecular loss shift wrist morbidity profiles.',
          points: [
            'Higher prevalence of carpal tunnel syndrome — particularly during pregnancy, hypothyroidism, and perimenopause due to fluid retention and smaller canal volume.',
            'Distal radius (Colles’ fracture) is one of the earliest fragility fracture sites in postmenopausal osteoporosis, often preceding hip fracture.',
            'De Quervain’s tenosynovitis (APL/EPB tendons in first dorsal compartment) frequently affects postpartum caregivers lifting infants.',
          ],
        },
      },
      viva: [
        {
          q: 'Why does a fracture across the waist of the scaphoid carry a high risk of avascular necrosis?',
          a: 'Because the radial artery enters the scaphoid distally and courses proximally (retrograde flow); a mid-waist fracture cuts off perfusion to the proximal pole.',
        },
        {
          q: 'Why is sensation over the central thenar palm spared in classic carpal tunnel syndrome?',
          a: 'The palmar cutaneous branch of the median nerve arises proximal to the flexor retinaculum and passes superficial to the carpal tunnel, avoiding compression.',
        },
      ],
      recall: {
        question: 'Which structure runs inside the carpal tunnel?',
        options: [
          'Ulnar artery and nerve',
          'Palmar cutaneous branch of median nerve',
          'Median nerve and nine flexor tendons',
          'Radial artery and flexor carpi radialis tendon',
        ],
        answerIndex: 2,
        explanation:
          'The carpal tunnel encloses the median nerve alongside 4 FDS, 4 FDP, and 1 flexor pollicis longus tendon beneath the transverse carpal ligament.',
      },
    },
  },
  {
    id: 'pelvis',
    peelOrder: 7,
    name: 'Pelvic Girdle & Hip',
    bodyName: 'Pelvis & Reproductive',
    latinName: 'Pelvis & Regio Perinealis',
    regionTag: 'Axial–Appendicular Junction',
    color: '#e5dcd0',
    views: ['skeleton', 'body'],
    meshNames: ['pelvis', 'hip', 'ilium', 'ischium', 'pubis', 'os_coxae', 'reproductive', 'perineum'],
    focusY: -0.22,
    focusDistance: 3.1,
    spotterHint:
      'Ring of paired os coxae meeting sacrum posteriorly and pubic symphysis anteriorly; the single most reliable skeletal region for differentiating male and female anatomy.',
    topics: {
      osteology: {
        title: 'Os Coxae, True Pelvis & Acetabulum',
        summary:
          'Ilium, ischium, and pubis fuse inside the acetabulum at puberty to form a weight-transmitting bony ring.',
        points: [
          'True (lesser) pelvis lies inferior to the pelvic brim (sacral promontory → arcuate/pectineal lines → pubic crest) and houses pelvic viscera.',
          'Pelvic inlet, midpelvis (ischial spines — narrowest diameter), and pelvic outlet dictate obstetric diameters.',
          'Pubic symphysis is a secondary cartilaginous joint; sacroiliac joints combine synovial anterior and fibrous posterior stability.',
          'Greater and lesser sciatic foramina are framed by the sacrotuberous and sacrospinous ligaments.',
        ],
      },
      muscles: {
        title: 'Pelvic Floor & Gluteal Stabilizers',
        summary:
          'The levator ani sling supports pelvic viscera against intra-abdominal pressure while gluteal muscles stabilize gait.',
        points: [
          'Pelvic diaphragm: levator ani (puborectalis, pubococcygeus, iliococcygeus) plus coccygeus, innervated by S3–S4 and pudendal branches.',
          'Gluteus medius & minimus (superior gluteal nerve, L4–S1) keep the contralateral hip level during single-leg stance.',
          'Piriformis exits the greater sciatic foramen; the sciatic nerve normally passes directly inferior to it.',
          'Gluteus maximus (inferior gluteal nerve, L5–S2) powers hip extension during climbing and rising from seated posture.',
        ],
      },
      neurovascular: {
        title: 'Internal Iliac Branches & Pudendal Pathway',
        summary:
          'Internal iliac arteries supply pelvic organs and perineum while the pudendal nerve (S2–S4) controls somatic pelvic floor sensation.',
        points: [
          'Common iliac bifurcates into external iliac (becoming femoral artery below inguinal ligament) and internal iliac (pelvic wall, viscera, gluteal, perineum).',
          'Internal iliac anterior trunk gives uterine (females) or inferior vesical (males), obturator, internal pudendal, and middle rectal branches.',
          'Pudendal nerve (S2–S4: "keeps the pelvic floor off the floor") loops around the ischial spine — key landmark for obstetric pudendal nerve block.',
          'Superior gluteal nerve injury yields a positive Trendelenburg sign (pelvis drops on the unsupported swinging side).',
        ],
      },
      clinical: {
        title: 'Pelvic Fractures, Blocks & Perineal Spaces',
        summary:
          'Because pelvic bones form a rigid ring, fracture at one point often signals disruption at a second site with brisk venous bleeding.',
        points: [
          'Open-book pelvic ring fractures risk catastrophic hemorrhage from presacral venous plexuses and internal iliac branches — treat urgently with pelvic binder.',
          'Intramuscular gluteal injections target the upper outer quadrant to avoid the sciatic nerve running through the inferomedial quadrant.',
          'Pudendal nerve block is performed transvaginally or transperineally by palpating the ischial spine.',
          'Ischial spine level also defines Station 0 during clinical labor assessment.',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Android Pelvis & Reproductive Viscera',
          summary:
            'Narrower, taller pelvic ring built for load transfer, housing prostate, seminal vesicles, and male urethra.',
          points: [
            'Osteology: heart-shaped pelvic inlet, acute subpubic angle (~50°–70°), narrower greater sciatic notch, taller narrow true pelvis, and longer curved sacrum.',
            'Visceral anatomy: urinary bladder sits anterior to rectum; prostate gland wraps the prostatic urethra directly inferior to the bladder neck; seminal vesicles and ductus deferens sit posteriorly.',
            'Clinical relevance: benign prostatic hyperplasia (BPH) enlarges the transition zone causing urinary hesitancy; prostate adenocarcinoma favors the peripheral zone (palpable on DRE).',
            'Anterior pelvic injuries risk posterior urethral disruption with blood at the meatus and high-riding prostate.',
          ],
        },
        female: {
          badge: 'Female Gynecoid Pelvis & Reproductive Viscera',
          summary:
            'Broader, shallower pelvic architecture optimized for childbirth, housing uterus, ovaries, uterine tubes, and vagina.',
          points: [
            'Osteology: wide oval/rounded pelvic inlet, wide obtuse subpubic angle (~90°–100°+), wider greater sciatic notch, everted ischial tuberosities, shorter/wider/less curved sacrum.',
            'Obstetric conjugate (minimum AP diameter of inlet, ~10 cm+ required for vaginal birth) cannot be palpated directly; estimate by subtracting ~1.5–2 cm from diagonal conjugate.',
            'Visceral anatomy: normally anteverted/anteflexed uterus sits between bladder (anterior) and rectum (posterior); ovaries/tubes suspend within the broad ligament.',
            'Rectouterine pouch (of Douglas) is the most dependent intraperitoneal space where fluid, pus, or blood collects first; ureter passes directly UNDER the uterine artery ("water under the bridge").',
          ],
        },
      },
      viva: [
        {
          q: 'List four reliable skeletal differences distinguishing a typical female (gynecoid) pelvis from a male (android) pelvis.',
          a: 'Female pelvis shows a wider subpubic angle (~90°–100°+ vs. ~50°–70°), rounded oval inlet (vs. heart-shaped), wider greater sciatic notch, and shorter, broader, less anteriorly curved sacrum.',
        },
        {
          q: 'What is the anatomical relationship between the ureter and the uterine artery during pelvic surgery?',
          a: 'The ureter passes inferior (posterior) to the uterine artery roughly 2 cm lateral to the cervix — famously recalled as "water (ureter) under the bridge (uterine artery)."',
        },
      ],
      recall: {
        question: 'Which palpable bony landmark guides a pudendal nerve block and defines Station 0 in labor?',
        options: [
          'Pubic tubercle',
          'Ischial spine',
          'Anterior superior iliac spine',
          'Iliac crest',
        ],
        answerIndex: 1,
        explanation:
          'The pudendal nerve hooks directly posterior to the ischial spine after passing beneath the sacrospinous ligament; the spine also marks Station 0 of fetal descent.',
      },
    },
  },
  {
    id: 'thigh_knee',
    peelOrder: 8,
    name: 'Femur & Knee',
    bodyName: 'Thigh & Knee',
    latinName: 'Femur & Genu',
    regionTag: 'Appendicular · Proximal Lower',
    color: '#eae4d8',
    views: ['skeleton', 'body'],
    meshNames: ['thigh_knee', 'femur', 'patella', 'knee', 'thigh', 'quadriceps', 'hamstring'],
    focusY: -0.92,
    focusDistance: 3.5,
    spotterHint:
      'Strongest, longest bone in the body angling medially from the hip toward the patella and weight-bearing tibial plateau.',
    topics: {
      osteology: {
        title: 'Femur, Patella & Knee Articulations',
        summary:
          'The femoral shaft angles medially so knees sit beneath the body’s center of mass; the patella increases quadriceps mechanical leverage.',
        points: [
          'Proximal landmarks: femoral head (fovea capitis), neck (~125°–130° angle of inclination), greater and lesser trochanters, and posterior linea aspera.',
          'Patella is the body’s largest sesamoid bone embedded inside the quadriceps tendon.',
          'Cruciate ligaments: ACL attaches anterior tibia → lateral femoral condyle (prevents anterior tibial glide); PCL prevents posterior glide.',
          'Medial meniscus is C-shaped and firmly attached to the tibial/medial collateral ligament (MCL) — injured more often than the mobile O-shaped lateral meniscus.',
        ],
      },
      muscles: {
        title: 'Three Thigh Compartments',
        summary:
          'Rigid intermuscular septa divide the thigh into anterior extensors, medial adductors, and posterior flexors.',
        points: [
          'Anterior compartment (femoral nerve, L2–L4): quadriceps femoris (rectus femoris + three vasti) extends the knee; sartorius flexes/abducts/laterally rotates hip.',
          'Medial compartment (obturator nerve, L2–L4): adductor longus, brevis, magnus (adductor part), gracilis, pectineus.',
          'Posterior compartment (sciatic nerve, L4–S3): hamstrings (biceps femoris, semitendinosus, semimembranosus) extend hip and flex knee.',
          'Popliteal fossa (diamond behind knee) carries tibial nerve, popliteal vein, and popliteal artery (superficial-to-deep: N-V-A).',
        ],
      },
      neurovascular: {
        title: 'Femoral Triangle & Circumflex Vessels',
        summary:
          'The femoral sheath houses vascular supply while arterial anastomoses dictate hip-fracture survival.',
        points: [
          'Femoral triangle contents (lateral-to-medial, NAVEL): Nerve, Artery, Vein, Empty space (lymphatics/femoral canal).',
          'Medial circumflex femoral artery (branch of profunda femoris) supplies MOST of the femoral head and neck.',
          'Femoral artery becomes the popliteal artery as it exits the adductor hiatus inside Hunter’s canal.',
          'Knee jerk reflex tests L3–L4 via the femoral nerve (patellar tendon strike).',
        ],
      },
      clinical: {
        title: 'Hip Fractures & ACL / Meniscal Trauma',
        summary:
          'Joint capsule attachments dictate whether a proximal femoral fracture heals or undergoes avascular necrosis.',
        points: [
          'Intracapsular femoral neck fracture disrupts retinacular branches of the medial circumflex femoral artery → high risk of AVN and classic shortened, externally rotated leg.',
          'Unhappy triad (valgus blow to lateral knee): tears ACL, MCL, and medial meniscus.',
          'Anterior drawer and Lachman tests evaluate ACL integrity; posterior drawer evaluates PCL.',
          'Baker’s (popliteal) cyst reflects synovial fluid bulging posteriorly behind the knee in osteoarthritis or meniscal tears.',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Femoral Q-Angle & Hip Kinetics',
          summary:
            'Narrower inter-acetabular spacing yields a lower Q-angle and slightly different patellofemoral stress vectors.',
          points: [
            'Normal male Q-angle (ASIS → center of patella → tibial tuberosity) averages ~10°–14°.',
            'Generally wider femoral neck cortical thickness and larger articular head diameter help absorb high-impact axial loading.',
            'Lower relative incidence of non-contact ACL rupture during pivoting sports compared to age-matched female athletes.',
          ],
        },
        female: {
          badge: 'Female Q-Angle, ACL Risk & Osteoporosis',
          summary:
            'A wider pelvis increases the lateral quadriceps pull angle and combines with hormonal/ligamentous biomechanics.',
          points: [
            'Normal female Q-angle averages ~14°–17°, increasing lateral patellofemoral tracking forces and predisposition to patellofemoral pain syndrome.',
            'Females face roughly 2–4× higher risk of non-contact ACL tears during cutting/landing tasks (narrower intercondylar notch, neuromuscular landing patterns, hormonal laxity).',
            'Postmenopausal loss of trabecular femoral neck bone markedly elevates fragility hip fracture incidence — a primary indication for DEXA bone-density screening.',
          ],
        },
      },
      viva: [
        {
          q: 'Which artery supplies the majority of the femoral head and neck, and why do intracapsular neck fractures risk avascular necrosis?',
          a: 'The medial circumflex femoral artery (via retinacular vessels ascending along the femoral neck). Intracapsular fractures shear these vessels, leaving only the small artery to the head (foveal artery).',
        },
        {
          q: 'What is the Q-angle, and why is it typically higher in females?',
          a: 'The angle between a line from ASIS to mid-patella and a line from mid-patella to tibial tuberosity. A wider female pelvis positions the hips further apart relative to the knees, increasing the angle (~14°–17° vs. ~10°–14°).',
        },
      ],
      recall: {
        question: 'Which three structures constitute the classic "unhappy triad" of knee injury from a lateral blow?',
        options: [
          'PCL, LCL, lateral meniscus',
          'ACL, MCL, medial meniscus',
          'ACL, LCL, lateral meniscus',
          'Patellar tendon, PCL, MCL',
        ],
        answerIndex: 1,
        explanation:
          'A forceful lateral valgus impact stretches the medial side and twists the flexed knee, tearing the ACL, medial collateral ligament (MCL), and tightly anchored medial meniscus.',
      },
    },
  },
  {
    id: 'leg_foot',
    peelOrder: 9,
    name: 'Tibia, Fibula & Foot',
    bodyName: 'Leg & Foot',
    latinName: 'Crus & Pes',
    regionTag: 'Appendicular · Distal Lower',
    color: '#e6dfd3',
    views: ['skeleton', 'body'],
    meshNames: ['leg_foot', 'tibia', 'fibula', 'leg', 'calf', 'ankle', 'foot', 'tarsal'],
    focusY: -1.78,
    focusDistance: 3.3,
    spotterHint:
      'Medial weight-bearing tibia paired with slender lateral fibula articulating across talus, calcaneus, and arched forefoot.',
    topics: {
      osteology: {
        title: 'Tibia, Fibula, Ankle Mortise & Arches',
        summary:
          'The tibia carries body weight into the talus while the fibula stabilizes the ankle mortise and anchors lateral muscles.',
        points: [
          'Tarsals (7 bones): talus (articulates with tibia/fibula), calcaneus (heel, Achilles attachment), navicular, cuboid, and 3 cuneiforms.',
          'Ankle mortise: distal tibial plafond, medial malleolus, and lateral fibular malleolus clamp around the trochlea of the talus (widest anteriorly).',
          'Medial longitudinal arch (highest; maintained by spring ligament, plantar aponeurosis, tibialis posterior) absorbs impact during walking.',
          'Common fibular (peroneal) nerve winds tightly around the fibular neck — vulnerable to lateral casts or direct blows.',
        ],
      },
      muscles: {
        title: 'Four Leg Compartments & Reflexes',
        summary:
          'Tight deep fascia splits the leg into four compartments, each linked to a single dedicated motor nerve.',
        points: [
          'Anterior compartment (deep fibular nerve): dorsiflexes ankle & extends toes (tibialis anterior, EHL, EDL).',
          'Lateral compartment (superficial fibular nerve): everts foot (fibularis longus & brevis).',
          'Superficial posterior (tibial nerve): plantarflexes ankle (gastrocnemius, soleus via calcaneal/Achilles tendon).',
          'Deep posterior (tibial nerve): plantarflexes, inverts (tibialis posterior), and flexes toes; ankle jerk reflex tests S1–S2.',
        ],
      },
      neurovascular: {
        title: 'Tibial Pulses & Foot Innervation',
        summary:
          'Posterior tibial and dorsalis pedis pulses anchor routine peripheral vascular exams.',
        points: [
          'Dorsalis pedis pulse (continuation of anterior tibial artery): palpated on the dorsum of the foot just lateral to extensor hallucis longus tendon.',
          'Posterior tibial pulse: palpated directly posterior to the medial malleolus inside the tarsal tunnel (Tom, Dick, And Very Nervous Harry).',
          'Deep fibular nerve supplies sensation ONLY to the first dorsal web space between great and second toes.',
          'Great saphenous vein (drains medial arch → femoral vein) ascends ANTERIOR to the medial malleolus; small saphenous ascends POSTERIOR to the lateral malleolus.',
        ],
      },
      clinical: {
        title: 'Compartment Syndrome, Sprains & Foot Drop',
        summary:
          'Inelastic crural fascia turns swelling into an emergency, while ankle ligaments fail in predictable inversion patterns.',
        points: [
          'Acute compartment syndrome ("6 Ps": pain out of proportion on passive stretch, paresthesia, pallor, pulselessness, paralysis, poikilothermia) requires emergency fasciotomy.',
          'Common fibular nerve injury at the fibular neck causes foot drop (loss of dorsiflexion & eversion) with a high-stepping gait.',
          'Inversion ankle sprains most commonly tear the anterior talofibular ligament (ATFL) on the lateral ankle.',
          'Deep vein thrombosis (DVT) originates frequently in deep soleal venous sinuses; prolonged immobility and venous stasis elevate pulmonary embolism risk.',
        ],
      },
      sexSpecific: {
        male: {
          badge: 'Male Lower Leg & Load Characteristics',
          summary:
            'Higher average tendon cross-sectional area pairs with elevated incidence of acute Achilles rupture during midlife athletics.',
          points: [
            'Achilles tendon rupture (positive Thompson calf-squeeze test) occurs more commonly in males aged 30–50 during sudden push-off sports.',
            'Gouty podagra (monosodium urate crystals in the first metatarsophalangeal joint) displays substantially higher prevalence in men.',
            'Heavier distal tibial cortical shell reduces early fragility fracture risk compared with postmenopausal cohorts.',
          ],
        },
        female: {
          badge: 'Female Lower Leg Venous & Arch Dynamics',
          summary:
            'Hormonal ligament shifts, pregnancy-related venous compression, and footwear biomechanics shape distal lower-limb pathology.',
          points: [
            'Chronic venous insufficiency and lower-limb varicose veins are markedly more prevalent in multiparous females due to gravid uterine compression of the iliac veins/IVC and progesterone-mediated venodilation.',
            'Hallux valgus (bunion) and plantar fasciitis occur more frequently alongside forefoot loading patterns and intrinsic ligament laxity.',
            'Pregnancy increases hypercoagulability and pelvic venous stasis — requiring vigilance for unilateral calf swelling/DVT.',
          ],
        },
      },
      viva: [
        {
          q: 'Where do you palpate the dorsalis pedis pulse and the posterior tibial pulse?',
          a: 'Dorsalis pedis on the dorsum of the foot just lateral to the extensor hallucis longus tendon; posterior tibial immediately posterior and inferior to the medial malleolus.',
        },
        {
          q: 'What motor and sensory deficits follow injury to the common fibular nerve at the fibular neck?',
          a: 'Loss of ankle dorsiflexion and eversion (foot drop / steppage gait) plus sensory loss across the lateral lower leg and dorsum of the foot including the first web space.',
        },
      ],
      recall: {
        question: 'Which lateral ankle ligament is most frequently torn during a typical inversion ankle sprain?',
        options: [
          'Deltoid ligament',
          'Anterior talofibular ligament (ATFL)',
          'Calcaneofibular ligament',
          'Spring (plantar calcaneonavicular) ligament',
        ],
        answerIndex: 1,
        explanation:
          'The ATFL is the weakest lateral stabilizing ligament of the ankle and resists inversion/plantarflexion, making it the first structure injured in inversion sprains.',
      },
    },
  },
]