import React, { useRef, useEffect, useState, useCallback, useMemo, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import {
  Plus,
  Minus,
  Upload,
  ArrowLeft,
  X,
  AlertCircle,
  Layers,
  Eye,
  EyeOff,
  Focus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Copy,
  Check,
  Loader2,
  BookOpen,
} from 'lucide-react'
import * as THREE from 'three'
import RealGLBBody from './RealGLBBody'
import LayeredBody3D from './LayeredBody3D'
import HeartThoraxModel from './HeartThoraxModel'
import ModelErrorBoundary from './ModelErrorBoundary'

const SYSTEM_CONFIG = [
  { id: 'skeleton', label: 'Bone', url: '/models/skeleton.glb', sizeLabel: '7.8 MB', category: 'bones' },
  { id: 'organs', label: 'Organs', url: '/models/organs.glb', sizeLabel: '14 MB', category: 'organs' },
  { id: 'muscles', label: 'Muscles', url: '/models/muscles.glb', sizeLabel: '21.5 MB', category: 'muscles' },
  { id: 'nerves', label: 'Nerves', url: '/models/nerves.glb', sizeLabel: '31.3 MB', category: 'nerves' },
  { id: 'vessels', label: 'Vessels', url: '/models/vessels.glb', sizeLabel: '55.2 MB', category: 'vessels' },
]

const SYSTEM_TABS = [
  { id: 'all', label: 'All' },
  { id: 'bones', label: 'Bones' },
  { id: 'organs', label: 'Organs' },
  { id: 'muscles', label: 'Muscles' },
  { id: 'nerves', label: 'Nerves' },
  { id: 'vessels', label: 'Vessels' },
]

const REGION_EXPLORE_OPTIONS = [
  { id: 'skin', label: 'Skin Layers', sysId: null },
  { id: 'muscles', label: 'Muscles', sysId: 'muscles' },
  { id: 'vessels', label: 'Vessels', sysId: 'vessels' },
  { id: 'nerves', label: 'Nerves', sysId: 'nerves' },
  { id: 'organs', label: 'Organs', sysId: 'organs' },
  { id: 'bones', label: 'Bone', sysId: 'skeleton' },
]

const MAX_RENDERED_ROWS = 80

const DEFAULT_CAM_POS = new THREE.Vector3(0.65, 0.35, 7.6)
const DEFAULT_CAM_TARGET = new THREE.Vector3(0, 0.14, 0)

function matchAtlasPart(label, category, data = []) {
  const s = (label || '').toLowerCase()
  const find = (id) => data.find((item) => item.id === id) || null

  if (category === 'bones') {
    if (/(skull|cranium|frontal|parietal|temporal|occipital|sphenoid|ethmoid|mandib|maxilla|zygoma|nasal|orbit|hyoid|vomer)/.test(s)) {
      return find('skull')
    }
    if (/(pelv|ilium|ischium|pubis|sacr|coccyx|coxae|hip bone)/.test(s)) {
      return find('pelvis')
    }
    if (/(vertebra|spine|rib|costa|sternum|manubrium|xiphoid|clavic|scapul|thorax|atlas|axis)/.test(s)) {
      return find('spine-thorax')
    }
    return find('limbs')
  }
  if (category === 'muscles') return find('muscles')
  if (category === 'vessels') return find('blood')
  if (category === 'nerves') return find('nerves')
  if (category === 'skin') return find('skin')
  return find('organs')
}

function getSystemOpacity(systemId, peelAmount, xrayMuscles, focusedLayer, activeCount) {
  if (focusedLayer && activeCount > 1) {
    if (focusedLayer === 'muscles') {
      return systemId === 'muscles' ? 1 : 0.35
    }
    const targetSys = focusedLayer === 'bones' ? 'skeleton' : focusedLayer
    if (systemId === targetSys) return 1
    if (systemId === 'muscles') return 0.14
    return 0.28
  }

  if (xrayMuscles && systemId === 'muscles' && activeCount > 1) {
    return 0.28
  }

  if (peelAmount <= 0.02 || activeCount <= 1) return 1

  const fade = (start, end) => {
    if (peelAmount <= start) return 1
    if (peelAmount >= end) return 0
    const t = (peelAmount - start) / (end - start)
    return 1 - t * t * (3 - 2 * t)
  }

  if (systemId === 'muscles') return fade(0.08, 0.35)
  if (systemId === 'vessels') return fade(0.32, 0.58)
  if (systemId === 'nerves') return fade(0.55, 0.78)
  if (systemId === 'organs') return fade(0.75, 0.94)
  return 1
}

// Keeps OrbitControls momentum smooth in demand mode, then drops GPU load to 0% at rest
function DemandDampingBridge({ controlsRef, wakeRef, invalidateRef }) {
  const { invalidate } = useThree()
  const prevPos = useRef(new THREE.Vector3())
  const prevTarget = useRef(new THREE.Vector3())
  const initialized = useRef(false)

  useEffect(() => {
    invalidateRef.current = invalidate
    return () => {
      invalidateRef.current = () => {}
    }
  }, [invalidate, invalidateRef])

  useFrame(() => {
    const controls = controlsRef.current
    if (!controls) return
    const cam = controls.object
    const target = controls.target

    if (!initialized.current) {
      prevPos.current.copy(cam.position)
      prevTarget.current.copy(target)
      initialized.current = true
      return
    }

    const moved =
      prevPos.current.distanceToSquared(cam.position) > 1e-6 ||
      prevTarget.current.distanceToSquared(target) > 1e-6

    prevPos.current.copy(cam.position)
    prevTarget.current.copy(target)

    if (moved || performance.now() < wakeRef.current) {
      invalidate()
    }
  })

  return null
}

function FloorShadow() {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62)
    grad.addColorStop(0, 'rgba(4, 7, 12, 0.58)')
    grad.addColorStop(0.5, 'rgba(4, 7, 12, 0.18)')
    grad.addColorStop(1, 'rgba(4, 7, 12, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(canvas)
  }, [])

  useEffect(() => () => tex.dispose(), [tex])

  return (
    <mesh position={[0, -1.48, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
      <planeGeometry args={[4.0, 4.0]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  )
}

function SystemLoadNotifier({ id, onChange }) {
  useEffect(() => {
    onChange(id, true)
    return () => onChange(id, false)
  }, [id, onChange])
  return null
}

function LoadingWireframe() {
  const ref = useRef()
  const { invalidate } = useThree()
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 1.1
      ref.current.rotation.x += delta * 0.45
      invalidate()
    }
  })
  return (
    <mesh ref={ref} position={[0, 0.36, 0]}>
      <octahedronGeometry args={[0.9, 1]} />
      <meshStandardMaterial color="#8fa5c8" wireframe />
    </mesh>
  )
}

