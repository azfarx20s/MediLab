import React, { useRef, useState, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const HEART_POS = [0, -0.1, 0]
const HEART_ROT = [0.08, 0.12, -0.28]
const HEART_RX = 0.92
const HEART_RY = 1.15
const HEART_RZ = 0.78

function createMyocardiumTexture(baseHex) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)

  // Helical myocardial fiber striations
  ctx.save()
  ctx.translate(128, 128)
  ctx.rotate(-0.35)
  for (let y = -200; y < 200; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(255,240,235,0.08)' : 'rgba(42,6,8,0.18)'
    ctx.fillRect(-200, y, 400, 2.5)
  }
  ctx.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(2, 2)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function heartSurfacePoint(theta, phi, pad = 0.04) {
  return new THREE.Vector3(
    (HEART_RX + pad) * Math.cos(phi) * Math.sin(theta),
    (HEART_RY + pad) * Math.sin(phi),
    (HEART_RZ + pad) * Math.cos(phi) * Math.cos(theta)
  )
}

function getLayerPeel(part, peelAmount, totalLayers, isSelected, isDimmed, maxOpacity = 1) {
  const threshold = (part.peelOrder - 1) / totalLayers
  const peelProgress = THREE.MathUtils.clamp((peelAmount - threshold) * totalLayers, 0, 1)
  const targetOpacity = isDimmed
    ? Math.min(0.08, maxOpacity)
    : THREE.MathUtils.clamp((1 - peelProgress * 0.96) * maxOpacity, 0.04, maxOpacity)
  const isHidden = peelProgress > 0.97 && !isSelected

  return { peelProgress, targetOpacity, isHidden }
}

function applyGroupOpacity(group, targetOpacity, speed) {
  group.traverse((child) => {
    if (!child.isMesh || !child.material) return
    child.material.opacity = THREE.MathUtils.lerp(child.material.opacity, targetOpacity, speed)
    child.material.depthWrite = child.material.opacity > 0.52
  })
}

function ThoracicCageGroup({ part, isSelected, isDimmed, peelAmount, totalLayers, onSelect }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const ribCurves = useMemo(() => {
    const levels = [
      { y: 0.94, width: 1.56, frontZ: 1.32, backZ: -0.35 },
      { y: 0.48, width: 1.78, frontZ: 1.40, backZ: -0.38 },
      { y: 0.02, width: 1.88, frontZ: 1.42, backZ: -0.38 },
      { y: -0.44, width: 1.84, frontZ: 1.36, backZ: -0.35 },
      { y: -0.90, width: 1.66, frontZ: 1.24, backZ: -0.30 },
    ]

    return levels.flatMap((lvl, idx) =>
      [-1, 1].map((side) => ({
        key: `rib-${idx}-${side}`,
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * lvl.width * 0.78, lvl.y + 0.16, lvl.backZ),
          new THREE.Vector3(side * lvl.width, lvl.y + 0.05, 0.25),
          new THREE.Vector3(side * lvl.width * 0.72, lvl.y - 0.08, lvl.frontZ * 0.86),
          new THREE.Vector3(side * 0.22, lvl.y - 0.02, lvl.frontZ),
        ]),
      }))
    )
  }, [])

  const { peelProgress, targetOpacity, isHidden } = getLayerPeel(
    part,
    peelAmount,
    totalLayers,
    isSelected,
    isDimmed,
    1
  )

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)
    const lift = hovered && !isDimmed ? 0.05 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      peelProgress * 1.9 + lift,
      speed
    )
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      peelProgress * 1.45,
      speed
    )
    applyGroupOpacity(groupRef.current, targetOpacity, speed)
  })

  if (isHidden) return null

  const emissive = isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'
  const emissiveIntensity = isSelected ? 0.16 : hovered ? 0.07 : 0

  return (
    <group
      ref={groupRef}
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
      {/* Sternum: Manubrium, Body, Xiphoid */}
      <mesh position={[0, 1.04, 1.33]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.36, 0.14]} />
        <meshStandardMaterial
          color="#e2d9ca"
          roughness={0.62}
          transparent
          opacity={targetOpacity}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      <mesh position={[0, 0.16, 1.40]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 1.32, 0.12]} />
        <meshStandardMaterial
          color="#e5dccd"
          roughness={0.6}
          transparent
          opacity={targetOpacity}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      <mesh position={[0, -0.72, 1.32]} castShadow>
        <coneGeometry args={[0.14, 0.38, 4]} />
        <meshStandardMaterial
          color="#d5cbba"
          roughness={0.68}
          transparent
          opacity={targetOpacity}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Bilateral Curved Ribs */}
      {ribCurves.map(({ key, curve }) => (
        <mesh key={key} castShadow receiveShadow>
          <tubeGeometry args={[curve, 24, 0.085, 10, false]} />
          <meshStandardMaterial
            color="#dfd6c7"
            roughness={0.62}
            transparent
            opacity={targetOpacity}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
      ))}
    </group>
  )
}

