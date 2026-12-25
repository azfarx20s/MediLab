import React, { useRef, useState, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

function createLayerTexture(partId, baseHex) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)

  if (partId === 'muscle') {
    for (let y = 0; y < 256; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(255,245,240,0.09)' : 'rgba(60,12,12,0.18)'
      ctx.fillRect(0, y, 256, 2.5)
    }
  } else if (partId === 'hypodermis') {
    for (let i = 0; i < 85; i++) {
      const x = ((i * 53) % 236) + 10
      const y = ((i * 97) % 236) + 10
      const r = 6 + (i % 6)
      ctx.strokeStyle = 'rgba(130, 86, 24, 0.2)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.stroke()
    }
  } else if (partId === 'bone') {
    for (let i = 0; i < 150; i++) {
      const x = (i * 71) % 256
      const y = (i * 43) % 256
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(110,102,90,0.12)'
      ctx.fillRect(x, y, 10, 2)
    }
  } else {
    for (let i = 0; i < 140; i++) {
      const x = (i * 61) % 256
      const y = (i * 89) % 256
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,245,0.08)' : 'rgba(60,48,38,0.05)'
      ctx.fillRect(x, y, 3.5, 3.5)
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(2, 2)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function NeurovascularBundleGroup({
  part,
  isSelected,
  isDimmed,
  peelAmount,
  onSelect,
  totalLayers,
}) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const layerThreshold = (part.peelOrder - 1) / totalLayers
  const peelProgress = THREE.MathUtils.clamp(
    (peelAmount - layerThreshold) * totalLayers,
    0,
    1
  )

  const targetOpacity = isDimmed
    ? 0.1
    : THREE.MathUtils.clamp(1 - peelProgress * 0.96, 0.04, 1)

  const hoverLift = hovered && !isDimmed ? 0.06 : 0
  const targetY = part.position[1] + peelProgress * 2.15 + hoverLift
  const isHidden = peelProgress > 0.98 && !isSelected

  const tubeLength = part.size[0]
  const vesselRadius = part.size[1] * 0.36

  const { arteryCurve, veinCurve, nerveCurve } = useMemo(() => {
    const halfL = tubeLength / 2
    const makeCurve = (zBase, yBase, waveAmp, phase) =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-halfL, yBase, zBase),
        new THREE.Vector3(-halfL * 0.33, yBase + Math.sin(phase) * waveAmp, zBase + 0.08),
        new THREE.Vector3(halfL * 0.33, yBase - Math.cos(phase) * waveAmp, zBase - 0.08),
        new THREE.Vector3(halfL, yBase, zBase),
      ])

    return {
      arteryCurve: makeCurve(-0.34, 0.03, 0.03, 0.4),
      veinCurve: makeCurve(0.0, -0.02, 0.025, 1.8),
      nerveCurve: makeCurve(0.34, 0.04, 0.035, 3.1),
    }
  }, [tubeLength])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)

    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      speed
    )

    const targetScale = isSelected ? 1.03 : hovered ? 1.015 : 1.0
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, speed)
    )

    groupRef.current.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.opacity = THREE.MathUtils.lerp(
          child.material.opacity,
          targetOpacity,
          speed
        )
      }
    })
  })

  if (isHidden) return null

  const emissiveColor = isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'
  const emissiveIntensity = isSelected ? 0.14 : hovered ? 0.06 : 0

  return (
    <group
      ref={groupRef}
      position={[part.position[0], part.position[1], part.position[2]]}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(part)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      <mesh castShadow>
        <tubeGeometry args={[arteryCurve, 32, vesselRadius, 16, false]} />
        <meshStandardMaterial
          color="#b83a2d"
          roughness={0.4}
          metalness={0.04}
          transparent
          opacity={targetOpacity}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          depthWrite={targetOpacity > 0.5}
        />
      </mesh>

      <mesh castShadow>
        <tubeGeometry args={[veinCurve, 32, vesselRadius * 1.12, 16, false]} />
        <meshStandardMaterial
          color="#244b8a"
          roughness={0.46}
          metalness={0.04}
          transparent
          opacity={targetOpacity}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          depthWrite={targetOpacity > 0.5}
        />
      </mesh>

      <mesh castShadow>
        <tubeGeometry args={[nerveCurve, 32, vesselRadius * 0.78, 16, false]} />
        <meshStandardMaterial
          color="#c99a2e"
          roughness={0.52}
          metalness={0.02}
          transparent
          opacity={targetOpacity}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          depthWrite={targetOpacity > 0.5}
        />
      </mesh>
    </group>
  )
}

function AnatomyLayer({
  part,
  isSelected,
  isDimmed,
  peelAmount,
  onSelect,
  totalLayers,
}) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const texture = useMemo(
    () => createLayerTexture(part.id, part.color),
    [part.id, part.color]
  )

  useEffect(() => {
    return () => texture.dispose()
  }, [texture])

  const layerThreshold = (part.peelOrder - 1) / totalLayers
  const peelProgress = THREE.MathUtils.clamp(
    (peelAmount - layerThreshold) * totalLayers,
    0,
    1
  )

  const targetOpacity = isDimmed
    ? 0.09
    : THREE.MathUtils.clamp(1 - peelProgress * 0.96, 0.04, 1)

  const hoverLift = hovered && !isDimmed ? 0.055 : 0
  const targetY = part.position[1] + peelProgress * 2.15 + hoverLift
  const isHidden = peelProgress > 0.98 && !isSelected

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)

    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      speed
    )

    const targetScale = isSelected ? 1.028 : hovered ? 1.012 : 1.0
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, speed)
    )

    groupRef.current.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.opacity = THREE.MathUtils.lerp(
          child.material.opacity,
          targetOpacity,
          speed
        )
      }
    })
  })

  if (isHidden) return null

  const bevelRadius = Math.min(0.06, part.size[1] * 0.22)

  return (
    <group
      ref={groupRef}
      position={[part.position[0], part.position[1], part.position[2]]}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(part)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      <RoundedBox
        args={part.size}
        radius={bevelRadius}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={texture}
          transparent
          opacity={targetOpacity}
          roughness={part.id === 'bone' ? 0.56 : part.id === 'muscle' ? 0.78 : 0.68}
          metalness={0.02}
          emissive={isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'}
          emissiveIntensity={isSelected ? 0.14 : hovered ? 0.05 : 0}
          depthWrite={targetOpacity > 0.5}
        />
      </RoundedBox>
    </group>
  )
}

export default function AnatomyModel({
  data,
  selectedPart,
  isolated,
  peelAmount,
  onSelect,
}) {
  return (
    <group position={[0, 0.05, 0]}>
      {data.map((part) => {
        const isSelected = selectedPart?.id === part.id
        const isDimmed = isolated && selectedPart && !isSelected

        if (part.id === 'neurovascular') {
          return (
            <NeurovascularBundleGroup
              key={part.id}
              part={part}
              isSelected={isSelected}
              isDimmed={isDimmed}
              peelAmount={peelAmount}
              totalLayers={data.length}
              onSelect={onSelect}
            />
          )
        }

        return (
          <AnatomyLayer
            key={part.id}
            part={part}
            isSelected={isSelected}
            isDimmed={isDimmed}
            peelAmount={peelAmount}
            totalLayers={data.length}
            onSelect={onSelect}
          />
        )
      })}
    </group>
  )
}