function CameraRig({
  controlsRef,
  microView,
  showHeartCutaway,
  focusGoal,
  resetSignal,
  zoomRequest,
  onZoomHandled,
  cancelSignal,
}) {
  const { size, invalidate } = useThree()
  const isTransitioning = useRef(false)
  const desiredPos = useRef(DEFAULT_CAM_POS.clone())
  const desiredTarget = useRef(DEFAULT_CAM_TARGET.clone())
  const lastViewKeyRef = useRef(null)
  const lastResetRef = useRef(resetSignal)
  const lastFocusTsRef = useRef(null)

  useEffect(() => {
    isTransitioning.current = false
  }, [cancelSignal])

  useEffect(() => {
    if (!focusGoal || !controlsRef.current || lastFocusTsRef.current === focusGoal.ts) return
    lastFocusTsRef.current = focusGoal.ts

    const cam = controlsRef.current.object
    const oldTarget = controlsRef.current.target
    const viewDir = cam.position.clone().sub(oldTarget)
    if (viewDir.lengthSq() < 1e-4) {
      viewDir.set(0.15, 0.08, 1)
    }
    viewDir.normalize()

    const tVec = new THREE.Vector3(...focusGoal.center)
    desiredTarget.current.copy(tVec)
    desiredPos.current.copy(tVec).addScaledVector(viewDir, focusGoal.distance)
    isTransitioning.current = true
    invalidate()
  }, [focusGoal, controlsRef, invalidate])

  useEffect(() => {
    const viewKey = `${microView}:${showHeartCutaway}`
    const viewChanged = lastViewKeyRef.current !== viewKey
    const resetClicked = lastResetRef.current !== resetSignal

    if (!viewChanged && !resetClicked) return
    lastViewKeyRef.current = viewKey
    lastResetRef.current = resetSignal

    const aspect = size.width / Math.max(size.height, 1)
    const distScale = aspect < 0.75 ? 1.25 : 1.0

    if (showHeartCutaway) {
      desiredTarget.current.set(0, 0.08, 0)
      desiredPos.current.set(4.5 * distScale, 1.8, 6.0 * distScale)
    } else if (microView === 'skin') {
      desiredTarget.current.set(0, 0, 0)
      desiredPos.current.set(2.4, 1.25, 6.2 * distScale)
    } else if (microView === 'blood') {
      desiredTarget.current.set(0, 0, 0)
      desiredPos.current.set(1.2, 0.35, 6.6 * distScale)
    } else {
      desiredTarget.current.copy(DEFAULT_CAM_TARGET)
      desiredPos.current.set(
        DEFAULT_CAM_POS.x,
        DEFAULT_CAM_POS.y,
        DEFAULT_CAM_POS.z * distScale
      )
    }
    isTransitioning.current = true
    invalidate()
  }, [microView, showHeartCutaway, resetSignal, size.width, size.height, invalidate])

  useEffect(() => {
    if (!zoomRequest || !controlsRef.current) return
    const cam = controlsRef.current.object
    const target = controlsRef.current.target
    const dir = cam.position.clone().sub(target)
    const nextLength = THREE.MathUtils.clamp(
      dir.length() + (zoomRequest.dir === 'in' ? -0.95 : 0.95),
      1.1,
      13.5
    )
    dir.setLength(nextLength)
    desiredPos.current.copy(target).add(dir)
    desiredTarget.current.copy(target)
    isTransitioning.current = true
    invalidate()
    onZoomHandled()
  }, [zoomRequest, controlsRef, onZoomHandled, invalidate])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls || !isTransitioning.current) return
    const speed = Math.min(delta * 5.5, 1)
    controls.target.lerp(desiredTarget.current, speed)
    controls.object.position.lerp(desiredPos.current, speed * 0.9)
    controls.update()
    if (
      controls.target.distanceTo(desiredTarget.current) < 0.012 &&
      controls.object.position.distanceTo(desiredPos.current) < 0.03
    ) {
      isTransitioning.current = false
      invalidate()
    } else {
      invalidate()
    }
  })

  return null
}