function PericardiumGroup({ part, isSelected, isDimmed, peelAmount, totalLayers, onSelect }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const { peelProgress, targetOpacity, isHidden } = getLayerPeel(
    part,
    peelAmount,
    totalLayers,
    isSelected,
    isDimmed,
    0.36
  )

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)
    const lift = hovered && !isDimmed ? 0.05 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      HEART_POS[1] + peelProgress * 2.1 + lift,
      speed
    )
    groupRef.current.traverse((child) => {
      if (!child.isMesh || !child.material) return
      child.material.opacity = THREE.MathUtils.lerp(
        child.material.opacity,
        targetOpacity,
        speed
      )
    })
  })

  if (isHidden) return null

  return (
    <group
      ref={groupRef}
      position={HEART_POS}
      rotation={HEART_ROT}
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
      <mesh scale={[1.22, 1.40, 1.06]}>
        <sphereGeometry args={[1, 40, 32]} />
        <meshStandardMaterial
          color="#dfd9ce"
          roughness={0.35}
          metalness={0.05}
          transparent
          opacity={targetOpacity}
          depthWrite={false}
          emissive={isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'}
          emissiveIntensity={isSelected ? 0.2 : hovered ? 0.08 : 0}
        />
      </mesh>
    </group>
  )
}

function GreatVesselsGroup({ part, isSelected, isDimmed, peelAmount, totalLayers, onSelect }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const curves = useMemo(
    () => ({
      svc: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.66, 1.82, -0.02),
        new THREE.Vector3(-0.62, 1.20, 0.04),
        new THREE.Vector3(-0.56, 0.56, 0.08),
      ]),
      aortaArch: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.06, 0.42, -0.02),
        new THREE.Vector3(0.02, 1.18, 0.12),
        new THREE.Vector3(0.28, 1.44, -0.14),
        new THREE.Vector3(0.58, 1.18, -0.46),
        new THREE.Vector3(0.42, 0.12, -0.66),
      ]),
      brachiocephalic: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.02, 1.26, 0.04),
        new THREE.Vector3(-0.18, 1.82, 0.04),
      ]),
      leftCarotid: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.18, 1.40, -0.06),
        new THREE.Vector3(0.20, 1.88, -0.06),
      ]),
      leftSubclavian: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.42, 1.36, -0.24),
        new THREE.Vector3(0.56, 1.84, -0.26),
      ]),
      pulmTrunk: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.16, 0.40, 0.34),
        new THREE.Vector3(-0.06, 0.88, 0.28),
        new THREE.Vector3(0.12, 1.00, 0.08),
      ]),
      leftPulm: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.10, 0.98, 0.08),
        new THREE.Vector3(0.92, 0.96, -0.14),
      ]),
      rightPulm: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.10, 0.98, 0.08),
        new THREE.Vector3(-0.92, 0.92, -0.16),
      ]),
    }),
    []
  )

  const { peelProgress, targetOpacity, isHidden } = getLayerPeel(
    part,
    peelAmount,
    totalLayers,
    isSelected,
    isDimmed,
    1
  )

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)
    const lift = hovered && !isDimmed ? 0.05 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      peelProgress * 2.1 + lift,
      speed
    )
    applyGroupOpacity(groupRef.current, targetOpacity, speed)
  })

  if (isHidden) return null

  const emissive = isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'
  const emissiveIntensity = isSelected ? 0.18 : hovered ? 0.08 : 0

  return (
    <group
      ref={groupRef}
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
      {/* Superior Vena Cava */}
      <mesh castShadow>
        <tubeGeometry args={[curves.svc, 24, 0.21, 16, false]} />
        <meshStandardMaterial
          color="#2b4f8c"
          roughness={0.44}
          transparent
          opacity={targetOpacity}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Aortic Arch & 3 Superior Branches */}
      {[
        { curve: curves.aortaArch, radius: 0.23 },
        { curve: curves.brachiocephalic, radius: 0.10 },
        { curve: curves.leftCarotid, radius: 0.08 },
        { curve: curves.leftSubclavian, radius: 0.08 },
      ].map((seg, idx) => (
        <mesh key={idx} castShadow>
          <tubeGeometry args={[seg.curve, 32, seg.radius, 16, false]} />
          <meshStandardMaterial
            color="#b4392e"
            roughness={0.38}
            transparent
            opacity={targetOpacity}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
      ))}

      {/* Pulmonary Trunk & Bifurcation */}
      {[
        { curve: curves.pulmTrunk, radius: 0.19 },
        { curve: curves.leftPulm, radius: 0.12 },
        { curve: curves.rightPulm, radius: 0.12 },
      ].map((seg, idx) => (
        <mesh key={`p-${idx}`} castShadow>
          <tubeGeometry args={[seg.curve, 24, seg.radius, 14, false]} />
          <meshStandardMaterial
            color="#4a6491"
            roughness={0.42}
            transparent
            opacity={targetOpacity}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
      ))}
    </group>
  )
}

