import React, { useMemo, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { matchMeshToPart } from '../utils/matchMeshToPart'

const SELECT_EMISSIVE = new THREE.Color('#1e3a8a')
const HOVER_EMISSIVE = new THREE.Color('#78716c')

function cloneMaterialWithDefaults(material) {
  const cloned = material.clone()
  cloned.userData = {
    ...cloned.userData,
    baseOpacity: cloned.opacity ?? 1,
    baseTransparent: Boolean(cloned.transparent),
    baseEmissive: cloned.emissive ? cloned.emissive.clone() : null,
    baseEmissiveIntensity: cloned.emissiveIntensity ?? 0,
  }
  return cloned
}

export default function GLBAnatomyModel({
  url,
  data,
  manualMappings,
  selectedPart,
  isolated,
  peelAmount,
  onSelect,
  onMeshesDiscovered,
}) {
  const { scene } = useGLTF(url)
  const hoveredUuidRef = useRef(null)
  const prevCloneRef = useRef(null)

  // Clone scene, clone per-mesh materials, and compute normalization transform
  const { clonedScene, meshEntries, scale, offset, liftLocal } = useMemo(() => {
    const cloned = scene.clone(true)
    const entries = []

    cloned.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(cloned)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const normalizedScale = 4.2 / maxDim
    const localLift = (size.y || maxDim) * 0.48

    let fallbackCounter = 1
    cloned.traverse((child) => {
      if (!child.isMesh) return

      const rawName =
        child.name?.trim() ||
        child.parent?.name?.trim() ||
        `Mesh_${fallbackCounter++}`

      child.castShadow = true
      child.receiveShadow = true

      if (child.material) {
        child.material = Array.isArray(child.material)
          ? child.material.map(cloneMaterialWithDefaults)
          : cloneMaterialWithDefaults(child.material)
      }

      entries.push({
        uuid: child.uuid,
        name: rawName,
        mesh: child,
        baseY: child.position.y,
      })
    })

    return {
      clonedScene: cloned,
      meshEntries: entries,
      scale: normalizedScale,
      offset: [-center.x, -center.y, -center.z],
      liftLocal: localLift,
    }
  }, [scene])

  // Dispose cloned materials cleanly only when replacing/unmounting the scene
  useEffect(() => {
    const previous = prevCloneRef.current
    prevCloneRef.current = clonedScene

    if (previous && previous !== clonedScene) {
      previous.traverse((child) => {
        if (!child.isMesh || !child.material) return
        if (Array.isArray(child.material)) {
          child.material.forEach((mat) => mat.dispose())
        } else {
          child.material.dispose()
        }
      })
    }
  }, [clonedScene])

  // Compute mesh -> anatomyData part lookup map
  const entryMatches = useMemo(() => {
    const map = new Map()
    for (const entry of meshEntries) {
      const part = matchMeshToPart(entry.name, data, manualMappings)
      map.set(entry.uuid, part)
    }
    return map
  }, [meshEntries, data, manualMappings])

  // Report discovered mesh names and match state to the Mesh Mapper popover
  useEffect(() => {
    const summary = meshEntries.map((entry) => ({
      uuid: entry.uuid,
      name: entry.name,
      matchedPartId: entryMatches.get(entry.uuid)?.id || null,
    }))
    onMeshesDiscovered?.(summary)
  }, [meshEntries, entryMatches, onMeshesDiscovered])

  // Animate peeling, hover lift, opacity, and selection highlights
  useFrame((_, delta) => {
    const speed = Math.min(delta * 7, 1)
    const totalLayers = data.length || 1

    for (const entry of meshEntries) {
      const { mesh, baseY, uuid } = entry
      const part = entryMatches.get(uuid)
      const isHovered = hoveredUuidRef.current === uuid

      let targetY = baseY
      let targetOpacityFactor = 1
      let isSelected = false
      let isDimmed = false
      let shouldHide = false

      if (part) {
        const layerThreshold = (part.peelOrder - 1) / totalLayers
        const peelProgress = THREE.MathUtils.clamp(
          (peelAmount - layerThreshold) * totalLayers,
          0,
          1
        )
        isSelected = selectedPart?.id === part.id
        isDimmed = isolated && Boolean(selectedPart) && !isSelected

        const hoverLift = isHovered && !isDimmed ? liftLocal * 0.045 : 0
        targetY = baseY + peelProgress * liftLocal + hoverLift
        targetOpacityFactor = isDimmed
          ? 0.08
          : THREE.MathUtils.clamp(1 - peelProgress * 0.96, 0.04, 1)
        shouldHide = peelProgress > 0.96 && !isSelected
      } else {
        isDimmed = isolated && Boolean(selectedPart)
        targetOpacityFactor = isDimmed ? 0.08 : 1
        targetY = baseY
        shouldHide = false
      }

      mesh.visible = !shouldHide
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, speed)

      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : mesh.material
          ? [mesh.material]
          : []

      for (const mat of materials) {
        const baseOpacity = mat.userData.baseOpacity ?? 1
        const baseTransparent = Boolean(mat.userData.baseTransparent)
        const desiredOpacity = baseOpacity * targetOpacityFactor
        const nextOpacity = THREE.MathUtils.lerp(mat.opacity, desiredOpacity, speed)

        mat.opacity = nextOpacity
        const needsTransparency = nextOpacity < 0.99 || baseTransparent
        if (mat.transparent !== needsTransparency) {
          mat.transparent = needsTransparency
          mat.needsUpdate = true
        }
        mat.depthWrite = nextOpacity > 0.55

        if (mat.emissive && mat.userData.baseEmissive) {
          const targetEmissive = isSelected
            ? SELECT_EMISSIVE
            : isHovered && !isDimmed
              ? HOVER_EMISSIVE
              : mat.userData.baseEmissive
          const targetIntensity = isSelected
            ? 0.22
            : isHovered && !isDimmed
              ? 0.1
              : mat.userData.baseEmissiveIntensity ?? 0

          mat.emissive.lerp(targetEmissive, speed)
          mat.emissiveIntensity = THREE.MathUtils.lerp(
            mat.emissiveIntensity ?? 0,
            targetIntensity,
            speed
          )
        }
      }
    }
  })

  const resolveHitEntry = (object) => {
    let curr = object
    while (curr) {
      const hit = meshEntries.find((entry) => entry.uuid === curr.uuid)
      if (hit) return hit
      curr = curr.parent
    }
    return null
  }

  return (
    <group scale={scale}>
      <primitive
        object={clonedScene}
        position={offset}
        onClick={(e) => {
          e.stopPropagation()
          const hit = resolveHitEntry(e.object)
          if (!hit) return
          const matchedPart = entryMatches.get(hit.uuid)
          if (matchedPart) {
            onSelect(matchedPart)
          }
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          const hit = resolveHitEntry(e.object)
          hoveredUuidRef.current = hit ? hit.uuid : null
          const matchedPart = hit ? entryMatches.get(hit.uuid) : null
          document.body.style.cursor = matchedPart ? 'pointer' : 'grab'
        }}
        onPointerOut={() => {
          hoveredUuidRef.current = null
          document.body.style.cursor = 'auto'
        }}
      />
    </group>
  )
}