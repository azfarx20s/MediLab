import React, { useMemo, useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const GENERIC_NAMES =
  /^(mesh|primitive|node|geometry|object|scene|root|group|untitled|default)(_?\d+)?$/i

const HELPER_NAME_RE =
  /^(label|arrow|camera|lamp|light|grid|text|annotation|callout|pointer|helper)(\b|_|\d)|\.(label|text)\b|leader\s*line|reference\s*line|reference\s*plane/i

const SMALL_WORDS = new Set(['of', 'the', 'and', 'in', 'to', 'for', 'by', 'on', 'with'])

// Shared module-level materials (~15 bases + subtle warm highlights; no per-mesh cloning)
let SHARED_PALETTE = null

function getPalette() {
  if (SHARED_PALETTE) return SHARED_PALETTE

  const mk = (color, roughness, metalness = 0.04, extra = {}) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      ...extra,
    })

  const solid = {
    bone: mk('#DECFA8', 0.64, 0.03),
    muscle: mk('#9E332E', 0.56, 0.04),
    artery: mk('#C41E2B', 0.34, 0.06),
    vein: mk('#245EA8', 0.36, 0.06),
    vesselOther: mk('#4B8B88', 0.42, 0.05),
    nerve: mk('#D9AD3E', 0.48, 0.04),
    brain: mk('#D9B49F', 0.58, 0.02),
    organHeart: mk('#982328', 0.38, 0.06),
    organLiver: mk('#6B2D26', 0.42, 0.05),
    organLung: mk('#C77E7E', 0.62, 0.02),
    organGi: mk('#CC8C6B', 0.52, 0.03),
    organKidney: mk('#7D352E', 0.44, 0.04),
    organGall: mk('#66884B', 0.46, 0.04),
    organDefault: mk('#B86252', 0.5, 0.03),
    skin: mk('#D4A68B', 0.68, 0.02),
  }

  const systemCopies = {
    skeleton: {},
    organs: {},
    muscles: {},
    nerves: {},
    vessels: {},
  }
  const highlighted = {}

  Object.entries(solid).forEach(([slot, baseMat]) => {
    const hl = baseMat.clone()
    hl.color.offsetHSL(0, 0.04, 0.09)
    hl.emissive.copy(baseMat.color)
    hl.emissiveIntensity = 0.28
    hl.transparent = false
    hl.opacity = 1
    hl.depthWrite = true
    highlighted[slot] = hl

    Object.keys(systemCopies).forEach((sysId) => {
      systemCopies[sysId][slot] = baseMat.clone()
    })
  })

  SHARED_PALETTE = {
    solid,
    systemCopies,
    highlighted,
    ghost: new THREE.MeshStandardMaterial({
      color: '#7C8DA6',
      roughness: 0.85,
      metalness: 0,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
    }),
  }

  return SHARED_PALETTE
}