function CoronaryVesselsGroup({ part, isSelected, isDimmed, peelAmount, totalLayers, onSelect }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const paths = useMemo(
    () => ({
      lad: new THREE.CatmullRomCurve3([
        heartSurfacePoint(0.16, 0.56),
        heartSurfacePoint(0.19, 0.26),
        heartSurfacePoint(0.24, -0.06),
        heartSurfacePoint(0.32, -0.38),
        heartSurfacePoint(0.38, -0.68),
      ]),
      lcx: new THREE.CatmullRomCurve3([
        heartSurfacePoint(0.18, 0.54),
        heartSurfacePoint(0.55, 0.42),
        heartSurfacePoint(0.95, 0.28),
        heartSurfacePoint(1.30, 0.16),
      ]),
      rca: new THREE.CatmullRomCurve3([
        heartSurfacePoint(-0.22, 0.52),
        heartSurfacePoint(-0.58, 0.24),
        heartSurfacePoint(-0.82, -0.10),
        heartSurfacePoint(-0.62, -0.44),
        heartSurfacePoint(-0.24, -0.66),
      ]),
      cardiacVein: new THREE.CatmullRomCurve3([
        heartSurfacePoint(0.30, 0.52, 0.045),
        heartSurfacePoint(0.30, 0.20, 0.045),
        heartSurfacePoint(0.34, -0.12, 0.045),
        heartSurfacePoint(0.42, -0.48, 0.045),
      ]),
    }),
    []
  )

  const { peelProgress, targetOpacity, isHidden } = getLayerPeel(
    part,
    peelAmount,
    totalLayers,
    isSelected,
    isDimmed,
    1
  )

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)
    const lift = hovered && !isDimmed ? 0.05 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      HEART_POS[1] + peelProgress * 2.1 + lift,
      speed
    )
    applyGroupOpacity(groupRef.current, targetOpacity, speed)
  })

  if (isHidden) return null

  const emissive = isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'
  const emissiveIntensity = isSelected ? 0.22 : hovered ? 0.08 : 0

  return (
    <group
      ref={groupRef}
      position={HEART_POS}
      rotation={HEART_ROT}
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
      {[paths.lad, paths.lcx, paths.rca].map((curve, idx) => (
        <mesh key={idx} castShadow>
          <tubeGeometry args={[curve, 28, 0.046, 12, false]} />
          <meshStandardMaterial
            color="#d14034"
            roughness={0.34}
            transparent
            opacity={targetOpacity}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
      ))}
      <mesh castShadow>
        <tubeGeometry args={[paths.cardiacVein, 28, 0.036, 10, false]} />
        <meshStandardMaterial
          color="#2a4f91"
          roughness={0.44}
          transparent
          opacity={targetOpacity}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    </group>
  )
}

