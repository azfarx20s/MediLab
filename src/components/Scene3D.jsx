import React, { useRef, useEffect, useState, useCallback, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows, Environment, useGLTF } from '@react-three/drei'
import { Plus, Minus, Upload, Box, GitBranch, X, AlertCircle } from 'lucide-react'
import * as THREE from 'three'
import FloatingBody3D from './FloatingBody3D'
import HeartThoraxModel from './HeartThoraxModel'
import GLBAnatomyModel from './GLBAnatomyModel'
import ModelErrorBoundary from './ModelErrorBoundary'

function getFullBodyDistance(aspect) {
  const safeAspect = Math.max(aspect, 0.45)
  const tanHalfFov = Math.tan((38 * Math.PI) / 360)
  const verticalDist = (5.75 / 2) / tanHalfFov
  const horizontalDist = (2.45 / 2) / (tanHalfFov * safeAspect)
  return THREE.MathUtils.clamp(Math.max(verticalDist, horizontalDist), 7.8, 12.2)
}

function CameraRig({
  controlsRef,
  selectedPart,
  isolated,
  modelUrl,
  regionId,
  regionMode,
  basePosition,
  baseTarget,
  zoomRequest,
  onZoomHandled,
  cancelSignal,
}) {
  const { size } = useThree()
  const isTransitioning = useRef(false)
  const desiredPos = useRef(new THREE.Vector3(...basePosition))
  const desiredTarget = useRef(new THREE.Vector3(...baseTarget))

  useEffect(() => {
    isTransitioning.current = false
  }, [cancelSignal])

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)

    if (regionMode === 'full-body' && !modelUrl) {
      if (selectedPart) {
        const distScale = aspect < 0.72 ? 1.38 : aspect < 1.05 ? 1.16 : 1.0
        const focusDist = (selectedPart.focusDistance || 3.4) * distScale
        desiredTarget.current.set(0, selectedPart.focusY, 0)
        desiredPos.current.set(0.55, selectedPart.focusY + 0.14, focusDist)
      } else {
        const homeDist = getFullBodyDistance(aspect)
        desiredTarget.current.set(0, 0.02, 0)
        desiredPos.current.set(0.95, 0.28, homeDist)
      }
      isTransitioning.current = true
      return
    }

    if (selectedPart && !modelUrl && regionId === 'heart-thorax') {
      desiredTarget.current.set(
        selectedPart.position[0],
        selectedPart.position[1] * 0.55 + 0.05,
        0
      )
      if (isolated) {
        desiredPos.current.set(3.8, selectedPart.position[1] * 0.5 + 1.5, 4.6)
      }
      isTransitioning.current = true
    } else if (selectedPart && modelUrl) {
      desiredTarget.current.set(...baseTarget)
      if (isolated) {
        desiredPos.current.set(4.9, 1.9, 5.1)
      }
      isTransitioning.current = true
    } else {
      desiredTarget.current.set(...baseTarget)
      desiredPos.current.set(...basePosition)
      isTransitioning.current = true
    }
  }, [
    selectedPart,
    isolated,
    modelUrl,
    regionId,
    regionMode,
    basePosition,
    baseTarget,
    size.width,
    size.height,
  ])

  useEffect(() => {
    if (!zoomRequest || !controlsRef.current) return
    const cam = controlsRef.current.object
    const target = controlsRef.current.target
    const dir = cam.position.clone().sub(target)
    const minDist = regionMode === 'full-body' ? 2.2 : 3.0
    const maxDist = regionMode === 'full-body' ? 13.5 : 11.5
    const nextLength = THREE.MathUtils.clamp(
      dir.length() + (zoomRequest.dir === 'in' ? -1.05 : 1.05),
      minDist,
      maxDist
    )
    dir.setLength(nextLength)
    desiredPos.current.copy(target).add(dir)
    desiredTarget.current.copy(target)
    isTransitioning.current = true
    onZoomHandled()
  }, [zoomRequest, controlsRef, onZoomHandled, regionMode])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls || !isTransitioning.current) return
    const speed = Math.min(delta * 5, 1)

    controls.target.lerp(desiredTarget.current, speed)
    controls.object.position.lerp(desiredPos.current, speed * 0.85)
    controls.update()

    if (
      controls.target.distanceTo(desiredTarget.current) < 0.015 &&
      controls.object.position.distanceTo(desiredPos.current) < 0.04
    ) {
      isTransitioning.current = false
    }
  })

  return null
}