export default function Scene3D({
  data,
  heartData = [],
  peelAmount = 0,
  sex = 'male',
  microView = 'body',
  showHeartCutaway = false,
  onExitHeartCutaway,
  selectedPart,
  spotterMode = false,
  onSelect,
  onClearSelection,
}) {
  const controlsRef = useRef()
  const canvasBoxRef = useRef(null)
  const fileInputRef = useRef(null)
  const activeBlobUrlRef = useRef(null)
  const wakeRef = useRef(0)
  const invalidateRef = useRef(() => {})

  // Detect touch device synchronously so mobile initializes a lightweight WebGL context from frame 1
  const [isMobileTouch, setIsMobileTouch] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: none) and (pointer: coarse)').matches
      : false
  )
  const [zoomRequest, setZoomRequest] = useState(null)
  const [focusGoal, setFocusGoal] = useState(null)
  const [resetSignal, setResetSignal] = useState(0)
  const [cancelCamSignal, setCancelCamSignal] = useState(0)

  const [modelMode, setModelMode] = useState('glb') // 'glb' | 'systems'
  const [localSkinSlab, setLocalSkinSlab] = useState(false)
  const [enabledSystems, setEnabledSystems] = useState({
    skeleton: true,
    organs: false,
    muscles: false,
    nerves: false,
    vessels: false,
  })
  const [xrayMuscles, setXrayMuscles] = useState(true)
  const [focusedLayer, setFocusedLayer] = useState(null)
  const [loadingSystems, setLoadingSystems] = useState({})
  const [anchorTransform, setAnchorTransform] = useState(null)
  const [organsBySystem, setOrgansBySystem] = useState({})

  const [customModelUrl, setCustomModelUrl] = useState(null)
  const [customModelLabel, setCustomModelLabel] = useState('')
  const [modelError, setModelError] = useState(null)

  const [organPanelOpen, setOrganPanelOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState('all')
  const [organSearch, setOrganSearch] = useState('')
  const [selectedOrgan, setSelectedOrgan] = useState(null)
  const [selectedKeys, setSelectedKeys] = useState([])
  const [separateSelected, setSeparateSelected] = useState(false)
  const [showExplodeSlider, setShowExplodeSlider] = useState(false)
  const [explodeAmount, setExplodeAmount] = useState(0)
  const [isolatedKey, setIsolatedKey] = useState(null)
  const [isolatedCategory, setIsolatedCategory] = useState('all')
  const [hiddenKeys, setHiddenKeys] = useState([])
  const [copiedNames, setCopiedNames] = useState(false)

  const wakeCanvas = useCallback(() => {
    wakeRef.current = performance.now() + 260
    invalidateRef.current()
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(hover: none) and (pointer: coarse)')
    const sync = () => setIsMobileTouch(mq.matches)
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    const el = canvasBoxRef.current
    if (!el || !isMobileTouch) return

    const opts = { capture: true, passive: true }
    const syncPinch = (e) => {
      if (!controlsRef.current) return
      controlsRef.current.enableZoom = e.touches.length === 2
    }
    const endPinch = () => {
      if (controlsRef.current) controlsRef.current.enableZoom = false
    }

    el.addEventListener('touchstart', syncPinch, opts)
    el.addEventListener('touchmove', syncPinch, opts)
    el.addEventListener('touchend', syncPinch, opts)
    el.addEventListener('touchcancel', endPinch, opts)
    return () => {
      el.removeEventListener('touchstart', syncPinch, opts)
      el.removeEventListener('touchmove', syncPinch, opts)
      el.removeEventListener('touchend', syncPinch, opts)
      el.removeEventListener('touchcancel', endPinch, opts)
    }
  }, [isMobileTouch])

  const effectiveMicroView = localSkinSlab ? 'skin' : microView
  const showingRealGLB =
    effectiveMicroView === 'body' && !showHeartCutaway && modelMode === 'glb'

  const activeSystemIds = useMemo(
    () => SYSTEM_CONFIG.filter((s) => enabledSystems[s.id]).map((s) => s.id),
    [enabledSystems]
  )

  const organs = useMemo(() => {
    const list = customModelUrl
      ? organsBySystem.custom || []
      : activeSystemIds.flatMap((id) => organsBySystem[id] || [])
    return [...list].sort((a, b) => a.label.localeCompare(b.label))
  }, [customModelUrl, organsBySystem, activeSystemIds])

  const releaseActiveBlob = useCallback(() => {
    const current = activeBlobUrlRef.current
    if (current) {
      useGLTF.clear(current)
      URL.revokeObjectURL(current)
      activeBlobUrlRef.current = null
    }
  }, [])

  useEffect(() => () => releaseActiveBlob(), [releaseActiveBlob])

  const handleTransformReady = useCallback((tf) => {
    setAnchorTransform((prev) => prev || tf)
  }, [])

  const handleOrgansDiscovered = useCallback((sysId, list) => {
    setOrgansBySystem((prev) => ({ ...prev, [sysId]: list }))
  }, [])

  const handleSystemLoading = useCallback((sysId, isLoading) => {
    setLoadingSystems((prev) => {
      if (Boolean(prev[sysId]) === isLoading) return prev
      return { ...prev, [sysId]: isLoading }
    })
  }, [])

  const toggleSystem = (sysId) => {
    setLocalSkinSlab(false)
    setModelMode('glb')
    setFocusedLayer(null)
    if (customModelUrl) {
      releaseActiveBlob()
      setCustomModelUrl(null)
      setCustomModelLabel('')
    }
    setModelError(null)
    setEnabledSystems((prev) => {
      const next = { ...prev, [sysId]: !prev[sysId] }
      if (!Object.values(next).some(Boolean)) return prev
      return next
    })
  }

  const handleSelectRealOrgan = useCallback((hit) => {
    setLocalSkinSlab(false)
    setOrganPanelOpen(false)
    setSeparateSelected(false)
    setFocusedLayer(null)
    setIsolatedKey(null)
    setIsolatedCategory('all')
    setSelectedKeys([hit.key])
    setSelectedOrgan(hit)

    if (hit.focusCenter) {
      setFocusGoal({
        center: hit.focusCenter,
        distance: hit.focusDistance || 2.0,
        ts: Date.now(),
      })
    }
  }, [])

  const handleExploreOption = (opt) => {
    if (opt.id === 'skin') {
      setLocalSkinSlab(true)
      const skinPart = matchAtlasPart('skin', 'skin', data)
      if (skinPart && onSelect) onSelect(skinPart)
      return
    }

    setLocalSkinSlab(false)
    setModelMode('glb')
    setFocusedLayer(opt.id)
    if (opt.sysId && !customModelUrl) {
      setEnabledSystems((prev) => ({ ...prev, [opt.sysId]: true }))
    }

    const matched = matchAtlasPart(selectedOrgan?.label || opt.id, opt.id, data)
    if (matched && onSelect) {
      onSelect(matched)
    }
  }

  const handleOpenPartNotes = () => {
    if (!selectedOrgan) return
    const matched = matchAtlasPart(selectedOrgan.label, selectedOrgan.category, data)
    if (matched && onSelect) {
      onSelect(matched)
    }
  }

  const loadGLBFile = useCallback(
    (file) => {
      if (!file) return
      if (!file.name.toLowerCase().endsWith('.glb')) {
        setModelError('Please choose a self-contained .glb 3D model file.')
        return
      }
      releaseActiveBlob()
      const objectUrl = URL.createObjectURL(file)
      activeBlobUrlRef.current = objectUrl
      setLocalSkinSlab(false)
      setModelError(null)
      setSelectedOrgan(null)
      setSelectedKeys([])
      setFocusedLayer(null)
      setIsolatedKey(null)
      setIsolatedCategory('all')
      setHiddenKeys([])
      setModelMode('glb')
      setCustomModelLabel(file.name.replace(/\.glb$/i, ''))
      setCustomModelUrl(objectUrl)
    },
    [releaseActiveBlob]
  )

  const handleToggleHide = (key) => {
    setHiddenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
    if (isolatedKey === key) setIsolatedKey(null)
  }

  const handleToggleIsolate = (key) => {
    setIsolatedKey((prev) => (prev === key ? null : key))
    setIsolatedCategory('all')
    setHiddenKeys((prev) => prev.filter((k) => k !== key))
  }

  const handleClearAndZoomOut = () => {
    if (!selectedOrgan && !isolatedKey && isolatedCategory === 'all' && !focusedLayer && !focusGoal) {
      return
    }
    setSelectedOrgan(null)
    setSelectedKeys([])
    setSeparateSelected(false)
    setFocusedLayer(null)
    setIsolatedKey(null)
    setIsolatedCategory('all')
    setFocusGoal(null)
    setResetSignal((n) => n + 1)
    if (onClearSelection) onClearSelection()
  }

  const handleResetView = () => {
    setLocalSkinSlab(false)
    setSelectedOrgan(null)
    setSelectedKeys([])
    setSeparateSelected(false)
    setFocusedLayer(null)
    setIsolatedKey(null)
    setIsolatedCategory('all')
    setActiveCategory('all')
    setHiddenKeys([])
    setExplodeAmount(0)
    setFocusGoal(null)
    setResetSignal((n) => n + 1)
  }

  const handleCopyMeshNames = async () => {
    const text = organs.map((o) => `[${o.category}] ${o.label}`).join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopiedNames(true)
      setTimeout(() => setCopiedNames(false), 1800)
    } catch {
      console.info(text)
    }
  }

  const categoryCounts = useMemo(() => {
    const counts = { all: organs.length, bones: 0, organs: 0, muscles: 0, nerves: 0, vessels: 0 }
    organs.forEach((o) => {
      counts[o.category] = (counts[o.category] || 0) + 1
    })
    return counts
  }, [organs])

  const filteredOrgans = useMemo(() => {
    const q = organSearch.trim().toLowerCase()
    return organs.filter((o) => {
      const matchCat = activeCategory === 'all' || o.category === activeCategory
      const matchText = !q || o.label.toLowerCase().includes(q)
      return matchCat && matchText
    })
  }, [organs, activeCategory, organSearch])

  const visibleRows = filteredOrgans.slice(0, MAX_RENDERED_ROWS)
  const anyLoading = Object.values(loadingSystems).some(Boolean)

  const titleLabel = showHeartCutaway
    ? 'Heart & Thorax Cutaway'
    : effectiveMicroView === 'skin'
      ? '3D Skin Layers Slab'
      : effectiveMicroView === 'blood'
        ? '3D Blood Vessel & Cells'
        : modelMode === 'systems'
          ? 'Skin-to-Bone Layer Model'
          : spotterMode
            ? 'Unlabeled Specimen'
            : selectedOrgan?.region ||
              (customModelUrl
                ? customModelLabel
                : SYSTEM_CONFIG.filter((s) => enabledSystems[s.id])
                    .map((s) => s.label)
                    .join(' · '))

  const fallbackProcedural = showHeartCutaway ? (
    <HeartThoraxModel
      data={heartData}
      selectedPart={null}
      isolated={false}
      peelAmount={Math.min(0.86, peelAmount)}
      onSelect={() => {}}
    />
  ) : (
    <LayeredBody3D
      parts={data}
      sex={sex}
      peelAmount={peelAmount}
      microView={effectiveMicroView}
      selectedPart={selectedPart}
      onSelect={onSelect}
      freezeFloat={Boolean(selectedPart) || spotterMode}
    />
  )

  return (
    <div
      ref={canvasBoxRef}
      style={{ WebkitTapHighlightColor: 'transparent' }}
      className="relative w-full h-full rounded-[28px] bg-[#161B22] border border-[#2C3440] overflow-hidden shadow-md lg:shadow-[0_24px_60px_-24px_rgba(15,18,24,0.52)] select-none"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb"
        className="hidden"
        onChange={(e) => {
          loadGLBFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {/* Clean Top-Left Title */}
      <div className="absolute top-4 left-4 sm:top-5 sm:left-5 z-10 pointer-events-none flex flex-col gap-0.5 max-w-[54%]">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#8E9BAF]">
          {anyLoading
            ? 'Loading 3D system…'
            : localSkinSlab
              ? 'Cross-Section View'
              : modelMode === 'systems'
                ? `Preview · Peel ${Math.round(peelAmount * 100)}%`
                : `Z-Anatomy 3D · ${activeSystemIds.length}/5`}
        </span>
        <span className="font-serif italic text-base sm:text-xl text-[#F5F2EB] leading-tight truncate">
          {titleLabel}
        </span>
      </div>

      {/* Top-Right Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
        {localSkinSlab && (
          <button
            type="button"
            onClick={() => setLocalSkinSlab(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FFFDF8] text-[#1C1917] font-mono text-[10px] uppercase tracking-wider cursor-pointer focus:outline-none"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Back</span>
          </button>
        )}

        {showHeartCutaway && !localSkinSlab && (
          <button
            type="button"
            onClick={onExitHeartCutaway}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FFFDF8] text-[#1C1917] font-mono text-[10px] uppercase tracking-wider cursor-pointer focus:outline-none"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Back</span>
          </button>
        )}

        {microView === 'body' && !showHeartCutaway && !localSkinSlab && (
          <div className="inline-flex items-center p-0.5 rounded-full bg-[#222933] border border-[#3A4452]">
            <button
              type="button"
              onClick={() => setModelMode('glb')}
              className={`px-2 py-1 rounded-full font-mono text-[9.5px] uppercase tracking-wider cursor-pointer focus:outline-none ${
                modelMode === 'glb' ? 'bg-[#1E3A8A] text-white' : 'text-[#AEB9C8] hover:text-white'
              }`}
            >
              Real 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setModelMode('systems')
                setOrganPanelOpen(false)
                setSelectedOrgan(null)
              }}
              className={`px-2 py-1 rounded-full font-mono text-[9.5px] uppercase tracking-wider cursor-pointer focus:outline-none ${
                modelMode === 'systems' ? 'bg-[#1E3A8A] text-white' : 'text-[#AEB9C8] hover:text-white'
              }`}
            >
              Layers
            </button>
          </div>
        )}

        {showingRealGLB && organs.length > 0 && (
          <button
            type="button"
            onClick={() => setOrganPanelOpen((prev) => !prev)}
            title="Inspect loaded meshes"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full font-mono text-[9.5px] uppercase tracking-wider border cursor-pointer focus:outline-none ${
              organPanelOpen
                ? 'bg-[#1E3A8A] border-[#3B82F6] text-white'
                : 'bg-[#222933] border-[#3A4452] text-[#F5F2EB] hover:bg-[#2F3947]'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span className="hidden sm:inline">{organs.length}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Load custom .glb file"
          className="p-1.5 rounded-full bg-[#222933] hover:bg-[#1E3A8A] text-[#F5F2EB] border border-[#3A4452] cursor-pointer focus:outline-none"
        >
          <Upload className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Left Vertical System Rail */}
      {showingRealGLB && !spotterMode && (
        <div className="absolute left-3.5 top-20 z-10 flex flex-col items-start gap-1.5">
          {SYSTEM_CONFIG.map((sys) => {
            const isOn = !customModelUrl && enabledSystems[sys.id]
            const isLoading = Boolean(loadingSystems[sys.id])
            return (
              <button
                key={sys.id}
                type="button"
                onClick={() => toggleSystem(sys.id)}
                title={`${isOn ? 'Hide' : 'Load'} ${sys.label} (${sys.sizeLabel})`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[9px] uppercase tracking-wider border cursor-pointer transition-colors focus:outline-none ${
                  isOn
                    ? 'bg-[#1E3A8A] border-[#3B82F6] text-white'
                    : 'bg-[#1F2630] border-[#364050] text-[#9BA8BA] hover:text-white hover:border-[#64748B]'
                }`}
              >
                {isLoading && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                <span>{sys.label}</span>
              </button>
            )
          })}

          {enabledSystems.muscles && activeSystemIds.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setFocusedLayer(null)
                setXrayMuscles((prev) => !prev)
              }}
              className={`px-2.5 py-1 rounded-full font-mono text-[9px] uppercase tracking-wider border cursor-pointer focus:outline-none ${
                xrayMuscles && !focusedLayer
                  ? 'bg-[#7F1D1D] border-[#DC2626] text-[#FEE2E2]'
                  : 'bg-[#1F2630] border-[#364050] text-[#9BA8BA] hover:text-white'
              }`}
            >
              X-Ray {xrayMuscles && !focusedLayer ? 'On' : 'Off'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowExplodeSlider((prev) => !prev)}
            title="Explode layers apart"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[9px] uppercase tracking-wider border cursor-pointer focus:outline-none ${
              showExplodeSlider || explodeAmount > 0
                ? 'bg-[#2C3747] border-[#60A5FA] text-white'
                : 'bg-[#1F2630] border-[#364050] text-[#9BA8BA] hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-2.5 h-2.5" />
            <span>Explode</span>
          </button>

          {showExplodeSlider && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#1F2630] border border-[#364050]">
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={explodeAmount}
                onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                aria-label="Explode anatomy apart"
                className="w-20 accent-[#60A5FA] cursor-pointer"
              />
            </div>
          )}
        </div>
      )}

      {/* Contextual Focus & Study Prompt Card */}
      {showingRealGLB && selectedOrgan && !organPanelOpen && !spotterMode && (
        <div className="absolute top-16 right-4 z-20 w-56 sm:w-60 rounded-2xl bg-[#1C232D] border border-[#384456] p-3.5 text-[#F5F2EB] shadow-lg sm:shadow-2xl">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#93C5FD]">
                {selectedOrgan.region}
              </span>
              <p className="text-[13px] font-medium leading-snug text-white truncate" title={selectedOrgan.label}>
                {selectedOrgan.label}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearAndZoomOut}
              aria-label="Back to full body"
              title="Back to full body"
              className="p-1 rounded-full text-[#9BA8BA] hover:text-white hover:bg-[#2C3645] cursor-pointer shrink-0 focus:outline-none"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-[11px] text-[#AEB9C8] mb-2">
            What would you like to explore here?
          </p>

          <div className="grid grid-cols-2 gap-1.5 mb-2.5">
            {REGION_EXPLORE_OPTIONS.map((opt) => {
              const isSelected = focusedLayer === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleExploreOption(opt)}
                  className={`px-2 py-1.5 rounded-lg font-mono text-[9.5px] uppercase tracking-wider border text-center cursor-pointer transition-colors focus:outline-none ${
                    isSelected
                      ? 'bg-[#1E3A8A] border-[#3B82F6] text-white'
                      : 'bg-[#262F3C] border-[#3B4759] text-[#E2E8F0] hover:bg-[#313D4E] hover:border-[#60A5FA]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-[#2E3847]">
            <button
              type="button"
              onClick={handleOpenPartNotes}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#F5F2EB] hover:bg-white text-[#1C1917] font-mono text-[9px] uppercase tracking-wider cursor-pointer focus:outline-none"
            >
              <BookOpen className="w-2.5 h-2.5" />
              <span>Notes</span>
            </button>
            <button
              type="button"
              onClick={() => handleToggleIsolate(selectedOrgan.key)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-mono text-[9px] uppercase tracking-wider border cursor-pointer focus:outline-none ${
                isolatedKey === selectedOrgan.key
                  ? 'bg-[#1E3A8A] border-[#3B82F6] text-white'
                  : 'bg-[#262F3C] border-[#3B4759] text-[#E2E8F0] hover:bg-[#313D4E]'
              }`}
            >
              <Focus className="w-2.5 h-2.5" />
              <span>{isolatedKey === selectedOrgan.key ? 'Solo' : 'Isolate'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleToggleHide(selectedOrgan.key)}
              title="Hide structure"
              className="p-1 rounded-full bg-[#262F3C] border border-[#3B4759] text-[#E2E8F0] hover:bg-[#313D4E] cursor-pointer focus:outline-none"
            >
              <EyeOff className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              onClick={handleClearAndZoomOut}
              className="ml-auto font-mono text-[9px] uppercase tracking-wider text-[#93C5FD] hover:text-white cursor-pointer focus:outline-none"
            >
              Full Body
            </button>
          </div>
        </div>
      )}

      {/* Lightweight Meshes Drawer */}
      {showingRealGLB && organPanelOpen && (
        <div className="absolute top-14 right-4 z-30 w-64 max-h-[68%] flex flex-col rounded-2xl bg-[#FFFDF8] border border-[#D8CFC0] shadow-lg sm:shadow-2xl overflow-hidden text-[#1C1917]">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#E7E0D3]">
            <span className="font-mono text-[9.5px] uppercase tracking-widest text-[#1E3A8A]">
              Meshes ({filteredOrgans.length})
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleCopyMeshNames}
                title="Copy full mesh list"
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#F1ECE2] hover:bg-[#1C1917] hover:text-white text-[9.5px] font-mono cursor-pointer focus:outline-none"
              >
                {copiedNames ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                <span>{copiedNames ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => setOrganPanelOpen(false)}
                className="p-0.5 rounded-full text-[#7A7063] hover:text-[#1C1917] cursor-pointer focus:outline-none"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 px-2.5 py-1.5 border-b border-[#EDE6D9] bg-[#FAF6EE]">
            {SYSTEM_TABS.map((tab) => {
              const count = categoryCounts[tab.id] || 0
              const isActive = activeCategory === tab.id
              if (tab.id !== 'all' && count === 0) return null
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(tab.id)
                    setIsolatedKey(null)
                    setIsolatedCategory(tab.id === 'all' ? 'all' : tab.id)
                  }}
                  className={`px-1.5 py-0.5 rounded-full font-mono text-[9px] cursor-pointer border focus:outline-none ${
                    isActive
                      ? 'bg-[#1E3A8A] border-[#1E3A8A] text-white'
                      : 'bg-white border-[#DDD4C4] text-[#3B342C]'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              )
            })}
          </div>

          <div className="px-2.5 py-1.5 border-b border-[#EDE6D9]">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#F4EFE5] border border-[#E0D8C9]">
              <Search className="w-3 h-3 text-[#7A7063] shrink-0" />
              <input
                type="text"
                value={organSearch}
                onChange={(e) => setOrganSearch(e.target.value)}
                placeholder="Search bone, organ, muscle…"
                className="w-full bg-transparent text-[11px] text-[#1C1917] placeholder:text-[#8E8375] outline-none"
              />
            </div>
          </div>

          <div className="overflow-y-auto p-1.5 space-y-0.5">
            {visibleRows.map((org) => {
              const isHidden = hiddenKeys.includes(org.key)
              const isIso = isolatedKey === org.key
              const isSel = selectedKeys.includes(org.key)
              return (
                <div
                  key={org.key}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] ${
                    isSel ? 'bg-[#1E3A8A]/10 text-[#1E3A8A]' : 'hover:bg-[#F3EDE2] text-[#2C2722]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleHide(org.key)}
                    className={`p-0.5 rounded cursor-pointer shrink-0 focus:outline-none ${
                      isHidden ? 'text-[#9B9082]' : 'text-[#1C1917]'
                    }`}
                  >
                    {isHidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectRealOrgan({
                        key: org.key,
                        label: org.label,
                        category: org.category,
                        region: 'Selected Structure',
                      })
                    }
                    className={`flex-1 text-left truncate cursor-pointer focus:outline-none ${
                      isHidden ? 'line-through text-[#9B9082]' : 'font-medium'
                    }`}
                    title={org.label}
                  >
                    {org.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleIsolate(org.key)}
                    className={`p-0.5 rounded cursor-pointer shrink-0 focus:outline-none ${
                      isIso ? 'bg-[#1E3A8A] text-white' : 'text-[#7A7063] hover:text-[#1C1917]'
                    }`}
                  >
                    <Focus className="w-3 h-3" />
                  </button>
                </div>
              )
            })}
            {filteredOrgans.length > MAX_RENDERED_ROWS && (
              <p className="text-center text-[10px] font-mono text-[#7A7063] py-2">
                Showing {MAX_RENDERED_ROWS} of {filteredOrgans.length} — type to filter
              </p>
            )}
            {filteredOrgans.length === 0 && (
              <p className="text-center text-[11px] text-[#7A7063] py-3">
                No matching meshes loaded.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Error Banner */}
      {modelError && (
        <div className="absolute top-16 left-4 right-4 sm:right-auto sm:max-w-xs z-20 flex items-start gap-2 px-3 py-2 rounded-2xl bg-[#FFFDF8] border border-rose-300 text-xs text-rose-900 shadow-md">
          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          <p className="flex-1 leading-snug">{modelError}</p>
          <button type="button" onClick={() => setModelError(null)} className="cursor-pointer focus:outline-none">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Zoom + Reset Controls */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1">
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset camera"
          className="w-8 h-8 rounded-full bg-[#222933] hover:bg-[#FFFDF8] text-[#F5F2EB] hover:text-[#1C1917] border border-[#3A4452] flex items-center justify-center cursor-pointer focus:outline-none"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoomRequest({ dir: 'in', ts: Date.now() })}
          aria-label="Zoom in"
          className="w-8 h-8 rounded-full bg-[#222933] hover:bg-[#FFFDF8] text-[#F5F2EB] hover:text-[#1C1917] border border-[#3A4452] flex items-center justify-center cursor-pointer focus:outline-none"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoomRequest({ dir: 'out', ts: Date.now() })}
          aria-label="Zoom out"
          className="w-8 h-8 rounded-full bg-[#222933] hover:bg-[#FFFDF8] text-[#F5F2EB] hover:text-[#1C1917] border border-[#3A4452] flex items-center justify-center cursor-pointer focus:outline-none"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
      </div>

      <Canvas
        frameloop={showingRealGLB ? 'demand' : 'always'}
        shadows={false}
        dpr={isMobileTouch ? 1 : [1, 1.5]}
        resize={{ scroll: false, debounce: { scroll: 100, resize: 250 } }}
        gl={{
          antialias: !isMobileTouch,
          powerPreference: 'default',
          preserveDrawingBuffer: false,
          alpha: false,
          stencil: false,
          depth: true,
        }}
        camera={{ position: [0.65, 0.35, 7.6], fov: 38 }}
        style={{
          touchAction: isMobileTouch ? 'none' : 'auto',
          width: '100%',
          height: '100%',
          outline: 'none',
          display: 'block',
          borderRadius: '26px',
        }}
        onPointerMissed={handleClearAndZoomOut}
      >
        <color attach="background" args={['#161B22']} />
        <fog attach="fog" args={['#161B22', 16, 30]} />

        <hemisphereLight args={['#FFF4E4', '#263345', 0.78]} />
        <directionalLight position={[5, 8, 7]} intensity={1.15} color="#FFF3E0" />
        <directionalLight position={[-6, 4, -5]} intensity={0.72} color="#8FB8F0" />
        <directionalLight position={[0, -5, 4]} intensity={0.32} color="#C7B299" />

        {showingRealGLB ? (
          customModelUrl ? (
            <ModelErrorBoundary
              resetKey={customModelUrl}
              onError={(err) => {
                console.error('Custom GLB error:', err)
                setModelError('Could not read that .glb file.')
                releaseActiveBlob()
                setCustomModelUrl(null)
                setCustomModelLabel('')
              }}
              fallback={fallbackProcedural}
            >
              <Suspense fallback={<LoadingWireframe />}>
                <RealGLBBody
                  key={customModelUrl}
                  url={customModelUrl}
                  systemId="custom"
                  peelOpacity={1}
                  explodeAmount={explodeAmount}
                  selectedKeys={selectedKeys}
                  separateSelected={separateSelected}
                  isolatedKey={isolatedKey}
                  isolatedCategory={isolatedCategory}
                  hiddenKeys={hiddenKeys}
                  onSelectOrgan={handleSelectRealOrgan}
                  onOrgansDiscovered={handleOrgansDiscovered}
                />
              </Suspense>
            </ModelErrorBoundary>
          ) : (
            SYSTEM_CONFIG.filter((sys) => enabledSystems[sys.id]).map((sys) => {
              const rawOpacity = getSystemOpacity(
                sys.id,
                peelAmount,
                xrayMuscles,
                focusedLayer,
                activeSystemIds.length
              )
              // Quantize opacity so mobile scrolling never spams WebGL redraws per pixel
              const quantizedOpacity = isMobileTouch
                ? Math.round(rawOpacity * 20) / 20
                : Math.round(rawOpacity * 100) / 100

              return (
                <ModelErrorBoundary
                  key={sys.id}
                  resetKey={sys.url}
                  onError={(err) => {
                    console.error(`Failed loading ${sys.url}:`, err)
                    setModelError(`Could not load ${sys.url}. Verify it exists in public/models/.`)
                    setEnabledSystems((prev) => ({ ...prev, [sys.id]: false }))
                  }}
                  fallback={null}
                >
                  <Suspense
                    fallback={
                      <>
                        <SystemLoadNotifier id={sys.id} onChange={handleSystemLoading} />
                        {sys.id === 'skeleton' && <LoadingWireframe />}
                      </>
                    }
                  >
                    <RealGLBBody
                      url={sys.url}
                      systemId={sys.id}
                      sharedTransform={sys.id === 'skeleton' ? null : anchorTransform}
                      onTransformReady={sys.id === 'skeleton' ? handleTransformReady : null}
                      peelOpacity={quantizedOpacity}
                      explodeAmount={explodeAmount}
                      selectedKeys={selectedKeys}
                      separateSelected={separateSelected}
                      isolatedKey={isolatedKey}
                      isolatedCategory={isolatedCategory}
                      hiddenKeys={hiddenKeys}
                      onSelectOrgan={handleSelectRealOrgan}
                      onOrgansDiscovered={handleOrgansDiscovered}
                    />
                  </Suspense>
                </ModelErrorBoundary>
              )
            })
          )
        ) : (
          fallbackProcedural
        )}

        <FloorShadow />

        <DemandDampingBridge
          controlsRef={controlsRef}
          wakeRef={wakeRef}
          invalidateRef={invalidateRef}
        />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.07}
          rotateSpeed={isMobileTouch ? 0.9 : 0.8}
          enableRotate
          enableZoom={false}
          enablePan={false}
          minDistance={1.1}
          maxDistance={13.5}
          minPolarAngle={0.01}
          maxPolarAngle={Math.PI - 0.01}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_ROTATE,
          }}
          target={[0, 0.14, 0]}
          onStart={() => {
            setCancelCamSignal((prev) => prev + 1)
            wakeCanvas()
          }}
          onChange={wakeCanvas}
          onEnd={wakeCanvas}
        />

        <CameraRig
          controlsRef={controlsRef}
          microView={effectiveMicroView}
          showHeartCutaway={showHeartCutaway}
          focusGoal={focusGoal}
          resetSignal={resetSignal}
          zoomRequest={zoomRequest}
          onZoomHandled={() => setZoomRequest(null)}
          cancelSignal={cancelCamSignal}
        />
      </Canvas>
    </div>
  )
}