function MyocardiumGroup({ part, isSelected, isDimmed, peelAmount, totalLayers, onSelect }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const texture = useMemo(() => createMyocardiumTexture(part.color), [part.color])
  useEffect(() => () => texture.dispose(), [texture])

  const { peelProgress, targetOpacity, isHidden } = getLayerPeel(
    part,
    peelAmount,
    totalLayers,
    isSelected,
    isDimmed,
    1
  )

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)
    const lift = hovered && !isDimmed ? 0.05 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      HEART_POS[1] + peelProgress * 2.15 + lift,
      speed
    )

    // Subtle physiological double-beat pulse
    const t = clock.getElapsedTime() % 1.15
    const lub = Math.exp(-Math.pow((t - 0.14) / 0.06, 2)) * 0.022
    const dub = Math.exp(-Math.pow((t - 0.34) / 0.05, 2)) * 0.012
    const baseScale = isSelected ? 1.03 : hovered ? 1.015 : 1.0
    const targetScale = baseScale + (isDimmed ? 0 : lub + dub)
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, speed)
    )

    applyGroupOpacity(groupRef.current, targetOpacity, speed)
  })

  if (isHidden) return null

  return (
    <group
      ref={groupRef}
      position={HEART_POS}
      rotation={HEART_ROT}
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
      <mesh scale={[HEART_RX, HEART_RY, HEART_RZ]} castShadow receiveShadow>
        <sphereGeometry args={[1, 44, 34]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.62}
          metalness={0.03}
          transparent
          opacity={targetOpacity}
          emissive={isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'}
          emissiveIntensity={isSelected ? 0.16 : hovered ? 0.06 : 0}
        />
      </mesh>
    </group>
  )
}

function ChambersGroup({ part, isSelected, isDimmed, peelAmount, totalLayers, onSelect }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const { peelProgress, targetOpacity, isHidden } = getLayerPeel(
    part,
    peelAmount,
    totalLayers,
    isSelected,
    isDimmed,
    1
  )

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)
    const lift = hovered && !isDimmed ? 0.05 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      HEART_POS[1] + peelProgress * 2.0 + lift,
      speed
    )
    applyGroupOpacity(groupRef.current, targetOpacity, speed)
  })

  if (isHidden) return null

  const emissive = isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'
  const emissiveIntensity = isSelected ? 0.18 : hovered ? 0.06 : 0

  const chambers = [
    // Anatomical Right sits on viewer's left (-x)
    { id: 'ra', pos: [-0.40, 0.34, 0.06], scale: [0.33, 0.35, 0.32], color: '#4a6491' },
    { id: 'rv', pos: [-0.22, -0.24, 0.20], scale: [0.36, 0.46, 0.30], color: '#38527d' },
    // Anatomical Left sits on viewer's right (+x)
    { id: 'la', pos: [0.36, 0.36, -0.22], scale: [0.31, 0.30, 0.28], color: '#a33c44' },
    { id: 'lv', pos: [0.28, -0.28, -0.02], scale: [0.36, 0.54, 0.34], color: '#7c232d' },
  ]

  return (
    <group
      ref={groupRef}
      position={HEART_POS}
      rotation={HEART_ROT}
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
      {chambers.map((c) => (
        <mesh key={c.id} position={c.pos} scale={c.scale} castShadow>
          <sphereGeometry args={[1, 28, 22]} />
          <meshStandardMaterial
            color={c.color}
            roughness={0.55}
            transparent
            opacity={targetOpacity}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
          />
        </mesh>
      ))}

      {/* Interventricular Septum Divider */}
      <mesh position={[0.04, -0.24, 0.06]} castShadow>
        <boxGeometry args={[0.07, 0.84, 0.54]} />
        <meshStandardMaterial
          color="#e2d7c8"
          roughness={0.68}
          transparent
          opacity={targetOpacity}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
    </group>
  )
}

