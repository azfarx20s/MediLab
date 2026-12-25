import React, { useRef, useState, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const BONE_BASE = '#ede7da'
const BODY_BASE = '#e5ded2'
const SELECT_TINT = '#2d635b'
const HOVER_TINT = '#547f79'

function getVisualState(isSelected, isHovered, dimmed) {
  const emissive = isSelected ? SELECT_TINT : isHovered ? HOVER_TINT : '#000000'
  const emissiveIntensity = isSelected ? 0.34 : isHovered ? 0.16 : 0
  const opacity = dimmed ? 0.28 : 1
  return { emissive, emissiveIntensity, opacity }
}

function usePartHandlers(part, onSelect, setHoveredId) {
  return {
    onClick: (e) => {
      e.stopPropagation()
      onSelect(part)
    },
    onPointerOver: (e) => {
      e.stopPropagation()
      setHoveredId(part.id)
      document.body.style.cursor = 'pointer'
    },
    onPointerOut: (e) => {
      e.stopPropagation()
      setHoveredId((curr) => (curr === part.id ? null : curr))
      document.body.style.cursor = 'auto'
    },
  }
}

export default function FloatingBody3D({
  parts,
  showSkeleton,
  sex,
  selectedPart,
  onSelect,
  freezeFloat = false,
}) {
  const rootRef = useRef()
  const femaleBlendRef = useRef(sex === 'female' ? 1 : 0)

  // Morphable refs — Skeleton
  const skelHeadRef = useRef()
  const skelJawRef = useRef()
  const skelBrowRef = useRef()
  const skelSpineRef = useRef()
  const skelSacrumRef = useRef()
  const skelThoraxRef = useRef()
  const skelPelvisRef = useRef()
  const skelPubicArchLRef = useRef()
  const skelPubicArchRRef = useRef()
  const skelArmLRef = useRef()
  const skelArmRRef = useRef()
  const skelClavicleLRef = useRef()
  const skelClavicleRRef = useRef()
  const skelForearmLRef = useRef()
  const skelForearmRRef = useRef()
  const skelThighLRef = useRef()
  const skelThighRRef = useRef()
  const skelLegLRef = useRef()
  const skelLegRRef = useRef()

  // Morphable refs — Body Form
  const bodyHeadRef = useRef()
  const bodyNeckAdamRef = useRef()
  const bodyThoraxRef = useRef()
  const bodyBreastLRef = useRef()
  const bodyBreastRRef = useRef()
  const bodyPecLRef = useRef()
  const bodyPecRRef = useRef()
  const bodyAbdomenRef = useRef()
  const bodyPelvisRef = useRef()
  const bodyArmLRef = useRef()
  const bodyArmRRef = useRef()
  const bodyForearmLRef = useRef()
  const bodyForearmRRef = useRef()
  const bodyThighLRef = useRef()
  const bodyThighRRef = useRef()
  const bodyLegLRef = useRef()
  const bodyLegRRef = useRef()

  const [hoveredId, setHoveredId] = useState(null)

  const partMap = useMemo(() => {
    const map = {}
    for (const p of parts) {
      map[p.id] = p
    }
    return map
  }, [parts])

  // Procedural curved rib geometry (10 anatomical pairs + floating ribs)
  const ribGeometries = useMemo(() => {
    const levels = [
      { y: 1.24, w: 0.34, fz: 0.24, bz: -0.14, r: 0.017, gap: 0.06 },
      { y: 1.15, w: 0.42, fz: 0.27, bz: -0.17, r: 0.018, gap: 0.06 },
      { y: 1.05, w: 0.47, fz: 0.29, bz: -0.19, r: 0.019, gap: 0.06 },
      { y: 0.95, w: 0.50, fz: 0.30, bz: -0.20, r: 0.019, gap: 0.06 },
      { y: 0.85, w: 0.51, fz: 0.29, bz: -0.20, r: 0.019, gap: 0.06 },
      { y: 0.75, w: 0.50, fz: 0.27, bz: -0.19, r: 0.018, gap: 0.08 },
      { y: 0.65, w: 0.47, fz: 0.24, bz: -0.17, r: 0.018, gap: 0.14 },
      { y: 0.56, w: 0.44, fz: 0.19, bz: -0.16, r: 0.017, gap: 0.22 },
      { y: 0.49, w: 0.39, fz: 0.08, bz: -0.15, r: 0.016, gap: 0.30 },
      { y: 0.42, w: 0.31, fz: -0.02, bz: -0.14, r: 0.015, gap: 0.30 },
    ]

    const created = []
    levels.forEach((lvl, idx) => {
      ;[-1, 1].forEach((side) => {
        const pts = [
          new THREE.Vector3(side * 0.06, lvl.y + 0.04, lvl.bz),
          new THREE.Vector3(side * lvl.w * 0.78, lvl.y + 0.02, lvl.bz * 0.45),
          new THREE.Vector3(side * lvl.w, lvl.y - 0.02, 0.04),
          new THREE.Vector3(side * lvl.w * 0.72, lvl.y - 0.05, lvl.fz * 0.86),
        ]
        if (idx < 8) {
          pts.push(new THREE.Vector3(side * lvl.gap, lvl.y - 0.04, lvl.fz))
        }
        const curve = new THREE.CatmullRomCurve3(pts)
        created.push({
          key: `rib-${idx}-${side}`,
          geometry: new THREE.TubeGeometry(curve, 20, lvl.r, 8, false),
        })
      })
    })
    return created
  }, [])

  // Curved clavicle geometry (left & right S-curve)
  const clavicleGeometries = useMemo(() => {
    return [-1, 1].map((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.07, 1.30, 0.21),
        new THREE.Vector3(side * 0.24, 1.33, 0.23),
        new THREE.Vector3(side * 0.42, 1.35, 0.11),
        new THREE.Vector3(side * 0.56, 1.33, 0.01),
      ])
      return {
        side,
        geometry: new THREE.TubeGeometry(curve, 18, 0.024, 8, false),
      }
    })
  }, [])

  // Curved iliac rim tubes for anatomically crisp pelvis crest
  const iliacCrestGeometries = useMemo(() => {
    return [-1, 1].map((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.11, -0.06, -0.14),
        new THREE.Vector3(side * 0.29, 0.02, -0.08),
        new THREE.Vector3(side * 0.36, -0.01, 0.07),
        new THREE.Vector3(side * 0.30, -0.10, 0.17),
      ])
      return {
        side,
        geometry: new THREE.TubeGeometry(curve, 18, 0.032, 10, false),
      }
    })
  }, [])

  useEffect(() => {
    return () => {
      ribGeometries.forEach((r) => r.geometry.dispose())
      clavicleGeometries.forEach((c) => c.geometry.dispose())
      iliacCrestGeometries.forEach((i) => i.geometry.dispose())
    }
  }, [ribGeometries, clavicleGeometries, iliacCrestGeometries])

  // Vertebral stack layout (cervical -> thoracic -> lumbar)
  const vertebrae = useMemo(() => {
    const items = []
    // Cervical C1-C7
    for (let i = 0; i < 6; i += 1) {
      items.push({
        id: `c-${i}`,
        y: 1.66 - i * 0.056,
        z: -0.09 + Math.sin((i / 5) * Math.PI) * 0.02,
        r: 0.055,
        h: 0.04,
        spinous: 0.06,
      })
    }
    // Thoracic T1-T12
    for (let i = 0; i < 11; i += 1) {
      items.push({
        id: `t-${i}`,
        y: 1.29 - i * 0.073,
        z: -0.13 - Math.sin((i / 10) * Math.PI) * 0.055,
        r: 0.068 + i * 0.0015,
        h: 0.054,
        spinous: 0.09,
      })
    }
    // Lumbar L1-L5
    for (let i = 0; i < 5; i += 1) {
      items.push({
        id: `l-${i}`,
        y: 0.44 - i * 0.095,
        z: -0.11 + Math.sin((i / 4) * Math.PI) * 0.045,
        r: 0.088 + i * 0.003,
        h: 0.07,
        spinous: 0.095,
      })
    }
    return items
  }, [])

  // Gentle floating animation + smooth real-time Male <-> Female morphing
  useFrame(({ clock }, delta) => {
    const targetF = sex === 'female' ? 1 : 0
    const speed = Math.min(delta * 5.2, 1)
    femaleBlendRef.current = THREE.MathUtils.lerp(
      femaleBlendRef.current,
      targetF,
      speed
    )
    const f = femaleBlendRef.current

    if (rootRef.current) {
      const floatAmp = freezeFloat ? 0.015 : 0.075
      const targetY = Math.sin(clock.getElapsedTime() * 0.95) * floatAmp + 0.05
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetY,
        Math.min(delta * 4, 1)
      )
    }

    // Skeleton morphs
    if (skelJawRef.current) {
      skelJawRef.current.scale.set(1 - f * 0.14, 1 - f * 0.05, 1 - f * 0.06)
    }
    if (skelBrowRef.current) {
      skelBrowRef.current.scale.set(1 - f * 0.12, 1 - f * 0.55, 1 - f * 0.65)
    }
    if (skelHeadRef.current) {
      skelHeadRef.current.scale.setScalar(1 - f * 0.03)
    }
    if (skelSpineRef.current) {
      skelSpineRef.current.position.z = -0.01 + f * 0.018
    }
    if (skelSacrumRef.current) {
      skelSacrumRef.current.scale.set(1 + f * 0.24, 1 - f * 0.09, 1)
      skelSacrumRef.current.rotation.x = -0.18 - f * 0.14
    }
    if (skelThoraxRef.current) {
      skelThoraxRef.current.scale.set(1 - f * 0.1, 1 - f * 0.03, 1 - f * 0.07)
    }
    if (skelPelvisRef.current) {
      skelPelvisRef.current.scale.set(1 + f * 0.24, 1 - f * 0.07, 1 + f * 0.08)
    }
    if (skelPubicArchLRef.current && skelPubicArchRRef.current) {
      skelPubicArchLRef.current.rotation.z = -0.52 - f * 0.24
      skelPubicArchRRef.current.rotation.z = 0.52 + f * 0.24
    }
    const shoulderX = 0.57 - f * 0.085
    if (skelClavicleLRef.current && skelClavicleRRef.current) {
      skelClavicleLRef.current.scale.x = 1 - f * 0.13
      skelClavicleRRef.current.scale.x = 1 - f * 0.13
    }
    if (skelArmLRef.current && skelArmRRef.current) {
      skelArmLRef.current.position.x = shoulderX
      skelArmRRef.current.position.x = -shoulderX
      skelArmLRef.current.rotation.z = 0.08 + f * 0.03
      skelArmRRef.current.rotation.z = -0.08 - f * 0.03
    }
    if (skelForearmLRef.current && skelForearmRRef.current) {
      // Slightly wider physiological carrying angle in females
      skelForearmLRef.current.rotation.z = 0.08 + f * 0.09
      skelForearmRRef.current.rotation.z = -0.08 - f * 0.09
    }
    const hipX = 0.23 + f * 0.075
    const femurTilt = 0.055 + f * 0.06
    if (skelThighLRef.current && skelThighRRef.current) {
      skelThighLRef.current.position.x = hipX
      skelThighRRef.current.position.x = -hipX
      skelThighLRef.current.rotation.z = -femurTilt
      skelThighRRef.current.rotation.z = femurTilt
    }
    if (skelLegLRef.current && skelLegRRef.current) {
      skelLegLRef.current.rotation.z = femurTilt * 0.88
      skelLegRRef.current.rotation.z = -femurTilt * 0.88
    }

    // Body Form morphs
    if (bodyHeadRef.current) {
      bodyHeadRef.current.scale.set(1 - f * 0.05, 1 - f * 0.02, 1 - f * 0.04)
    }
    if (bodyNeckAdamRef.current) {
      bodyNeckAdamRef.current.scale.setScalar(1 - f * 0.82)
    }
    if (bodyThoraxRef.current) {
      bodyThoraxRef.current.scale.set(1 - f * 0.13, 1 - f * 0.02, 1 - f * 0.07)
    }
    if (bodyBreastLRef.current && bodyBreastRRef.current) {
      const bScale = 0.01 + f * 0.99
      bodyBreastLRef.current.scale.set(0.145 * bScale, 0.14 * bScale, 0.13 * bScale)
      bodyBreastRRef.current.scale.set(0.145 * bScale, 0.14 * bScale, 0.13 * bScale)
      bodyBreastLRef.current.visible = f > 0.05
      bodyBreastRRef.current.visible = f > 0.05
    }
    if (bodyPecLRef.current && bodyPecRRef.current) {
      const pOpacity = Math.max(0.01, 1 - f * 0.85)
      bodyPecLRef.current.scale.set(0.19 * pOpacity, 0.14 * pOpacity, 0.07 * pOpacity)
      bodyPecRRef.current.scale.set(0.19 * pOpacity, 0.14 * pOpacity, 0.07 * pOpacity)
      bodyPecLRef.current.visible = f < 0.92
      bodyPecRRef.current.visible = f < 0.92
    }
    if (bodyAbdomenRef.current) {
      bodyAbdomenRef.current.scale.set(1 - f * 0.14, 1, 1 - f * 0.06)
    }
    if (bodyPelvisRef.current) {
      bodyPelvisRef.current.scale.set(1 + f * 0.2, 1 - f * 0.03, 1 + f * 0.09)
    }
    const bodyShoulderX = 0.54 - f * 0.09
    if (bodyArmLRef.current && bodyArmRRef.current) {
      bodyArmLRef.current.position.x = bodyShoulderX
      bodyArmRRef.current.position.x = -bodyShoulderX
      bodyArmLRef.current.rotation.z = 0.09 + f * 0.025
      bodyArmRRef.current.rotation.z = -0.09 - f * 0.025
      bodyArmLRef.current.scale.set(1 - f * 0.12, 1, 1 - f * 0.12)
      bodyArmRRef.current.scale.set(1 - f * 0.12, 1, 1 - f * 0.12)
    }
    if (bodyForearmLRef.current && bodyForearmRRef.current) {
      bodyForearmLRef.current.rotation.z = 0.07 + f * 0.08
      bodyForearmRRef.current.rotation.z = -0.07 - f * 0.08
    }
    const bodyHipX = 0.235 + f * 0.065
    const bodyThighTilt = 0.05 + f * 0.065
    if (bodyThighLRef.current && bodyThighRRef.current) {
      bodyThighLRef.current.position.x = bodyHipX
      bodyThighRRef.current.position.x = -bodyHipX
      bodyThighLRef.current.rotation.z = -bodyThighTilt
      bodyThighRRef.current.rotation.z = bodyThighTilt
      bodyThighLRef.current.scale.set(1 + f * 0.07, 1, 1 + f * 0.05)
      bodyThighRRef.current.scale.set(1 + f * 0.07, 1, 1 + f * 0.05)
    }
    if (bodyLegLRef.current && bodyLegRRef.current) {
      bodyLegLRef.current.rotation.z = bodyThighTilt * 0.9
      bodyLegRRef.current.rotation.z = -bodyThighTilt * 0.9
    }
  })

  const stateFor = (id) => {
    const isSel = selectedPart?.id === id
    const isHov = hoveredId === id
    const dimmed = Boolean(selectedPart) && !isSel
    return getVisualState(isSel, isHov, dimmed)
  }

  const headPart = partMap.head
  const spinePart = partMap.spine
  const thoraxPart = partMap.thorax
  const abdomenPart = partMap.abdomen
  const armPart = partMap.upper_limb
  const forearmPart = partMap.forearm_hand
  const pelvisPart = partMap.pelvis
  const thighPart = partMap.thigh_knee
  const legPart = partMap.leg_foot

  const mat = (id, baseColor, roughness = 0.56, metalness = 0.03) => {
    const s = stateFor(id)
    return (
      <meshStandardMaterial
        color={baseColor}
        roughness={roughness}
        metalness={metalness}
        transparent={s.opacity < 0.99}
        opacity={s.opacity}
        emissive={s.emissive}
        emissiveIntensity={s.emissiveIntensity}
      />
    )
  }

  return (
    <group ref={rootRef}>
      {showSkeleton ? (
        /* ==================== FLOATING ARTICULATED SKELETON ==================== */
        <group>
          {/* SKULL & CRANIUM */}
          <group
            ref={skelHeadRef}
            position={[0, 1.98, 0]}
            {...usePartHandlers(headPart, onSelect, setHoveredId)}
          >
            {/* Cranial Vault */}
            <mesh position={[0, 0.07, -0.02]} scale={[0.215, 0.25, 0.245]} castShadow>
              <sphereGeometry args={[1, 28, 24]} />
              {mat('head', BONE_BASE)}
            </mesh>
            {/* Brow Ridge (dimorphic) */}
            <mesh ref={skelBrowRef} position={[0, 0.09, 0.195]} castShadow>
              <boxGeometry args={[0.24, 0.045, 0.04]} />
              {mat('head', '#e6dfd1')}
            </mesh>
            {/* Maxilla & Cheekbones */}
            <mesh position={[0, -0.08, 0.13]} scale={[0.16, 0.10, 0.11]} castShadow>
              <boxGeometry args={[1.6, 1.0, 1.0]} />
              {mat('head', BONE_BASE)}
            </mesh>
            {/* Dark Orbital Cavities */}
            <mesh position={[-0.082, 0.02, 0.185]} scale={[0.056, 0.048, 0.04]}>
              <sphereGeometry args={[1, 14, 12]} />
              <meshStandardMaterial color="#3c3a36" roughness={0.95} />
            </mesh>
            <mesh position={[0.082, 0.02, 0.185]} scale={[0.056, 0.048, 0.04]}>
              <sphereGeometry args={[1, 14, 12]} />
              <meshStandardMaterial color="#3c3a36" roughness={0.95} />
            </mesh>
            {/* Nasal Aperture */}
            <mesh position={[0, -0.04, 0.21]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.03, 0.07, 3]} />
              <meshStandardMaterial color="#3c3a36" roughness={0.95} />
            </mesh>
            {/* Articulated Mandible (dimorphic width) */}
            <group ref={skelJawRef} position={[0, -0.175, 0.11]}>
              <mesh castShadow>
                <boxGeometry args={[0.23, 0.09, 0.14]} />
                {mat('head', '#e6dfd1')}
              </mesh>
              <mesh position={[0, 0.045, 0.068]}>
                <boxGeometry args={[0.16, 0.035, 0.02]} />
                <meshStandardMaterial color="#f5f2eb" roughness={0.35} />
              </mesh>
            </group>
            {/* Invisible Comfortable Tap Hitbox */}
            <mesh visible={false}>
              <sphereGeometry args={[0.36, 10, 10]} />
              <meshBasicMaterial />
            </mesh>
          </group>

          {/* VERTEBRAL COLUMN & SACRUM */}
          <group
            ref={skelSpineRef}
            {...usePartHandlers(spinePart, onSelect, setHoveredId)}
          >
            {vertebrae.map((v) => (
              <group key={v.id} position={[0, v.y, v.z]}>
                <mesh castShadow>
                  <cylinderGeometry args={[v.r, v.r * 1.03, v.h, 14]} />
                  {mat('spine', '#e7e0d3')}
                </mesh>
                {/* Spinous Process */}
                <mesh position={[0, -0.01, -v.r - 0.025]} rotation={[0.25, 0, 0]}>
                  <boxGeometry args={[0.026, v.h * 0.72, v.spinous]} />
                  {mat('spine', '#ded6c7')}
                </mesh>
                {/* Transverse Processes */}
                <mesh position={[0, 0, -v.r * 0.45]}>
                  <boxGeometry args={[v.r * 2.8, v.h * 0.42, 0.028]} />
                  {mat('spine', '#ded6c7')}
                </mesh>
              </group>
            ))}

            {/* Sacrum & Coccyx (dimorphic width & curve) */}
            <group ref={skelSacrumRef} position={[0, -0.18, -0.10]}>
              <mesh rotation={[Math.PI, 0, 0]} scale={[1.3, 1.0, 0.45]} castShadow>
                <coneGeometry args={[0.15, 0.34, 6]} />
                {mat('spine', '#dfd7c8')}
              </mesh>
              <mesh position={[0, -0.20, 0.02]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.035, 0.09, 6]} />
                {mat('spine', '#dad1c0')}
              </mesh>
            </group>

            <mesh position={[0, 0.72, -0.12]} visible={false}>
              <boxGeometry args={[0.32, 1.85, 0.28]} />
              <meshBasicMaterial />
            </mesh>
          </group>

          {/* THORACIC CAGE & STERNUM */}
          <group
            ref={skelThoraxRef}
            {...usePartHandlers(thoraxPart, onSelect, setHoveredId)}
          >
            {/* Sternum: Manubrium, Body, Xiphoid */}
            <mesh position={[0, 1.25, 0.23]} castShadow>
              <boxGeometry args={[0.16, 0.14, 0.036]} />
              {mat('thorax', '#e8e2d6')}
            </mesh>
            <mesh position={[0, 0.96, 0.28]} castShadow>
              <boxGeometry args={[0.10, 0.43, 0.03]} />
              {mat('thorax', '#ece6da')}
            </mesh>
            <mesh position={[0, 0.69, 0.26]} rotation={[Math.PI, 0, 0]} castShadow>
              <coneGeometry args={[0.034, 0.12, 4]} />
              {mat('thorax', '#dcd4c5')}
            </mesh>

            {/* Bilateral Curved Ribs */}
            {ribGeometries.map(({ key, geometry }) => (
              <mesh key={key} geometry={geometry} castShadow>
                {mat('thorax', BONE_BASE)}
              </mesh>
            ))}

            {/* Tap Hitbox */}
            <mesh position={[0, 0.88, 0.06]} visible={false}>
              <cylinderGeometry args={[0.52, 0.46, 0.92, 12]} />
              <meshBasicMaterial />
            </mesh>
          </group>

          {/* SHOULDER GIRDLE & UPPER ARMS */}
          <group {...usePartHandlers(armPart, onSelect, setHoveredId)}>
            {/* Clavicles */}
            {clavicleGeometries.map(({ side, geometry }) => (
              <mesh
                key={`clav-${side}`}
                ref={side === 1 ? skelClavicleLRef : skelClavicleRRef}
                geometry={geometry}
                castShadow
              >
                {mat('upper_limb', '#efe9dd')}
              </mesh>
            ))}

            {/* Left & Right Arm Assemblies */}
            {[1, -1].map((side) => (
              <group
                key={`skel-arm-${side}`}
                ref={side === 1 ? skelArmLRef : skelArmRRef}
                position={[side * 0.57, 1.24, 0]}
              >
                {/* Scapula Blade (posterior) */}
                <mesh
                  position={[-side * 0.14, -0.14, -0.20]}
                  rotation={[0.08, side * -0.18, side * 0.15]}
                  scale={[1.0, 1.4, 0.18]}
                  castShadow
                >
                  <coneGeometry args={[0.17, 0.26, 3]} />
                  {mat('upper_limb', '#e0d9cb')}
                </mesh>
                {/* Humeral Head */}
                <mesh castShadow>
                  <sphereGeometry args={[0.075, 16, 14]} />
                  {mat('upper_limb', BONE_BASE)}
                </mesh>
                {/* Humeral Shaft */}
                <mesh position={[0.02 * side, -0.41, 0]} castShadow>
                  <cylinderGeometry args={[0.042, 0.036, 0.78, 12]} />
                  {mat('upper_limb', BONE_BASE)}
                </mesh>
                {/* Distal Condyle Flare */}
                <mesh position={[0.04 * side, -0.80, 0]} castShadow>
                  <boxGeometry args={[0.125, 0.06, 0.065]} />
                  {mat('upper_limb', '#e6dfd1')}
                </mesh>
                {/* Generous Mobile Hitbox */}
                <mesh position={[0.02 * side, -0.40, 0]} visible={false}>
                  <cylinderGeometry args={[0.13, 0.12, 0.92, 8]} />
                  <meshBasicMaterial />
                </mesh>
              </group>
            ))}
          </group>

          {/* FOREARM & HAND */}
          <group {...usePartHandlers(forearmPart, onSelect, setHoveredId)}>
            {[1, -1].map((side) => (
              <group
                key={`skel-forearm-${side}`}
                ref={side === 1 ? skelForearmLRef : skelForearmRRef}
                position={[side * 0.635, 0.42, 0]}
              >
                {/* Radius (lateral) */}
                <mesh position={[side * 0.035, -0.32, 0.01]} castShadow>
                  <cylinderGeometry args={[0.024, 0.03, 0.62, 10]} />
                  {mat('forearm_hand', BONE_BASE)}
                </mesh>
                {/* Ulna (medial) */}
                <mesh position={[-side * 0.026, -0.32, -0.01]} castShadow>
                  <cylinderGeometry args={[0.03, 0.021, 0.62, 10]} />
                  {mat('forearm_hand', '#e5ded0')}
                </mesh>
                {/* Wrist Carpals */}
                <mesh position={[0, -0.66, 0]} scale={[1.2, 0.7, 0.6]} castShadow>
                  <sphereGeometry args={[0.06, 12, 10]} />
                  {mat('forearm_hand', '#e2dacb')}
                </mesh>
                {/* Metacarpals & Digits */}
                {[-0.044, -0.02, 0.004, 0.028, 0.05].map((dx, i) => {
                  const len = i === 0 ? 0.16 : i === 2 ? 0.28 : i === 4 ? 0.22 : 0.25
                  const angle = i === 0 ? side * -0.45 : side * ((i - 2) * 0.06)
                  return (
                    <mesh
                      key={i}
                      position={[side * dx, -0.68 - len * 0.5, 0.015]}
                      rotation={[0.08, 0, angle]}
                      castShadow
                    >
                      <cylinderGeometry args={[0.011, 0.008, len, 6]} />
                      {mat('forearm_hand', BONE_BASE)}
                    </mesh>
                  )
                })}
                {/* Generous Mobile Hitbox */}
                <mesh position={[0, -0.48, 0]} visible={false}>
                  <cylinderGeometry args={[0.13, 0.12, 0.98, 8]} />
                  <meshBasicMaterial />
                </mesh>
              </group>
            ))}
          </group>

          {/* PELVIC GIRDLE & HIP (dimorphic android vs. gynecoid) */}
          <group
            ref={skelPelvisRef}
            {...usePartHandlers(pelvisPart, onSelect, setHoveredId)}
          >
            {/* Iliac Crests */}
            {iliacCrestGeometries.map(({ side, geometry }) => (
              <mesh key={`crest-${side}`} geometry={geometry} castShadow>
                {mat('pelvis', '#f0eadd')}
              </mesh>
            ))}

            {/* Iliac Wings */}
            {[1, -1].map((side) => (
              <group key={`wing-${side}`}>
                <mesh
                  position={[side * 0.24, -0.15, -0.02]}
                  rotation={[0.12, side * 0.24, side * -0.24]}
                  scale={[0.20, 0.22, 0.07]}
                  castShadow
                >
                  <sphereGeometry args={[1, 18, 14]} />
                  {mat('pelvis', BONE_BASE)}
                </mesh>
                {/* Acetabular Rim / Socket */}
                <mesh position={[side * 0.23, -0.32, 0.02]} rotation={[0, side * 0.65, 0]} castShadow>
                  <torusGeometry args={[0.075, 0.022, 10, 20]} />
                  {mat('pelvis', '#e0d8c8')}
                </mesh>
                {/* Ischial Loop */}
                <mesh position={[side * 0.18, -0.43, -0.04]} castShadow>
                  <boxGeometry args={[0.08, 0.10, 0.08]} />
                  {mat('pelvis', '#dfd7c8')}
                </mesh>
              </group>
            ))}

            {/* Pubic Symphysis & Inferior Pubic Rami (dimorphic subpubic angle!) */}
            <mesh position={[0, -0.39, 0.14]} castShadow>
              <boxGeometry args={[0.065, 0.07, 0.065]} />
              {mat('pelvis', '#dcd3c3')}
            </mesh>
            <mesh
              ref={skelPubicArchLRef}
              position={[0.105, -0.415, 0.07]}
              rotation={[0.15, 0.2, -0.52]}
              castShadow
            >
              <boxGeometry args={[0.18, 0.036, 0.04]} />
              {mat('pelvis', '#e5ddd0')}
            </mesh>
            <mesh
              ref={skelPubicArchRRef}
              position={[-0.105, -0.415, 0.07]}
              rotation={[0.15, -0.2, 0.52]}
              castShadow
            >
              <boxGeometry args={[0.18, 0.036, 0.04]} />
              {mat('pelvis', '#e5ddd0')}
            </mesh>

            <mesh position={[0, -0.25, 0]} visible={false}>
              <boxGeometry args={[0.78, 0.52, 0.42]} />
              <meshBasicMaterial />
            </mesh>
          </group>

          {/* FEMUR & KNEE (Q-angle morphs dynamically with pelvis width!) */}
          <group {...usePartHandlers(thighPart, onSelect, setHoveredId)}>
            {[1, -1].map((side) => (
              <group
                key={`skel-thigh-${side}`}
                ref={side === 1 ? skelThighLRef : skelThighRRef}
                position={[side * 0.23, -0.32, 0.02]}
              >
                {/* Femoral Head */}
                <mesh castShadow>
                  <sphereGeometry args={[0.068, 16, 14]} />
                  {mat('thigh_knee', BONE_BASE)}
                </mesh>
                {/* Femoral Neck */}
                <mesh position={[side * 0.06, -0.04, 0]} rotation={[0, 0, side * 0.85]} castShadow>
                  <cylinderGeometry args={[0.032, 0.036, 0.14, 10]} />
                  {mat('thigh_knee', '#e6dfd1')}
                </mesh>
                {/* Greater Trochanter */}
                <mesh position={[side * 0.105, -0.08, -0.01]} castShadow>
                  <sphereGeometry args={[0.052, 12, 10]} />
                  {mat('thigh_knee', '#e2dacc')}
                </mesh>
                {/* Femoral Shaft */}
                <mesh position={[side * 0.06, -0.50, 0]} rotation={[0, 0, side * -0.04]} castShadow>
                  <cylinderGeometry args={[0.048, 0.042, 0.86, 14]} />
                  {mat('thigh_knee', BONE_BASE)}
                </mesh>
                {/* Distal Condyles */}
                <mesh position={[side * 0.04, -0.92, 0]} castShadow>
                  <boxGeometry args={[0.15, 0.09, 0.12]} />
                  {mat('thigh_knee', '#e6dfd1')}
                </mesh>
                {/* Patella */}
                <mesh position={[side * 0.04, -0.90, 0.095]} scale={[0.052, 0.056, 0.032]} castShadow>
                  <sphereGeometry args={[1, 14, 12]} />
                  {mat('thigh_knee', '#f1ece2')}
                </mesh>
                <mesh position={[side * 0.05, -0.48, 0]} visible={false}>
                  <cylinderGeometry args={[0.14, 0.13, 1.0, 8]} />
                  <meshBasicMaterial />
                </mesh>
              </group>
            ))}
          </group>

          {/* TIBIA, FIBULA & FOOT */}
          <group {...usePartHandlers(legPart, onSelect, setHoveredId)}>
            {[1, -1].map((side) => (
              <group
                key={`skel-leg-${side}`}
                ref={side === 1 ? skelLegLRef : skelLegRRef}
                position={[side * 0.21, -1.30, 0.02]}
              >
                {/* Tibial Plateau */}
                <mesh position={[0, -0.01, 0]} castShadow>
                  <boxGeometry args={[0.145, 0.055, 0.11]} />
                  {mat('leg_foot', '#e6dfd1')}
                </mesh>
                {/* Tibia (medial weight-bearing) */}
                <mesh position={[-side * 0.018, -0.42, 0]} castShadow>
                  <cylinderGeometry args={[0.042, 0.034, 0.80, 12]} />
                  {mat('leg_foot', BONE_BASE)}
                </mesh>
                {/* Fibula (lateral slender) */}
                <mesh position={[side * 0.054, -0.43, -0.01]} castShadow>
                  <cylinderGeometry args={[0.017, 0.015, 0.78, 8]} />
                  {mat('leg_foot', '#e2dacb')}
                </mesh>
                {/* Ankle Malleoli */}
                <mesh position={[0, -0.82, 0]} castShadow>
                  <boxGeometry args={[0.11, 0.055, 0.085]} />
                  {mat('leg_foot', '#e3dbcc')}
                </mesh>
                {/* Calcaneus & Tarsal Heel Block */}
                <mesh position={[0, -0.89, -0.02]} castShadow>
                  <boxGeometry args={[0.10, 0.09, 0.18]} />
                  {mat('leg_foot', BONE_BASE)}
                </mesh>
                {/* Forefoot Metatarsal Fan */}
                {[-0.04, -0.018, 0.004, 0.026, 0.046].map((dx, i) => (
                  <mesh
                    key={i}
                    position={[side * dx, -0.92, 0.15 + (i === 0 ? 0.02 : 0)]}
                    rotation={[Math.PI / 2, 0, side * i * 0.03]}
                    castShadow
                  >
                    <cylinderGeometry args={[0.012, 0.01, 0.22 - i * 0.015, 6]} />
                    {mat('leg_foot', BONE_BASE)}
                  </mesh>
                ))}
                <mesh position={[0, -0.48, 0.05]} visible={false}>
                  <cylinderGeometry args={[0.14, 0.14, 0.98, 8]} />
                  <meshBasicMaterial />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      ) : (
        /* ==================== SCULPTED MALE / FEMALE BODY FORM ==================== */
        <group>
          {/* HEAD & NECK */}
          <group
            ref={bodyHeadRef}
            position={[0, 1.97, 0]}
            {...usePartHandlers(headPart, onSelect, setHoveredId)}
          >
            <mesh position={[0, 0.02, 0]} scale={[0.21, 0.27, 0.23]} castShadow>
              <sphereGeometry args={[1, 32, 26]} />
              {mat('head', BODY_BASE, 0.6)}
            </mesh>
            {/* Sculpted Neck */}
            <mesh position={[0, -0.32, -0.02]} castShadow>
              <cylinderGeometry args={[0.092, 0.118, 0.30, 20]} />
              {mat('head', BODY_BASE, 0.6)}
            </mesh>
            {/* Subtle Male Laryngeal Prominence */}
            <mesh ref={bodyNeckAdamRef} position={[0, -0.29, 0.088]}>
              <sphereGeometry args={[0.026, 12, 10]} />
              {mat('head', '#dfd7c9', 0.6)}
            </mesh>
          </group>

          {/* BACK & SPINE (posterior surface trigger) */}
          <group {...usePartHandlers(spinePart, onSelect, setHoveredId)}>
            <mesh position={[0, 0.62, -0.175]} scale={[0.22, 0.72, 0.07]} castShadow>
              <cylinderGeometry args={[0.85, 0.7, 1.85, 20]} />
              {mat('spine', '#dfd8cb', 0.64)}
            </mesh>
          </group>

          {/* THORAX & BREAST / CHEST */}
          <group
            ref={bodyThoraxRef}
            position={[0, 0.94, 0]}
            {...usePartHandlers(thoraxPart, onSelect, setHoveredId)}
          >
            <mesh scale={[1.05, 1.0, 0.66]} castShadow>
              <cylinderGeometry args={[0.42, 0.34, 0.74, 28]} />
              {mat('thorax', BODY_BASE, 0.6)}
            </mesh>
            {/* Rounded Upper Shoulder Trapezius Cap */}
            <mesh position={[0, 0.35, -0.01]} scale={[1.02, 0.28, 0.62]} castShadow>
              <sphereGeometry args={[0.44, 24, 16]} />
              {mat('thorax', BODY_BASE, 0.6)}
            </mesh>
            {/* Female Anatomical Mammary Contours (strictly classical alabaster) */}
            <mesh ref={bodyBreastLRef} position={[0.16, 0.05, 0.24]} castShadow>
              <sphereGeometry args={[1, 22, 18]} />
              {mat('thorax', BODY_BASE, 0.58)}
            </mesh>
            <mesh ref={bodyBreastRRef} position={[-0.16, 0.05, 0.24]} castShadow>
              <sphereGeometry args={[1, 22, 18]} />
              {mat('thorax', BODY_BASE, 0.58)}
            </mesh>
            {/* Male Pectoral Planes */}
            <mesh ref={bodyPecLRef} position={[0.17, 0.12, 0.23]} castShadow>
              <boxGeometry args={[1.65, 1.4, 0.8]} />
              {mat('thorax', BODY_BASE, 0.58)}
            </mesh>
            <mesh ref={bodyPecRRef} position={[-0.17, 0.12, 0.23]} castShadow>
              <boxGeometry args={[1.65, 1.4, 0.8]} />
              {mat('thorax', BODY_BASE, 0.58)}
            </mesh>
          </group>

          {/* ABDOMEN */}
          <group
            ref={bodyAbdomenRef}
            position={[0, 0.31, 0]}
            {...usePartHandlers(abdomenPart, onSelect, setHoveredId)}
          >
            <mesh scale={[1.0, 1.0, 0.64]} castShadow>
              <cylinderGeometry args={[0.35, 0.36, 0.58, 28]} />
              {mat('abdomen', BODY_BASE, 0.62)}
            </mesh>
          </group>

          {/* PELVIS & REPRODUCTIVE REGION */}
          <group
            ref={bodyPelvisRef}
            position={[0, -0.20, 0]}
            {...usePartHandlers(pelvisPart, onSelect, setHoveredId)}
          >
            <mesh scale={[1.04, 1.0, 0.67]} castShadow>
              <cylinderGeometry args={[0.35, 0.40, 0.46, 28]} />
              {mat('pelvis', BODY_BASE, 0.62)}
            </mesh>
            <mesh position={[0, -0.20, 0]} scale={[1.0, 0.52, 0.65]} castShadow>
              <sphereGeometry args={[0.39, 24, 16]} />
              {mat('pelvis', BODY_BASE, 0.62)}
            </mesh>
          </group>

          {/* SHOULDERS & UPPER ARMS */}
          <group {...usePartHandlers(armPart, onSelect, setHoveredId)}>
            {[1, -1].map((side) => (
              <group
                key={`body-arm-${side}`}
                ref={side === 1 ? bodyArmLRef : bodyArmRRef}
                position={[side * 0.54, 1.24, 0]}
              >
                <mesh castShadow>
                  <sphereGeometry args={[0.135, 20, 16]} />
                  {mat('upper_limb', BODY_BASE, 0.6)}
                </mesh>
                <mesh position={[side * 0.03, -0.40, 0]} castShadow>
                  <cylinderGeometry args={[0.118, 0.092, 0.80, 20]} />
                  {mat('upper_limb', BODY_BASE, 0.6)}
                </mesh>
              </group>
            ))}
          </group>

          {/* FOREARMS & HANDS */}
          <group {...usePartHandlers(forearmPart, onSelect, setHoveredId)}>
            {[1, -1].map((side) => (
              <group
                key={`body-forearm-${side}`}
                ref={side === 1 ? bodyForearmLRef : bodyForearmRRef}
                position={[side * 0.64, 0.42, 0]}
              >
                <mesh position={[0, -0.32, 0]} castShadow>
                  <cylinderGeometry args={[0.088, 0.058, 0.64, 18]} />
                  {mat('forearm_hand', BODY_BASE, 0.6)}
                </mesh>
                <mesh position={[0, -0.74, 0.01]} scale={[0.075, 0.14, 0.038]} castShadow>
                  <sphereGeometry args={[1, 16, 14]} />
                  {mat('forearm_hand', BODY_BASE, 0.6)}
                </mesh>
              </group>
            ))}
          </group>

          {/* THIGHS & KNEES */}
          <group {...usePartHandlers(thighPart, onSelect, setHoveredId)}>
            {[1, -1].map((side) => (
              <group
                key={`body-thigh-${side}`}
                ref={side === 1 ? bodyThighLRef : bodyThighRRef}
                position={[side * 0.235, -0.36, 0]}
              >
                <mesh position={[side * 0.03, -0.46, 0]} castShadow>
                  <cylinderGeometry args={[0.175, 0.118, 0.90, 22]} />
                  {mat('thigh_knee', BODY_BASE, 0.6)}
                </mesh>
                <mesh position={[side * 0.04, -0.90, 0.01]} castShadow>
                  <sphereGeometry args={[0.11, 18, 14]} />
                  {mat('thigh_knee', BODY_BASE, 0.6)}
                </mesh>
              </group>
            ))}
          </group>

          {/* LOWER LEGS & FEET */}
          <group {...usePartHandlers(legPart, onSelect, setHoveredId)}>
            {[1, -1].map((side) => (
              <group
                key={`body-leg-${side}`}
                ref={side === 1 ? bodyLegLRef : bodyLegRRef}
                position={[side * 0.205, -1.28, 0]}
              >
                <mesh position={[0, -0.42, 0]} castShadow>
                  <cylinderGeometry args={[0.106, 0.068, 0.84, 20]} />
                  {mat('leg_foot', BODY_BASE, 0.6)}
                </mesh>
                <mesh position={[0, -0.89, 0.09]} scale={[0.088, 0.075, 0.22]} castShadow>
                  <sphereGeometry args={[1, 18, 14]} />
                  {mat('leg_foot', BODY_BASE, 0.6)}
                </mesh>
              </group>
            ))}
          </group>
        </group>
      )}
    </group>
  )
}