function cleanOrganLabel(rawName) {
  let s = (rawName || '').trim()
  s = s.replace(/^(3d-)?vh[-_][mf][-_]/i, '')
  s = s.replace(/\.\d{3}$/, '')

  let side = ''
  if (/(?:[._\s-]|\()(l|left)\)?$/i.test(s)) {
    side = ' (L)'
    s = s.replace(/(?:[._\s-]|\()(l|left)\)?$/i, '')
  } else if (/(?:[._\s-]|\()(r|right)\)?$/i.test(s)) {
    side = ' (R)'
    s = s.replace(/(?:[._\s-]|\()(r|right)\)?$/i, '')
  }

  s = s.replace(/\)\s+\d+$/, ')')
  while (s.startsWith('(') && s.endsWith(')')) {
    s = s.slice(1, -1).trim()
  }

  s = s.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()

  const titled = s
    .split(' ')
    .map((word, idx) => {
      const lower = word.toLowerCase()
      if (idx > 0 && SMALL_WORDS.has(lower)) return lower
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(' ')

  return `${titled}${side}`.trim() || 'Anatomical Structure'
}

function detectBodyRegion(label, worldY) {
  const s = (label || '').toLowerCase()
  if (/(skull|cranium|face|facial|mandib|maxilla|zygoma|orbit|frontal|parietal|temporal|occipital|brain|cerebr|cerebell|eye|ear|nose|nasal|parotid|tongue|jaw|neck|cervic|trachea|larynx|pharynx|thyroid|carotid|jugular)/.test(s)) {
    return 'Head & Neck'
  }
  if (/(pector|thorax|thoracic|chest|rib|costa|sternum|manubrium|xiphoid|heart|\bcor\b|lung|pulmon|bronch|aorta|clavic|scapul|breast|mammary|serratus|intercostal|diaphragm)/.test(s)) {
    return 'Chest / Thorax'
  }
  if (/(abdom|stomach|gastr|liver|hepat|spleen|pancrea|gallbladder|kidney|renal|adrenal|intestin|colon|bowel|duoden|jejun|ileum|rectus|oblique|lumbar|umbilic|transversus)/.test(s)) {
    return 'Abdomen'
  }
  if (/(pelv|hip|sacr|coccyx|ilium|ischium|pubis|glute|bladder|prostate|uterus|ovary|inguinal|perine)/.test(s)) {
    return 'Pelvis & Hip'
  }
  if (/(humer|deltoid|bicep|tricep|brachi|elbow|forearm|radius|ulna|wrist|carpal|hand|finger|thumb|palm|phalan)/.test(s)) {
    return 'Upper Limb'
  }
  if (/(femur|thigh|quad|sartor|hamstring|knee|patella|tibia|fibula|calf|gastroc|soleus|ankle|tarsal|foot|toe|plantar|poplit)/.test(s)) {
    return 'Lower Limb'
  }
  if (worldY > 1.48) return 'Head & Neck'
  if (worldY > 0.78) return 'Chest / Thorax'
  if (worldY > 0.25) return 'Abdomen'
  if (worldY > -0.18) return 'Pelvis & Hip'
  return 'Lower Limb'
}

function getBestMeshName(mesh) {
  let curr = mesh
  for (let depth = 0; depth < 4 && curr; depth++) {
    const candidate = (curr.name || '').trim()
    if (candidate && !GENERIC_NAMES.test(candidate) && curr.type !== 'Scene') {
      return candidate
    }
    curr = curr.parent
  }
  return mesh.name || `Structure ${mesh.id}`
}

function guessCategoryFromName(label) {
  const s = label.toLowerCase()
  if (/(skin|integument|epiderm|derm|adipose|subcut|body surface)/.test(s)) return 'skin'
  if (/(artery|arteria|arterial|vein|vena|venous|aorta|cava|vessel|blood|vascular|carotid|jugular|portal)/.test(s)) return 'vessels'
  if (/(nerve|nervus|neural|brain|cerebr|cerebell|spinal cord|plexus|ganglion|sciatic|ischiad|vagus|medulla|pons|thalamus)/.test(s)) return 'nerves'
  if (/(bone|\bos\b|ossa|skull|cranium|mandible|maxilla|vertebra|spine|rib|costa|sternum|clavic|scapul|humerus|radius|ulna|carpal|metacarpal|phalan|pelvis|ilium|ischium|pubis|sacrum|coccyx|femur|patella|tibia|fibula|tarsal|metatarsal|skeleton|skeletal|cartilage|hyoid)/.test(s)) return 'bones'
  if (/(muscle|musculus|muscular|fascia|tendon|ligament|bicep|tricep|deltoid|pectoral|glute|quadricep|hamstring|gastroc|diaphragm)/.test(s)) return 'muscles'
  return 'organs'
}

function resolveCategory(systemId, label) {
  if (systemId === 'skeleton') return 'bones'
  if (systemId === 'muscles') return 'muscles'
  if (systemId === 'vessels') return 'vessels'
  if (systemId === 'nerves') return 'nerves'
  if (systemId === 'organs') return 'organs'
  return guessCategoryFromName(label)
}

function pickMaterialSlot(category, label) {
  const s = label.toLowerCase()
  if (category === 'bones') return 'bone'
  if (category === 'muscles') return 'muscle'
  if (category === 'skin') return 'skin'
  if (category === 'vessels') {
    if (/(vein|vena|venous|jugular|cava|portal|sinus)/.test(s) && !/(artery|arteria|aorta)/.test(s)) {
      return 'vein'
    }
    if (/(lymph|duct|cisterna)/.test(s)) return 'vesselOther'
    return 'artery'
  }
  if (category === 'nerves') {
    if (/(brain|cerebr|cerebell|thalam|cortex|gyrus|lobe|hippocamp|amygdala|pons|medulla|midbrain|pituitary|hypothalam)/.test(s)) {
      return 'brain'
    }
    return 'nerve'
  }
  if (/(heart|\bcor\b|myocard|atrium|ventricle|pericard)/.test(s)) return 'organHeart'
  if (/(liver|hepat|spleen|splen)/.test(s)) return 'organLiver'
  if (/(lung|pulmon|bronch|trachea|larynx|pleura)/.test(s)) return 'organLung'
  if (/(kidney|renal|nephr|adrenal|suprarenal)/.test(s)) return 'organKidney'
  if (/(gallbladder|bile|biliary|cholecyst)/.test(s)) return 'organGall'
  if (/(stomach|gastr|intestin|colon|bowel|duoden|jejun|ileum|cecum|rectum|esophag|oesophag|pancrea)/.test(s)) {
    return 'organGi'
  }
  return 'organDefault'
}

export default function RealGLBBody({
  url,
  systemId = 'custom',
  sharedTransform = null,
  onTransformReady = null,
  peelOpacity = 1,
  explodeAmount = 0,
  selectedKeys = [],
  separateSelected = false,
  isolatedKey = null,
  isolatedCategory = 'all',
  hiddenKeys = [],
  onSelectOrgan,
  onOrgansDiscovered,
}) {
  const gltf = useGLTF(url)
  const { invalidate } = useThree()
  const animRef = useRef({ factorMap: new Map(), active: false })
  const selectedSetRef = useRef(new Set())
  const explodeRef = useRef(explodeAmount)
  const separateRef = useRef(separateSelected)

  useEffect(() => {
    selectedSetRef.current = new Set(selectedKeys)
    explodeRef.current = explodeAmount
    separateRef.current = separateSelected
    animRef.current.active = true
    invalidate()
  }, [selectedKeys, explodeAmount, separateSelected, invalidate])

  const {
    clonedScene,
    offset,
    scale,
    computedTransform,
    meshRecords,
    systemBaseMaterials,
    uniqueOrgans,
  } = useMemo(() => {
    const palette = getPalette()
    const root = gltf.scene.clone(true)
    root.position.set(0, 0, 0)
    root.updateMatrixWorld(true)

    const isCustom = systemId === 'custom'
    const ownBox = new THREE.Box3()
    const rawMeshes = []
    const organBoxes = new Map()
    const organMap = new Map()

    root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return
      const posAttr = obj.geometry.attributes?.position
      if (!posAttr || posAttr.count === 0) {
        obj.visible = false
        return
      }

      const rawName = getBestMeshName(obj)
      if (HELPER_NAME_RE.test(rawName)) {
        obj.visible = false
        return
      }

      if (!obj.geometry.boundingBox) {
        obj.geometry.computeBoundingBox()
      }
      const hasBox = obj.geometry.boundingBox && !obj.geometry.boundingBox.isEmpty()
      const meshBox = hasBox
        ? obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld)
        : new THREE.Box3()

      if (hasBox) {
        ownBox.union(meshBox)
      }

      const label = cleanOrganLabel(rawName)
      const key = `${systemId}::${label.toLowerCase()}`
      const category = resolveCategory(systemId, label)

      if (!organBoxes.has(key)) {
        organBoxes.set(key, meshBox.clone())
      } else if (hasBox) {
        organBoxes.get(key).union(meshBox)
      }

      if (!organMap.has(key)) {
        organMap.set(key, { key, label, category, systemId, count: 1 })
      } else {
        organMap.get(key).count += 1
      }

      rawMeshes.push({ mesh: obj, key, label, category })
    })

    const ownSize = new THREE.Vector3()
    const ownCenter = new THREE.Vector3()
    if (!ownBox.isEmpty()) {
      ownBox.getSize(ownSize)
      ownBox.getCenter(ownCenter)
    }
    const ownMaxDim = Math.max(ownSize.x, ownSize.y, ownSize.z) || 1
    const ownScale = 3.65 / ownMaxDim
    const ownOffset = [-ownCenter.x, -ownCenter.y, -ownCenter.z]

    const ownTf = {
      bodyCenter: { x: ownCenter.x, y: ownCenter.y, z: ownCenter.z },
      maxDim: ownMaxDim,
      scale: ownScale,
      offset: ownOffset,
    }

    const activeTf = sharedTransform || ownTf
    const bodyCenter = new THREE.Vector3(
      activeTf.bodyCenter.x,
      activeTf.bodyCenter.y,
      activeTf.bodyCenter.z
    )
    const pullDistance = activeTf.maxDim * 0.16

    const records = []
    const usedBaseMats = new Set()
    const tmpCenter = new THREE.Vector3()
    const tmpInv = new THREE.Matrix4()
    const tmpP0 = new THREE.Vector3()
    const tmpP1 = new THREE.Vector3()

    rawMeshes.forEach(({ mesh, key, label, category }) => {
      mesh.castShadow = false
      mesh.receiveShadow = false
      mesh.userData.organKey = key
      mesh.userData.organLabel = label
      mesh.userData.organCategory = category

      const slot = pickMaterialSlot(category, label)
      const solidMat = palette.solid[slot] || palette.solid.organDefault
      const highlightMat = palette.highlighted[slot] || palette.highlighted.organDefault

      let baseMat = solidMat
      if (isCustom) {
        const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
        const hasTexture = Boolean(origMat?.map)
        const c = origMat?.color
        const isPlainWhite = !c || (c.r > 0.9 && c.g > 0.9 && c.b > 0.9)
        baseMat = hasTexture || !isPlainWhite ? origMat : solidMat
      } else {
        baseMat = palette.systemCopies[systemId]?.[slot] || solidMat
      }

      mesh.material = baseMat
      usedBaseMats.add(baseMat)

      const oBox = organBoxes.get(key)
      if (oBox && !oBox.isEmpty()) {
        oBox.getCenter(tmpCenter)
      } else {
        tmpCenter.copy(bodyCenter)
      }

      const dir = tmpCenter.clone().sub(bodyCenter)
      if (dir.lengthSq() < 1e-4) {
        dir.set(0, 0.12, 1).normalize()
      } else {
        dir.normalize()
      }

      const worldPull = dir.multiplyScalar(pullDistance)
      const localDelta = new THREE.Vector3()
      if (mesh.parent) {
        tmpInv.copy(mesh.parent.matrixWorld).invert()
        tmpP0.copy(tmpCenter).applyMatrix4(tmpInv)
        tmpP1.copy(tmpCenter).add(worldPull).applyMatrix4(tmpInv)
        localDelta.copy(tmpP1).sub(tmpP0)
      } else {
        localDelta.copy(worldPull)
      }

      records.push({
        mesh,
        key,
        category,
        baseMat,
        solidMat,
        highlightMat,
        origPos: mesh.position.clone(),
        localDelta,
      })
    })

    const organsList = Array.from(organMap.values()).sort((a, b) =>
      a.label.localeCompare(b.label)
    )

    return {
      clonedScene: root,
      offset: activeTf.offset,
      scale: activeTf.scale,
      computedTransform: ownTf,
      meshRecords: records,
      systemBaseMaterials: Array.from(usedBaseMats),
      uniqueOrgans: organsList,
    }
  }, [gltf.scene, systemId, sharedTransform])

  useEffect(() => {
    if (onTransformReady && !sharedTransform) {
      onTransformReady(computedTransform)
    }
  }, [onTransformReady, sharedTransform, computedTransform])

  useEffect(() => {
    animRef.current.factorMap = new Map()
    animRef.current.active = true
    if (onOrgansDiscovered) {
      onOrgansDiscovered(systemId, uniqueOrgans)
    }
    invalidate()
  }, [systemId, uniqueOrgans, onOrgansDiscovered, invalidate])

  // Update shared material opacity only when value actually changes
  useEffect(() => {
    const isTransparent = peelOpacity < 0.99
    let changed = false
    systemBaseMaterials.forEach((mat) => {
      if (!mat) return
      const flip = mat.transparent !== isTransparent
      if (mat.opacity !== peelOpacity || flip) {
        mat.opacity = peelOpacity
        mat.transparent = isTransparent
        mat.depthWrite = !isTransparent
        if (flip) mat.needsUpdate = true
        changed = true
      }
    })
    if (changed) invalidate()
  }, [systemBaseMaterials, peelOpacity, invalidate])

  // Only re-loop all meshes when visibility threshold flips, not on every peel tick
  const hideByPeel = peelOpacity <= 0.025

  useEffect(() => {
    const palette = getPalette()
    const hiddenSet = new Set(hiddenKeys)
    const selectedSet = new Set(selectedKeys)

    for (let i = 0; i < meshRecords.length; i++) {
      const rec = meshRecords[i]
      if (hiddenSet.has(rec.key) || hideByPeel) {
        rec.mesh.visible = false
        continue
      }
      rec.mesh.visible = true

      if (isolatedKey) {
        rec.mesh.material = rec.key === isolatedKey ? rec.highlightMat : palette.ghost
      } else if (isolatedCategory && isolatedCategory !== 'all') {
        rec.mesh.material = rec.category === isolatedCategory ? rec.solidMat : palette.ghost
      } else if (selectedSet.has(rec.key)) {
        rec.mesh.material = rec.highlightMat
      } else {
        rec.mesh.material = rec.baseMat
      }
    }
    invalidate()
  }, [meshRecords, hideByPeel, selectedKeys, isolatedKey, isolatedCategory, hiddenKeys, invalidate])

  // Zero GPU/CPU work once explode or pull animation settles
  useFrame((_, delta) => {
    if (!animRef.current.active) return
    const step = Math.min(delta * 9, 1)
    const factors = animRef.current.factorMap
    const selectedSet = selectedSetRef.current
    const explode = explodeRef.current
    const separate = separateRef.current
    let stillMoving = false

    for (let i = 0; i < meshRecords.length; i++) {
      const rec = meshRecords[i]
      const isPulledOut = separate && selectedSet.has(rec.key)
      const target = explode + (isPulledOut ? 0.85 : 0)
      const current = factors.get(rec.mesh.uuid) ?? 0
      const diff = target - current

      if (Math.abs(diff) < 0.002) {
        if (current !== target) {
          factors.set(rec.mesh.uuid, target)
          rec.mesh.position.copy(rec.origPos).addScaledVector(rec.localDelta, target)
        }
        continue
      }

      stillMoving = true
      const next = current + diff * step
      factors.set(rec.mesh.uuid, next)
      rec.mesh.position.copy(rec.origPos).addScaledVector(rec.localDelta, next)
    }

    if (stillMoving) {
      invalidate()
    } else {
      animRef.current.active = false
      invalidate()
    }
  })

  const handleClick = (e) => {
    if (e.delta > 5) return
    e.stopPropagation()

    const mesh = e.object
    const key = mesh?.userData?.organKey
    const label = mesh?.userData?.organLabel
    const category = mesh?.userData?.organCategory
    if (!key || !onSelectOrgan) return

    let center = [e.point.x, e.point.y, e.point.z]
    let distance = 2.05

    if (mesh.geometry) {
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
      if (!mesh.geometry.boundingBox.isEmpty()) {
        mesh.updateWorldMatrix(true, false)
        const box = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
        const boxCenter = new THREE.Vector3()
        const boxSize = new THREE.Vector3()
        box.getCenter(boxCenter)
        box.getSize(boxSize)
        const maxDim = Math.max(boxSize.x, boxSize.y, boxSize.z)
        if (maxDim < 1.15) {
          center = [boxCenter.x, boxCenter.y, boxCenter.z]
        }
        distance = THREE.MathUtils.clamp(maxDim * 3.1, 1.45, 3.2)
      }
    }

    const region = detectBodyRegion(label, center[1])
    onSelectOrgan({ key, label, category, region, focusCenter: center, focusDistance: distance })
  }

  return (
    <group position={[0, 0.36, 0]} scale={scale}>
      <primitive
        object={clonedScene}
        position={offset}
        onClick={handleClick}
      />
    </group>
  )
}