function LoadingWireframe() {
  return (
    <mesh>
      <boxGeometry args={[2.2, 2.2, 2.2]} />
      <meshStandardMaterial color="#c8bfaf" wireframe />
    </mesh>
  )
}

export default function Scene3D({
  regionId = 'whole-body',
  regionMode = 'full-body',
  showSkeleton = true,
  sex = 'male',
  cameraPosition = [0.95, 0.28, 8.4],
  cameraTarget = [0, 0.02, 0],
  data,
  selectedPart,
  activePlate,
  isolated,
  peelAmount,
  spotterMode,
  onSelect,
  onClearSelection,
  defaultModelUrl = null,
}) {
  const controlsRef = useRef()
  const fileInputRef = useRef(null)
  const activeBlobUrlRef = useRef(null)

  const [zoomRequest, setZoomRequest] = useState(null)
  const [cancelCamSignal, setCancelCamSignal] = useState(0)
  const [modelUrl, setModelUrl] = useState(defaultModelUrl)
  const [modelLabel, setModelLabel] = useState(defaultModelUrl ? 'Region GLB' : '')
  const [modelError, setModelError] = useState(null)
  const [isDraggingFile, setIsDraggingFile] = useState(false)
  const [discoveredMeshes, setDiscoveredMeshes] = useState([])
  const [manualMappings, setManualMappings] = useState({})
  const [mapperOpen, setMapperOpen] = useState(false)

  const releaseActiveBlob = useCallback(() => {
    const current = activeBlobUrlRef.current
    if (current) {
      useGLTF.clear(current)
      URL.revokeObjectURL(current)
      activeBlobUrlRef.current = null
    }
  }, [])

  useEffect(() => {
    releaseActiveBlob()
    setModelUrl(defaultModelUrl)
    setModelLabel(defaultModelUrl ? 'Region GLB' : '')
    setModelError(null)
    setManualMappings({})
    setDiscoveredMeshes([])
    setMapperOpen(false)
  }, [defaultModelUrl, regionId, releaseActiveBlob])

  useEffect(() => {
    const handleBeforeUnload = () => releaseActiveBlob()
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [releaseActiveBlob])

  const loadGLBFile = useCallback(
    (file) => {
      if (!file) return
      if (!file.name.toLowerCase().endsWith('.glb')) {
        setModelError('Please load a binary .glb file (single self-contained export).')
        return
      }

      releaseActiveBlob()
      const objectUrl = URL.createObjectURL(file)
      activeBlobUrlRef.current = objectUrl

      setModelError(null)
      setManualMappings({})
      setDiscoveredMeshes([])
      setModelLabel(file.name.replace(/\.glb$/i, ''))
      setModelUrl(objectUrl)
    },
    [releaseActiveBlob]
  )

  const handleUseProcedural = () => {
    releaseActiveBlob()
    setModelUrl(null)
    setModelLabel('')
    setModelError(null)
    setDiscoveredMeshes([])
    setManualMappings({})
    setMapperOpen(false)
  }

  const handleMeshesDiscovered = useCallback((summary) => {
    setDiscoveredMeshes(summary)
  }, [])

  const handleModelError = useCallback((err) => {
    console.error('GLB load failed:', err)
    setModelError(
      'Could not read this .glb file (try an uncompressed glTF-binary export). Showing built-in fallback.'
    )
    setModelUrl(null)
    setModelLabel('')
    setDiscoveredMeshes([])
  }, [])

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDraggingFile(false)
    const dropped = e.dataTransfer?.files?.[0]
    if (dropped) {
      loadGLBFile(dropped)
    }
  }

  const matchedCount = discoveredMeshes.filter((m) => m.matchedPartId).length
  const showMapper = Boolean(modelUrl && !spotterMode)
  const isFullBody = regionMode === 'full-body'
  const specimenLabel =
    isFullBody && !showSkeleton && activePlate?.bodyName
      ? activePlate.bodyName
      : activePlate?.name || 'Full Region'

  const proceduralScene = isFullBody ? (
    <FloatingBody3D
      parts={data}
      showSkeleton={showSkeleton}
      sex={sex}
      selectedPart={selectedPart}
      onSelect={onSelect}
      freezeFloat={Boolean(selectedPart) || spotterMode}
    />
  ) : (
    <HeartThoraxModel
      data={data}
      selectedPart={selectedPart}
      isolated={isolated}
      peelAmount={peelAmount}
      onSelect={onSelect}
    />
  )

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        if (!isDraggingFile) setIsDraggingFile(true)
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) {
          setIsDraggingFile(false)
        }
      }}
      onDrop={handleDrop}
      className="relative w-full h-full rounded-[28px] bg-[#EFE9DD] border border-[#DDD5C7] overflow-hidden shadow-[0_24px_60px_-28px_rgba(48,38,26,0.28)]"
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

      {/* Top-Left Specimen Metadata */}
      <div className="absolute top-5 left-5 sm:left-6 z-10 pointer-events-none flex flex-col gap-0.5 max-w-[55%]">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A7063]">
          {modelUrl
            ? `GLB · ${modelLabel}`
            : isFullBody
              ? `${showSkeleton ? 'Skeleton' : 'Body'} · ${sex === 'female' ? 'Female' : 'Male'}`
              : `Specimen · Fig. 0${activePlate?.peelOrder || 1} / 0${data.length}`}
        </span>
        <span className="font-serif italic text-lg text-[#1C1917] leading-tight truncate">
          {spotterMode ? 'Unlabeled Specimen' : selectedPart ? specimenLabel : isFullBody ? 'Whole Human Figure' : specimenLabel}
        </span>
      </div>

      {/* Top-Right GLB Loader & Source Toggle */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
        {showMapper && discoveredMeshes.length > 0 && (
          <button
            type="button"
            onClick={() => setMapperOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-widest border transition-colors cursor-pointer shadow-xs ${
              mapperOpen
                ? 'bg-[#1E3A8A] text-[#FFFDF8] border-[#1E3A8A]'
                : 'bg-[#FFFDF8]/92 text-[#1C1917] border-[#D7CEC0] hover:border-[#1C1917]'
            }`}
          >
            <GitBranch className="w-3 h-3" />
            <span>
              {matchedCount}/{discoveredMeshes.length} Mapped
            </span>
          </button>
        )}

        {modelUrl && (
          <button
            type="button"
            onClick={handleUseProcedural}
            title="Switch back to built-in model"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDF8]/92 hover:bg-[#1C1917] text-[#1C1917] hover:text-[#FFFDF8] border border-[#D7CEC0] font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer shadow-xs"
          >
            <Box className="w-3 h-3" />
            <span className="hidden sm:inline">Built-in</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Load a custom .glb 3D anatomy model"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDF8]/92 hover:bg-[#1E3A8A] text-[#1C1917] hover:text-[#FFFDF8] border border-[#D7CEC0] hover:border-[#1E3A8A] font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer shadow-xs"
        >
          <Upload className="w-3 h-3" />
          <span>{modelUrl ? 'Swap .GLB' : 'Load .GLB'}</span>
        </button>
      </div>

      {/* Live Mesh Mapper Popover */}
      {showMapper && mapperOpen && (
        <div className="absolute top-14 right-4 z-30 w-72 max-h-64 flex flex-col rounded-2xl bg-[#FFFDF8]/96 backdrop-blur-md border border-[#D7CEC0] shadow-xl overflow-hidden">
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#E7E0D4]">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#1E3A8A]">
              Mesh Name Mapping
            </span>
            <button
              type="button"
              onClick={() => setMapperOpen(false)}
              className="p-1 rounded-full text-[#7A7063] hover:text-[#1C1917] hover:bg-[#F1ECE2] cursor-pointer"
              aria-label="Close mesh mapper"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-y-auto p-2.5 space-y-2">
            {discoveredMeshes.map((entry) => {
              const currentValue =
                manualMappings[entry.name] ?? entry.matchedPartId ?? '__unmapped__'
              const isMapped = currentValue !== '__unmapped__'
              return (
                <div
                  key={entry.uuid}
                  className="p-2 rounded-xl bg-[#F6F2EA] border border-[#E5DDD0] space-y-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isMapped ? 'bg-emerald-600' : 'bg-amber-500'
                      }`}
                    />
                    <span
                      className="font-mono text-[10px] text-[#1C1917] truncate"
                      title={entry.name}
                    >
                      {entry.name}
                    </span>
                  </div>
                  <select
                    value={currentValue}
                    onChange={(e) => {
                      const nextId = e.target.value
                      setManualMappings((prev) => ({
                        ...prev,
                        [entry.name]: nextId,
                      }))
                    }}
                    className="w-full px-2 py-1 rounded-lg bg-[#FFFDF8] border border-[#D8CFC0] text-[11px] text-[#1C1917] outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="__unmapped__">Unmapped (stay visible)</option>
                    {data.map((part) => (
                      <option key={part.id} value={part.id}>
                        L{part.peelOrder} · {part.name}
                      </option>
                    ))}
                  </select>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Error Banner */}
      {modelError && (
        <div className="absolute top-16 left-6 right-6 sm:right-auto sm:max-w-sm z-20 flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#FFFDF8]/95 border border-rose-300 text-xs text-rose-900 shadow-md">
          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          <p className="flex-1 leading-snug">{modelError}</p>
          <button
            type="button"
            onClick={() => setModelError(null)}
            className="text-rose-700 hover:text-rose-950 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Drag-and-Drop Overlay */}
      {isDraggingFile && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#EFE9DD]/85 backdrop-blur-xs border-2 border-dashed border-[#1E3A8A] pointer-events-none rounded-[28px]">
          <div className="text-center px-6">
            <Upload className="w-7 h-7 text-[#1E3A8A] mx-auto mb-2" />
            <p className="font-serif text-2xl text-[#1C1917]">
              Drop your .glb model here
            </p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#6B6257] mt-1">
              Auto-centers and maps meshes to this region
            </p>
          </div>
        </div>
      )}

      {/* Bottom-Left Legend */}
      <div className="absolute bottom-5 left-6 z-10 pointer-events-none hidden sm:flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A7063]">
        <span>Drag to orbit</span>
        <span className="w-1 h-1 rounded-full bg-[#B5AA98]" />
        <span>{isFullBody ? 'Click part for options' : 'Click layer to study'}</span>
        <span className="w-1 h-1 rounded-full bg-[#B5AA98]" />
        <span>Drop .glb to swap</span>
      </div>

      {/* Tactile Zoom Buttons */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setZoomRequest({ dir: 'in', ts: Date.now() })}
          aria-label="Zoom in"
          className="w-9 h-9 rounded-full bg-[#FFFDF8]/90 hover:bg-[#1C1917] text-[#1C1917] hover:text-[#FFFDF8] border border-[#D7CEC0] flex items-center justify-center transition-colors duration-200 cursor-pointer shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoomRequest({ dir: 'out', ts: Date.now() })}
          aria-label="Zoom out"
          className="w-9 h-9 rounded-full bg-[#FFFDF8]/90 hover:bg-[#1C1917] text-[#1C1917] hover:text-[#FFFDF8] border border-[#D7CEC0] flex items-center justify-center transition-colors duration-200 cursor-pointer shadow-xs"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
      </div>

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: cameraPosition, fov: 38 }}
        onPointerMissed={onClearSelection}
      >
        <color attach="background" args={['#EFE9DD']} />
        <fog attach="fog" args={['#EFE9DD', 15, 30]} />

        <ambientLight intensity={0.76} color="#FFFDF8" />
        <directionalLight
          position={[7, 11, 7]}
          intensity={1.18}
          color="#FFF7EA"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-radius={4}
        />
        <directionalLight position={[-6, 4, -5]} intensity={0.38} color="#C7D7F2" />

        <Environment preset="studio" />

        {modelUrl ? (
          <ModelErrorBoundary
            resetKey={modelUrl}
            onError={handleModelError}
            fallback={proceduralScene}
          >
            <Suspense fallback={<LoadingWireframe />}>
              <GLBAnatomyModel
                key={modelUrl}
                url={modelUrl}
                data={data}
                manualMappings={manualMappings}
                selectedPart={selectedPart}
                isolated={isolated}
                peelAmount={isFullBody ? 0 : peelAmount}
                onSelect={onSelect}
                onMeshesDiscovered={handleMeshesDiscovered}
              />
            </Suspense>
          </ModelErrorBoundary>
        ) : (
          proceduralScene
        )}

        <ContactShadows
          position={[0, isFullBody ? -2.42 : -2.22, 0]}
          opacity={0.26}
          color="#4A4035"
          scale={isFullBody ? 6.5 : 10}
          blur={3.0}
          far={4.4}
        />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.055}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI * 0.14}
          maxPolarAngle={isFullBody ? Math.PI * 0.82 : Math.PI * 0.68}
          target={cameraTarget}
          onStart={() => setCancelCamSignal((prev) => prev + 1)}
        />

        <CameraRig
          controlsRef={controlsRef}
          selectedPart={selectedPart}
          isolated={isolated}
          modelUrl={modelUrl}
          regionId={regionId}
          regionMode={regionMode}
          basePosition={cameraPosition}
          baseTarget={cameraTarget}
          zoomRequest={zoomRequest}
          onZoomHandled={() => setZoomRequest(null)}
          cancelSignal={cancelCamSignal}
        />
      </Canvas>
    </div>
  )
}