function ValvesGroup({ part, isSelected, isDimmed, peelAmount, totalLayers, onSelect }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)

  const { peelProgress, targetOpacity, isHidden } = getLayerPeel(
    part,
    peelAmount,
    totalLayers,
    isSelected,
    isDimmed,
    1
  )

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = Math.min(delta * 7, 1)
    const lift = hovered && !isDimmed ? 0.05 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      HEART_POS[1] + 0.14 + peelProgress * 1.4 + lift,
      speed
    )
    applyGroupOpacity(groupRef.current, targetOpacity, speed)
  })

  if (isHidden) return null

  const emissive = isSelected ? '#1e3a8a' : hovered ? '#78716c' : '#000000'
  const emissiveIntensity = isSelected ? 0.2 : hovered ? 0.08 : 0

  const valves = [
    { id: 'tricuspid', pos: [-0.30, 0.0, 0.14], r: 0.23, tint: '#6380b0' },
    { id: 'pulmonary', pos: [-0.08, 0.24, 0.30], r: 0.16, tint: '#5471a3' },
    { id: 'mitral', pos: [0.30, 0.02, -0.14], r: 0.21, tint: '#bf656c' },
    { id: 'aortic', pos: [0.06, 0.12, 0.04], r: 0.15, tint: '#c9564e' },
  ]

  return (
    <group
      ref={groupRef}
      position={[HEART_POS[0], HEART_POS[1] + 0.14, HEART_POS[2]]}
      rotation={[Math.PI * 0.42, 0.1, -0.22]}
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
      {valves.map((v) => (
        <group key={v.id} position={v.pos}>
          {/* Fibrous Annulus Ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[v.r, 0.042, 14, 32]} />
            <meshStandardMaterial
              color="#ede6d9"
              roughness={0.48}
              transparent
              opacity={targetOpacity}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>
          {/* Valve Cusp Membrane Disc */}
          <mesh>
            <cylinderGeometry args={[v.r * 0.85, v.r * 0.85, 0.03, 24]} />
            <meshStandardMaterial
              color={v.tint}
              roughness={0.42}
              transparent
              opacity={targetOpacity}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function HeartThoraxModel({
  data,
  selectedPart,
  isolated,
  peelAmount,
  onSelect,
}) {
  return (
    <group position={[0, 0.02, 0]}>
      {data.map((part) => {
        const isSelected = selectedPart?.id === part.id
        const isDimmed = isolated && Boolean(selectedPart) && !isSelected
        const shared = {
          part,
          isSelected,
          isDimmed,
          peelAmount,
          totalLayers: data.length,
          onSelect,
        }

        switch (part.id) {
          case 'thoracic_cage':
            return <ThoracicCageGroup key={part.id} {...shared} />
          case 'pericardium':
            return <PericardiumGroup key={part.id} {...shared} />
          case 'great_vessels':
            return <GreatVesselsGroup key={part.id} {...shared} />
          case 'coronary_vessels':
            return <CoronaryVesselsGroup key={part.id} {...shared} />
          case 'myocardium':
            return <MyocardiumGroup key={part.id} {...shared} />
          case 'heart_chambers':
            return <ChambersGroup key={part.id} {...shared} />
          case 'heart_valves':
            return <ValvesGroup key={part.id} {...shared} />
          default:
            return null
        }
      })}
    </group>
  )
}