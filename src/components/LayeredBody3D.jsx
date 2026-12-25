import React, { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function makeCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  drawFn(ctx, width, height)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

function smoothStep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function computeLayerOpacities(peel) {
  const skin = 1 - smoothStep(0.06, 0.17, peel)
  const fascia =
    smoothStep(0.03, 0.12, peel) * (1 - smoothStep(0.24, 0.34, peel))
  const muscle = 1 - smoothStep(0.41, 0.52, peel)
  const vessels =
    peel < 0.62
      ? 1
      : peel < 0.72
        ? 1 - 0.72 * smoothStep(0.62, 0.72, peel)
        : peel < 0.87
          ? 0.28
          : 0.28 * (1 - smoothStep(0.87, 0.93, peel))
  const nerves =
    peel < 0.76
      ? 1
      : peel < 0.85
        ? 1 - 0.74 * smoothStep(0.76, 0.85, peel)
        : peel < 0.89
          ? 0.26
          : 0.26 * (1 - smoothStep(0.89, 0.93, peel))
  const organs = 1 - smoothStep(0.88, 0.94, peel)
  // Soften front ribcage slightly during Organs view so heart & lungs shine clearly
  const ribFront =
    peel > 0.75 && peel < 0.9
      ? 0.2
      : peel <= 0.75
        ? 0.92
        : 0.2 + 0.8 * smoothStep(0.9, 0.95, peel)

  return { skin, fascia, muscle, vessels, nerves, organs, ribFront }
}

function useAnatomyTextures() {
  const textures = useMemo(() => {
    const skinMale = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d39f7f'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 4000; i++) {
        const x = (i * 73) % w
        const y = (i * 137) % h
        ctx.fillStyle = i % 2 === 0 ? 'rgba(175,112,82,0.14)' : 'rgba(246,214,190,0.12)'
        ctx.fillRect(x, y, 2, 2)
      }
    }, 2, 2)

    const skinFemale = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#dfb296'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 3600; i++) {
        const x = (i * 89) % w
        const y = (i * 149) % h
        ctx.fillStyle = i % 2 === 0 ? 'rgba(196,136,108,0.12)' : 'rgba(255,232,216,0.14)'
        ctx.fillRect(x, y, 2, 2)
      }
    }, 2, 2)

    const muscle = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#8e2826'
      ctx.fillRect(0, 0, w, h)
      for (let x = 0; x < w; x += 3) {
        ctx.fillStyle = x % 6 === 0 ? 'rgba(168,54,48,0.45)' : 'rgba(72,14,14,0.42)'
        ctx.fillRect(x, 0, 1.8, h)
      }
      ctx.fillStyle = 'rgba(235,205,195,0.16)'
      for (let y = 0; y < h; y += 34) {
        ctx.fillRect(0, y, w, 2)
      }
    }, 2, 3)

    const bone = makeCanvasTexture(256, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, '#eee2c9')
      grad.addColorStop(0.5, '#e2d2b1')
      grad.addColorStop(1, '#cbb690')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 2600; i++) {
        const x = (i * 61) % w
        const y = (i * 97) % h
        ctx.fillStyle = i % 3 === 0 ? 'rgba(140,115,82,0.16)' : 'rgba(255,250,238,0.18)'
        ctx.fillRect(x, y, 2, 2)
      }
    }, 1, 2)

    const fascia = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d7ac63'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 48; i++) {
        const x = ((i * 53) % w)
        const y = ((i * 71) % h)
        ctx.fillStyle = 'rgba(248,224,158,0.55)'
        ctx.beginPath()
        ctx.ellipse(x, y, 16, 11, (i % 6) * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.strokeStyle = 'rgba(255,250,235,0.45)'
      ctx.lineWidth = 1.6
      for (let i = 0; i < 16; i++) {
        ctx.beginPath()
        ctx.moveTo(0, i * 16)
        ctx.lineTo(w, ((i * 16 + 70) % h))
        ctx.stroke()
      }
    }, 2, 2)

    return { skinMale, skinFemale, muscle, bone, fascia }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose())
    }
  }, [textures])

  return textures
}

function makeTubeCurve(points, radius = 0.022, tubularSegments = 22) {
  const vecs = points.map((p) => new THREE.Vector3(...p))
  const curve = new THREE.CatmullRomCurve3(vecs)
  const geometry = new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false)
  return { curve, geometry }
}

function VesselTube({ points, radius, color, opacity, onClick }) {
  const tube = useMemo(() => makeTubeCurve(points, radius), [points, radius])
  useEffect(() => () => tube.geometry.dispose(), [tube])
  return (
    <mesh geometry={tube.geometry} onClick={onClick}>
      <meshStandardMaterial
        color={color}
        roughness={0.34}
        metalness={0.05}
        transparent={opacity < 0.99}
        opacity={opacity}
      />
    </mesh>
  )
}

function AnimatedRBCStream({ paths, opacity }) {
  const groupRef = useRef()
  const curves = useMemo(
    () => paths.map((pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))),
    [paths]
  )
  const rbcGeo = useMemo(() => new THREE.SphereGeometry(0.032, 10, 8), [])

  useEffect(() => () => rbcGeo.dispose(), [rbcGeo])

  useFrame(({ clock }) => {
    const g = groupRef.current
    if (!g) return
    const t = clock.getElapsedTime()
    const temp = new THREE.Vector3()
    let idx = 0
    for (let c = 0; c < curves.length; c++) {
      for (let k = 0; k < 4; k++) {
        const mesh = g.children[idx++]
        if (!mesh) continue
        const u = (t * 0.22 + k * 0.25 + c * 0.13) % 1
        curves[c].getPointAt(u, temp)
        mesh.position.copy(temp)
        mesh.scale.set(1, 0.55, 1)
      }
    }
  })

  if (opacity <= 0.08) return null
  const total = curves.length * 4
  return (
    <group ref={groupRef}>
      {Array.from({ length: total }).map((_, i) => (
        <mesh key={i} geometry={rbcGeo}>
          <meshStandardMaterial
            color="#ff3b3b"
            emissive="#a30c0c"
            emissiveIntensity={0.45}
            roughness={0.35}
            transparent={opacity < 0.99}
            opacity={opacity}
          />
        </mesh>
      ))}
    </group>
  )
}

function SkinBlock3D({ onSelectById, freezeFloat }) {
  const rootRef = useRef()
  const textures = useAnatomyTextures()

  useFrame(({ clock }) => {
    if (rootRef.current && !freezeFloat) {
      rootRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.28 - 0.18
      rootRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.9) * 0.06
    }
  })

  const clickLayer = (id) => (e) => {
    e.stopPropagation()
    onSelectById(id)
  }

  const sweatCurve = useMemo(
    () =>
      makeTubeCurve(
        [
          [0.85, -0.35, 0.55],
          [0.98, -0.25, 0.6],
          [0.8, -0.1, 0.52],
          [0.95, 0.15, 0.45],
          [0.82, 0.55, 0.4],
          [0.9, 0.96, 0.35],
        ],
        0.042,
        32
      ),
    []
  )
  const hairCurve = useMemo(
    () =>
      makeTubeCurve(
        [
          [-0.45, -0.52, 0.22],
          [-0.38, 0.05, 0.2],
          [-0.28, 0.85, 0.16],
          [-0.08, 1.55, 0.05],
          [0.12, 1.98, -0.1],
        ],
        0.055,
        24
      ),
    []
  )
  const nerveCurve = useMemo(
    () =>
      makeTubeCurve(
        [
          [-1.08, -1.22, 0.45],
          [-1.0, -0.4, 0.5],
          [-1.06, 0.3, 0.52],
          [-0.92, 0.72, 0.48],
        ],
        0.032,
        20
      ),
    []
  )

  useEffect(() => {
    return () => {
      sweatCurve.geometry.dispose()
      hairCurve.geometry.dispose()
      nerveCurve.geometry.dispose()
    }
  }, [sweatCurve, hairCurve, nerveCurve])

  const fatCells = useMemo(() => {
    const arr = []
    for (let x = -1.22; x <= 1.24; x += 0.48) {
      for (let z = -0.62; z <= 0.64; z += 0.44) {
        arr.push([x, -0.82 + ((x * 13 + z * 7) % 0.12), z])
      }
    }
    return arr
  }, [])

  return (
    <group ref={rootRef} scale={1.12}>
      {/* Epidermis Top Layer */}
      <mesh position={[0, 0.88, 0]} castShadow receiveShadow onClick={clickLayer('skin')}>
        <boxGeometry args={[3.1, 0.34, 1.78]} />
        <meshStandardMaterial map={textures.skinMale} roughness={0.62} />
      </mesh>
      {/* Basal undulation ridge */}
      <mesh position={[0, 0.68, 0]} onClick={clickLayer('skin')}>
        <boxGeometry args={[3.12, 0.1, 1.8]} />
        <meshStandardMaterial color="#b96d5c" roughness={0.72} />
      </mesh>

      {/* Dermis Connective Layer */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow onClick={clickLayer('skin')}>
        <boxGeometry args={[3.08, 1.12, 1.74]} />
        <meshStandardMaterial color="#d8928e" roughness={0.78} />
      </mesh>

      {/* Hair Follicle & Shaft */}
      <mesh position={[-0.46, -0.45, 0.22]} onClick={clickLayer('skin')}>
        <sphereGeometry args={[0.16, 16, 14]} />
        <meshStandardMaterial color="#f0d9c8" roughness={0.55} />
      </mesh>
      <mesh geometry={hairCurve.geometry} onClick={clickLayer('skin')}>
        <meshStandardMaterial color="#2b211a" roughness={0.55} />
      </mesh>

      {/* Sebaceous Gland */}
      <mesh position={[-0.14, 0.12, 0.22]} onClick={clickLayer('skin')}>
        <sphereGeometry args={[0.16, 14, 12]} />
        <meshStandardMaterial color="#f0cf7b" roughness={0.45} />
      </mesh>

      {/* Sweat Gland Coil & Duct */}
      <mesh geometry={sweatCurve.geometry} onClick={clickLayer('skin')}>
        <meshStandardMaterial color="#67b8b8" roughness={0.42} />
      </mesh>

      {/* Dermal Artery & Vein Capillaries */}
      <VesselTube
        points={[
          [-1.55, -0.62, 0.66],
          [-0.6, -0.45, 0.72],
          [0.05, 0.56, 0.68],
          [0.65, -0.45, 0.72],
          [1.55, -0.62, 0.66],
        ]}
        radius={0.046}
        color="#d62828"
        opacity={1}
        onClick={clickLayer('blood')}
      />
      <VesselTube
        points={[
          [-1.55, -0.72, 0.6],
          [-0.3, -0.52, 0.62],
          [0.2, 0.54, 0.62],
          [0.95, -0.52, 0.62],
          [1.55, -0.72, 0.6],
        ]}
        radius={0.044}
        color="#2563eb"
        opacity={1}
        onClick={clickLayer('blood')}
      />

      {/* Tactile Nerve Fiber */}
      <mesh geometry={nerveCurve.geometry} onClick={clickLayer('nerves')}>
        <meshStandardMaterial color="#facc15" emissive="#854d0e" emissiveIntensity={0.25} roughness={0.4} />
      </mesh>

      {/* Hypodermis Adipose Layer */}
      <mesh position={[0, -0.82, 0]} onClick={clickLayer('fascia')}>
        <boxGeometry args={[3.04, 0.68, 1.72]} />
        <meshStandardMaterial color="#c8933e" transparent opacity={0.34} roughness={0.65} />
      </mesh>
      {fatCells.map((p, idx) => (
        <mesh key={idx} position={p} onClick={clickLayer('fascia')}>
          <sphereGeometry args={[0.24, 12, 10]} />
          <meshStandardMaterial color="#f0c869" roughness={0.38} />
        </mesh>
      ))}

      {/* Deep Fascia Sheet */}
      <mesh position={[0, -1.2, 0]} onClick={clickLayer('fascia')}>
        <boxGeometry args={[3.08, 0.08, 1.76]} />
        <meshStandardMaterial color="#eee5d3" roughness={0.55} />
      </mesh>

      {/* Underlying Muscle Base */}
      <mesh position={[0, -1.44, 0]} castShadow onClick={clickLayer('muscles')}>
        <boxGeometry args={[3.08, 0.42, 1.76]} />
        <meshStandardMaterial map={textures.muscle} roughness={0.68} />
      </mesh>
    </group>
  )
}

function BloodVessel3D({ onSelectById, freezeFloat }) {
  const rootRef = useRef()
  const rbcGroupRef = useRef()
  const wbcGroupRef = useRef()
  const plateletRef = useRef()

  const rbcGeometry = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI
      const r = Math.sin(a) * 0.24
      const thickness = Math.cos(a) * 0.095
      const dimple = Math.exp(-Math.pow(r / 0.11, 2)) * 0.058 * Math.sign(thickness || 1)
      pts.push(new THREE.Vector2(Math.max(r, 0.002), thickness - dimple))
    }
    return new THREE.LatheGeometry(pts, 24)
  }, [])

  useEffect(() => () => rbcGeometry.dispose(), [rbcGeometry])

  const rbcSeeds = useMemo(
    () =>
      Array.from({ length: 30 }).map((_, i) => ({
        offset: (i * 0.19) % 4.6,
        y: Math.sin(i * 2.1) * 0.65,
        z: Math.cos(i * 3.1) * 0.58,
        speed: 0.55 + (i % 5) * 0.08,
        rotX: i * 0.7,
        rotZ: i * 1.1,
      })),
    []
  )

  const wbcSeeds = useMemo(
    () =>
      Array.from({ length: 5 }).map((_, i) => ({
        offset: i * 0.95,
        y: Math.sin(i * 1.7 + 0.5) * 0.48,
        z: Math.cos(i * 2.2) * 0.44,
        speed: 0.22 + (i % 2) * 0.06,
      })),
    []
  )

  const plateletSeeds = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => ({
        offset: i * 0.3,
        y: Math.cos(i * 2.7) * 0.72,
        z: Math.sin(i * 1.9) * 0.6,
        speed: 0.78 + (i % 4) * 0.1,
      })),
    []
  )

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (rootRef.current && !freezeFloat) {
      rootRef.current.rotation.y = Math.sin(t * 0.25) * 0.16 - 0.12
    }
    if (rbcGroupRef.current) {
      rbcGroupRef.current.children.forEach((m, i) => {
        const s = rbcSeeds[i]
        m.position.x = -2.3 + ((s.offset + t * s.speed) % 4.6)
        m.position.y = s.y + Math.sin(t * 1.4 + i) * 0.06
        m.position.z = s.z
        m.rotation.x = s.rotX + t * 0.85
        m.rotation.z = s.rotZ + t * 0.55
      })
    }
    if (wbcGroupRef.current) {
      wbcGroupRef.current.children.forEach((m, i) => {
        const s = wbcSeeds[i]
        m.position.x = -2.3 + ((s.offset + t * s.speed) % 4.6)
        m.position.y = s.y + Math.sin(t * 0.7 + i) * 0.04
        m.position.z = s.z
        m.rotation.y = t * 0.35
      })
    }
    if (plateletRef.current) {
      plateletRef.current.children.forEach((m, i) => {
        const s = plateletSeeds[i]
        m.position.x = -2.3 + ((s.offset + t * s.speed) % 4.6)
        m.position.y = s.y
        m.position.z = s.z
        m.rotation.set(t + i, t * 0.8, i)
      })
    }
  })

  const clickBlood = (e) => {
    e.stopPropagation()
    onSelectById('blood')
  }

  return (
    <group ref={rootRef} scale={1.12} onClick={clickBlood}>
      {/* Cutaway Artery Wall (Open front so you see inside!) */}
      <group rotation={[0, 0, Math.PI / 2]}>
        {/* Tunica Externa */}
        <mesh>
          <cylinderGeometry args={[1.32, 1.32, 4.9, 36, 1, true, Math.PI * 0.25, Math.PI * 1.5]} />
          <meshStandardMaterial color="#d8a2a2" roughness={0.62} side={THREE.DoubleSide} />
        </mesh>
        {/* Tunica Media (Smooth Muscle) */}
        <mesh>
          <cylinderGeometry args={[1.19, 1.19, 4.86, 36, 1, true, Math.PI * 0.25, Math.PI * 1.5]} />
          <meshStandardMaterial color="#8f2529" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        {/* Tunica Intima (Endothelium) */}
        <mesh>
          <cylinderGeometry args={[1.09, 1.09, 4.84, 36, 1, true, Math.PI * 0.25, Math.PI * 1.5]} />
          <meshStandardMaterial color="#c94b50" roughness={0.32} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Red Blood Cells (Biconcave Erythrocytes) */}
      <group ref={rbcGroupRef}>
        {rbcSeeds.map((_, i) => (
          <mesh key={i} geometry={rbcGeometry} castShadow>
            <meshStandardMaterial color="#cc1a22" emissive="#58060a" emissiveIntensity={0.28} roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* White Blood Cells (Leukocytes) */}
      <group ref={wbcGroupRef}>
        {wbcSeeds.map((_, i) => (
          <mesh key={i} castShadow>
            <icosahedronGeometry args={[0.27, 2]} />
            <meshStandardMaterial color="#ebe4f2" emissive="#5a4f78" emissiveIntensity={0.18} roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Platelets (Thrombocytes) */}
      <group ref={plateletRef}>
        {plateletSeeds.map((_, i) => (
          <mesh key={i}>
            <dodecahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#f5cf6e" roughness={0.45} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function LayeredBody3D({
  parts = [],
  sex = 'male',
  peelAmount = 0,
  microView = 'body',
  selectedPart,
  onSelect,
  freezeFloat = false,
}) {
  const floatRef = useRef()
  const heartRef = useRef()
  const lungsRef = useRef()
  const textures = useAnatomyTextures()

  const isFemale = sex === 'female'
  const shoulderW = isFemale ? 0.49 : 0.61
  const waistW = isFemale ? 0.34 : 0.42
  const hipW = isFemale ? 0.47 : 0.38
  const chestW = isFemale ? 0.43 : 0.49
  const skinTex = isFemale ? textures.skinFemale : textures.skinMale

  const op = computeLayerOpacities(peelAmount)

  const selectById = (id) => {
    const found = parts.find((p) => p.id === id)
    if (found && onSelect) onSelect(found)
  }

  const pick = (id) => (e) => {
    e.stopPropagation()
    selectById(id)
  }

  const ribYs = [1.42, 1.28, 1.14, 1.0, 0.86, 0.72, 0.58]

  const arteryPaths = useMemo(
    () => [
      // Aorta -> Carotid -> Head
      [[0.04, 0.96, 0.08], [0.06, 1.38, 0.07], [0.09, 1.72, 0.06], [0.07, 2.08, 0.03]],
      // Aortic arch -> Right subclavian/brachial -> Forearm
      [[0.02, 1.32, 0.06], [-shoulderW * 0.65, 1.44, 0.04], [-shoulderW - 0.14, 0.78, 0.03], [-shoulderW - 0.24, -0.18, 0.05]],
      // Left subclavian/brachial
      [[0.06, 1.32, 0.06], [shoulderW * 0.65, 1.44, 0.04], [shoulderW + 0.14, 0.78, 0.03], [shoulderW + 0.24, -0.18, 0.05]],
      // Abdominal aorta -> Right femoral -> Tibial
      [[0.02, 0.94, 0.02], [0.02, 0.08, 0.0], [-hipW * 0.55, -0.35, 0.05], [-0.25, -1.25, 0.05], [-0.25, -2.18, 0.05]],
      // Abdominal aorta -> Left femoral -> Tibial
      [[0.02, 0.94, 0.02], [0.02, 0.08, 0.0], [hipW * 0.55, -0.35, 0.05], [0.25, -1.25, 0.05], [0.25, -2.18, 0.05]],
    ],
    [shoulderW, hipW]
  )

  const veinPaths = useMemo(
    () => [
      [[-0.07, 2.05, 0.04], [-0.08, 1.66, 0.05], [-0.08, 1.18, 0.08]],
      [[-0.08, 1.24, 0.08], [-shoulderW * 0.72, 1.38, 0.02], [-shoulderW - 0.2, 0.72, 0.04], [-shoulderW - 0.28, -0.22, 0.06]],
      [[-0.08, 1.24, 0.08], [shoulderW * 0.72, 1.38, 0.02], [shoulderW + 0.2, 0.72, 0.04], [shoulderW + 0.28, -0.22, 0.06]],
      [[-0.06, 0.96, 0.0], [-0.06, -0.02, -0.02], [-hipW * 0.62, -0.38, 0.03], [-0.3, -1.28, 0.03], [-0.29, -2.18, 0.03]],
      [[-0.06, 0.96, 0.0], [-0.06, -0.02, -0.02], [hipW * 0.62, -0.38, 0.03], [0.3, -1.28, 0.03], [0.29, -2.18, 0.03]],
    ],
    [shoulderW, hipW]
  )

  const nervePaths = useMemo(
    () => [
      // Brachial plexuses -> arms
      [[0, 1.68, -0.06], [-shoulderW * 0.62, 1.46, -0.02], [-shoulderW - 0.16, 0.68, -0.02], [-shoulderW - 0.25, -0.35, 0.01]],
      [[0, 1.68, -0.06], [shoulderW * 0.62, 1.46, -0.02], [shoulderW + 0.16, 0.68, -0.02], [shoulderW + 0.25, -0.35, 0.01]],
      // Lumbosacral -> sciatic/tibial
      [[0, -0.02, -0.09], [-hipW * 0.52, -0.45, -0.08], [-0.27, -1.32, -0.07], [-0.26, -2.24, -0.04]],
      [[0, -0.02, -0.09], [hipW * 0.52, -0.45, -0.08], [0.27, -1.32, -0.07], [0.26, -2.24, -0.04]],
      // Anterior femoral branches
      [[0, 0.12, -0.04], [-hipW * 0.45, -0.4, 0.1], [-0.22, -1.12, 0.09]],
      [[0, 0.12, -0.04], [hipW * 0.45, -0.4, 0.1], [0.22, -1.12, 0.09]],
    ],
    [shoulderW, hipW]
  )

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (floatRef.current && !freezeFloat) {
      floatRef.current.position.y = Math.sin(t * 1.15) * 0.055
      floatRef.current.rotation.y = Math.sin(t * 0.32) * 0.14
    }
    if (heartRef.current) {
      const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 5.2)), 6) * 0.09
      heartRef.current.scale.setScalar(beat)
    }
    if (lungsRef.current) {
      const breath = 1 + Math.sin(t * 1.65) * 0.032
      lungsRef.current.scale.set(breath, 1 + Math.sin(t * 1.65) * 0.018, breath)
    }
  })

  if (microView === 'skin') {
    return <SkinBlock3D onSelectById={selectById} freezeFloat={freezeFloat} />
  }
  if (microView === 'blood') {
    return <BloodVessel3D onSelectById={selectById} freezeFloat={freezeFloat} />
  }

  const isBoneSelected = (id) => selectedPart?.id === id
  const boneEmissive = (id) => (isBoneSelected(id) ? '#60a5fa' : '#000000')
  const boneEI = (id) => (isBoneSelected(id) ? 0.35 : 0)

  return (
    <group ref={floatRef}>
      {/* ====== LAYER 7: HIGH-CONTRAST IVORY SKELETON (Always deepest anchor) ====== */}
      <group>
        {/* Cranium & Face */}
        <group position={[0, 2.16, 0]} onClick={pick('skull')}>
          <mesh position={[0, 0.1, -0.02]} castShadow>
            <sphereGeometry args={[0.295, 28, 24]} />
            <meshStandardMaterial
              map={textures.bone}
              roughness={0.58}
              emissive={boneEmissive('skull')}
              emissiveIntensity={boneEI('skull')}
            />
          </mesh>
          {/* Cranial sutures accent */}
          <mesh position={[0, 0.25, -0.01]} rotation={[Math.PI * 0.5, 0, 0]}>
            <torusGeometry args={[0.26, 0.008, 6, 28, Math.PI]} />
            <meshStandardMaterial color="#8f7b5b" roughness={0.9} />
          </mesh>
          {/* Face / Maxilla */}
          <mesh position={[0, -0.07, 0.14]} scale={[0.92, 1.0, 0.85]}>
            <boxGeometry args={[0.28, 0.22, 0.22]} />
            <meshStandardMaterial map={textures.bone} roughness={0.62} />
          </mesh>
          {/* Eye orbits */}
          <mesh position={[-0.088, 0.02, 0.25]}>
            <sphereGeometry args={[0.056, 16, 12]} />
            <meshStandardMaterial color="#1f1b16" roughness={0.95} />
          </mesh>
          <mesh position={[0.088, 0.02, 0.25]}>
            <sphereGeometry args={[0.056, 16, 12]} />
            <meshStandardMaterial color="#1f1b16" roughness={0.95} />
          </mesh>
          {/* Nasal aperture */}
          <mesh position={[0, -0.06, 0.258]} scale={[0.7, 1.15, 0.6]}>
            <coneGeometry args={[0.036, 0.08, 3]} />
            <meshStandardMaterial color="#251f18" roughness={0.95} />
          </mesh>
          {/* Mandible */}
          <mesh position={[0, -0.19, 0.13]} scale={[isFemale ? 0.88 : 1.02, 0.82, 0.9]}>
            <torusGeometry args={[0.12, 0.04, 10, 20, Math.PI]} />
            <meshStandardMaterial map={textures.bone} roughness={0.6} />
          </mesh>
        </group>

        {/* Vertebral Column */}
        <group onClick={pick('spine-thorax')}>
          {Array.from({ length: 22 }).map((_, idx) => {
            const y = 1.82 - idx * 0.086
            const zCurve = Math.sin(idx * 0.28) * 0.035 - 0.12
            const rad = 0.052 + idx * 0.0022
            return (
              <group key={idx} position={[0, y, zCurve]}>
                <mesh castShadow>
                  <cylinderGeometry args={[rad, rad * 1.05, 0.062, 14]} />
                  <meshStandardMaterial
                    map={textures.bone}
                    roughness={0.62}
                    emissive={boneEmissive('spine-thorax')}
                    emissiveIntensity={boneEI('spine-thorax')}
                  />
                </mesh>
                <mesh position={[0, -0.038, 0]}>
                  <cylinderGeometry args={[rad * 0.96, rad * 0.96, 0.018, 12]} />
                  <meshStandardMaterial color="#8f9ab0" roughness={0.75} />
                </mesh>
              </group>
            )
          })}

          {/* Clavicles */}
          {[-1, 1].map((side) => (
            <mesh
              key={`clav-${side}`}
              position={[side * (shoulderW * 0.5), 1.54, 0.1]}
              rotation={[0, side * -0.15, side * -0.12]}
            >
              <cylinderGeometry args={[0.028, 0.024, shoulderW * 0.86, 12]} />
              <meshStandardMaterial map={textures.bone} roughness={0.58} />
            </mesh>
          ))}

          {/* Sternum */}
          <mesh position={[0, 1.15, 0.27]}>
            <boxGeometry args={[0.11, 0.62, 0.045]} />
            <meshStandardMaterial
              map={textures.bone}
              roughness={0.55}
              transparent={op.ribFront < 0.99}
              opacity={op.ribFront}
            />
          </mesh>

          {/* Ribcage */}
          {ribYs.map((ry, i) => {
            const rx = chestW * (0.76 + Math.sin((i / 6) * Math.PI) * 0.24)
            return (
              <mesh
                key={i}
                position={[0, ry, 0.03]}
                rotation={[Math.PI * 0.52, 0, 0]}
                scale={[rx, 0.62, 0.22]}
              >
                <torusGeometry args={[1, 0.068, 8, 28]} />
                <meshStandardMaterial
                  map={textures.bone}
                  roughness={0.58}
                  transparent={op.ribFront < 0.99}
                  opacity={op.ribFront}
                  emissive={boneEmissive('spine-thorax')}
                  emissiveIntensity={boneEI('spine-thorax')}
                />
              </mesh>
            )
          })}
        </group>

        {/* Pelvis Girdle */}
        <group position={[0, -0.22, 0]} onClick={pick('pelvis')}>
          {[-1, 1].map((side) => (
            <mesh
              key={`ilium-${side}`}
              position={[side * hipW * 0.58, 0.06, -0.02]}
              rotation={[0.15, side * -0.45, side * 0.25]}
              scale={[isFemale ? 1.24 : 1.0, 0.95, 0.45]}
              castShadow
            >
              <sphereGeometry args={[0.27, 20, 16]} />
              <meshStandardMaterial
                map={textures.bone}
                roughness={0.6}
                emissive={boneEmissive('pelvis')}
                emissiveIntensity={boneEI('pelvis')}
              />
            </mesh>
          ))}
          <mesh position={[0, -0.1, 0.14]}>
            <boxGeometry args={[isFemale ? 0.34 : 0.22, 0.12, 0.1]} />
            <meshStandardMaterial map={textures.bone} roughness={0.62} />
          </mesh>
        </group>

        {/* Upper & Lower Limb Bones */}
        <group onClick={pick('limbs')}>
          {[-1, 1].map((side) => (
            <group key={`limb-skel-${side}`}>
              {/* Humerus */}
              <mesh position={[side * (shoulderW + 0.08), 1.06, 0.0]} rotation={[0, 0, side * 0.14]} castShadow>
                <cylinderGeometry args={[0.048, 0.04, 0.88, 12]} />
                <meshStandardMaterial
                  map={textures.bone}
                  roughness={0.56}
                  emissive={boneEmissive('limbs')}
                  emissiveIntensity={boneEI('limbs')}
                />
              </mesh>
              {/* Shoulder ball joint */}
              <mesh position={[side * shoulderW, 1.48, 0]}>
                <sphereGeometry args={[0.075, 16, 12]} />
                <meshStandardMaterial map={textures.bone} roughness={0.52} />
              </mesh>
              {/* Forearm Radius & Ulna */}
              <mesh position={[side * (shoulderW + 0.22), 0.22, 0.04]} rotation={[0, 0, side * 0.08]} castShadow>
                <cylinderGeometry args={[0.028, 0.024, 0.8, 10]} />
                <meshStandardMaterial map={textures.bone} roughness={0.58} />
              </mesh>
              <mesh position={[side * (shoulderW + 0.18), 0.22, -0.02]} rotation={[0, 0, side * 0.08]} castShadow>
                <cylinderGeometry args={[0.026, 0.022, 0.8, 10]} />
                <meshStandardMaterial map={textures.bone} roughness={0.58} />
              </mesh>
              {/* Hand */}
              <mesh position={[side * (shoulderW + 0.26), -0.34, 0.05]}>
                <boxGeometry args={[0.11, 0.22, 0.04]} />
                <meshStandardMaterial map={textures.bone} roughness={0.6} />
              </mesh>

              {/* Femur */}
              <mesh position={[side * 0.24, -0.82, 0]} rotation={[0, 0, side * -0.05]} castShadow>
                <cylinderGeometry args={[0.068, 0.056, 1.02, 14]} />
                <meshStandardMaterial
                  map={textures.bone}
                  roughness={0.56}
                  emissive={boneEmissive('limbs')}
                  emissiveIntensity={boneEI('limbs')}
                />
              </mesh>
              {/* Patella */}
              <mesh position={[side * 0.22, -1.34, 0.085]}>
                <sphereGeometry args={[0.052, 12, 10]} />
                <meshStandardMaterial map={textures.bone} roughness={0.52} />
              </mesh>
              {/* Tibia + Fibula */}
              <mesh position={[side * 0.21, -1.84, 0]} castShadow>
                <cylinderGeometry args={[0.054, 0.042, 0.94, 14]} />
                <meshStandardMaterial map={textures.bone} roughness={0.58} />
              </mesh>
              <mesh position={[side * 0.27, -1.84, -0.03]}>
                <cylinderGeometry args={[0.02, 0.018, 0.9, 10]} />
                <meshStandardMaterial map={textures.bone} roughness={0.62} />
              </mesh>
              {/* Foot */}
              <mesh position={[side * 0.22, -2.36, 0.1]}>
                <boxGeometry args={[0.14, 0.09, 0.34]} />
                <meshStandardMaterial map={textures.bone} roughness={0.62} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ====== LAYER 6: INTERNAL ORGANS (Beating Heart, Lungs, Liver, Stomach, GI, Kidneys) ====== */}
      {op.organs > 0.01 && (
        <group onClick={pick('organs')}>
          {/* Brain */}
          <mesh position={[0, 2.24, -0.02]} scale={[0.88, 0.78, 0.96]}>
            <sphereGeometry args={[0.25, 22, 18]} />
            <meshStandardMaterial
              color="#d89aa4"
              roughness={0.65}
              transparent={op.organs < 0.99}
              opacity={op.organs}
            />
          </mesh>

          {/* Lungs */}
          <group ref={lungsRef} position={[0, 1.12, 0.04]}>
            <mesh position={[-0.22, 0, 0]} scale={[0.72, 1.25, 0.65]}>
              <sphereGeometry args={[0.24, 22, 18]} />
              <meshStandardMaterial
                color="#df8c96"
                roughness={0.55}
                transparent={op.organs < 0.99}
                opacity={op.organs}
              />
            </mesh>
            <mesh position={[0.22, 0, 0]} scale={[0.68, 1.2, 0.62]}>
              <sphereGeometry args={[0.24, 22, 18]} />
              <meshStandardMaterial
                color="#df8c96"
                roughness={0.55}
                transparent={op.organs < 0.99}
                opacity={op.organs}
              />
            </mesh>
          </group>

          {/* Beating Heart */}
          <group ref={heartRef} position={[0.06, 1.02, 0.14]} rotation={[0.15, 0.25, -0.3]}>
            <mesh scale={[0.85, 1.1, 0.8]}>
              <sphereGeometry args={[0.145, 22, 18]} />
              <meshStandardMaterial
                color="#b31b26"
                emissive="#4a070d"
                emissiveIntensity={0.28}
                roughness={0.34}
                transparent={op.organs < 0.99}
                opacity={op.organs}
              />
            </mesh>
          </group>

          {/* Liver */}
          <mesh position={[-0.14, 0.62, 0.1]} rotation={[0, 0, -0.18]} scale={[1.3, 0.62, 0.72]}>
            <sphereGeometry args={[0.19, 20, 16]} />
            <meshStandardMaterial
              color="#7a2f27"
              roughness={0.4}
              transparent={op.organs < 0.99}
              opacity={op.organs}
            />
          </mesh>

          {/* Stomach */}
          <mesh position={[0.16, 0.56, 0.08]} rotation={[0, 0, 0.4]} scale={[0.85, 1.12, 0.68]}>
            <sphereGeometry args={[0.14, 18, 14]} />
            <meshStandardMaterial
              color="#d47d64"
              roughness={0.52}
              transparent={op.organs < 0.99}
              opacity={op.organs}
            />
          </mesh>

          {/* Intestines */}
          <mesh position={[0, 0.2, 0.08]} scale={[1.15, 0.9, 0.75]}>
            <torusKnotGeometry args={[0.16, 0.052, 48, 8, 2, 3]} />
            <meshStandardMaterial
              color="#d4957e"
              roughness={0.6}
              transparent={op.organs < 0.99}
              opacity={op.organs}
            />
          </mesh>

          {/* Paired Kidneys */}
          <mesh position={[-0.16, 0.42, -0.1]}>
            <capsuleGeometry args={[0.052, 0.1, 8, 12]} />
            <meshStandardMaterial color="#6e2e30" roughness={0.45} transparent={op.organs < 0.99} opacity={op.organs} />
          </mesh>
          <mesh position={[0.16, 0.46, -0.1]}>
            <capsuleGeometry args={[0.052, 0.1, 8, 12]} />
            <meshStandardMaterial color="#6e2e30" roughness={0.45} transparent={op.organs < 0.99} opacity={op.organs} />
          </mesh>
        </group>
      )}

      {/* ====== LAYER 5: NERVOUS SYSTEM ====== */}
      {op.nerves > 0.01 && (
        <group onClick={pick('nerves')}>
          {/* Spinal Cord */}
          <mesh position={[0, 0.92, -0.1]}>
            <cylinderGeometry args={[0.026, 0.02, 2.05, 10]} />
            <meshStandardMaterial
              color="#facc15"
              emissive="#a16207"
              emissiveIntensity={0.35}
              roughness={0.38}
              transparent={op.nerves < 0.99}
              opacity={op.nerves}
            />
          </mesh>
          {nervePaths.map((pts, i) => (
            <VesselTube
              key={`nerve-${i}`}
              points={pts}
              radius={0.019}
              color="#facc15"
              opacity={op.nerves}
              onClick={pick('nerves')}
            />
          ))}
        </group>
      )}

      {/* ====== LAYER 4: CARDIOVASCULAR (Arteries, Veins & Flowing Blood Cells) ====== */}
      {op.vessels > 0.01 && (
        <group>
          {arteryPaths.map((pts, i) => (
            <VesselTube
              key={`art-${i}`}
              points={pts}
              radius={i === 0 ? 0.032 : 0.024}
              color="#d62828"
              opacity={op.vessels}
              onClick={pick('blood')}
            />
          ))}
          {veinPaths.map((pts, i) => (
            <VesselTube
              key={`vein-${i}`}
              points={pts}
              radius={i === 0 ? 0.03 : 0.023}
              color="#2563eb"
              opacity={op.vessels}
              onClick={pick('blood')}
            />
          ))}
          <AnimatedRBCStream paths={arteryPaths} opacity={op.vessels} />
        </group>
      )}

      {/* ====== LAYER 3: STRIATED SUPERFICIAL MUSCLES ====== */}
      {op.muscle > 0.01 && (
        <group onClick={pick('muscles')}>
          {/* Pectorals / Chest */}
          <mesh position={[-0.19, 1.24, 0.2]} scale={[1.15, 0.72, 0.56]}>
            <sphereGeometry args={[0.19, 18, 14]} />
            <meshStandardMaterial map={textures.muscle} roughness={0.62} transparent={op.muscle < 0.99} opacity={op.muscle} />
          </mesh>
          <mesh position={[0.19, 1.24, 0.2]} scale={[1.15, 0.72, 0.56]}>
            <sphereGeometry args={[0.19, 18, 14]} />
            <meshStandardMaterial map={textures.muscle} roughness={0.62} transparent={op.muscle < 0.99} opacity={op.muscle} />
          </mesh>
          {/* Torso Core & Abs */}
          <mesh position={[0, 0.72, 0.02]} scale={[1, 1, 0.68]}>
            <cylinderGeometry args={[chestW * 0.94, waistW * 0.96, 1.48, 22]} />
            <meshStandardMaterial map={textures.muscle} roughness={0.65} transparent={op.muscle < 0.99} opacity={op.muscle} />
          </mesh>
          {/* Pelvis / Glute core */}
          <mesh position={[0, -0.18, 0.01]} scale={[1, 1, 0.72]}>
            <cylinderGeometry args={[waistW * 0.96, hipW * 0.96, 0.54, 22]} />
            <meshStandardMaterial map={textures.muscle} roughness={0.64} transparent={op.muscle < 0.99} opacity={op.muscle} />
          </mesh>
          {/* Limbs */}
          {[-1, 1].map((side) => (
            <group key={`mus-${side}`}>
              {/* Deltoid */}
              <mesh position={[side * shoulderW, 1.44, 0]}>
                <sphereGeometry args={[0.145, 16, 12]} />
                <meshStandardMaterial map={textures.muscle} roughness={0.62} transparent={op.muscle < 0.99} opacity={op.muscle} />
              </mesh>
              {/* Bicep/Tricep */}
              <mesh position={[side * (shoulderW + 0.09), 1.02, 0]} rotation={[0, 0, side * 0.14]}>
                <capsuleGeometry args={[0.095, 0.66, 8, 14]} />
                <meshStandardMaterial map={textures.muscle} roughness={0.62} transparent={op.muscle < 0.99} opacity={op.muscle} />
              </mesh>
              {/* Forearm */}
              <mesh position={[side * (shoulderW + 0.21), 0.22, 0.02]} rotation={[0, 0, side * 0.08]}>
                <capsuleGeometry args={[0.072, 0.64, 8, 12]} />
                <meshStandardMaterial map={textures.muscle} roughness={0.62} transparent={op.muscle < 0.99} opacity={op.muscle} />
              </mesh>
              {/* Quad */}
              <mesh position={[side * 0.24, -0.82, 0.01]} rotation={[0, 0, side * -0.04]}>
                <capsuleGeometry args={[0.155, 0.78, 8, 16]} />
                <meshStandardMaterial map={textures.muscle} roughness={0.62} transparent={op.muscle < 0.99} opacity={op.muscle} />
              </mesh>
              {/* Calf */}
              <mesh position={[side * 0.22, -1.82, -0.01]}>
                <capsuleGeometry args={[0.105, 0.76, 8, 14]} />
                <meshStandardMaterial map={textures.muscle} roughness={0.62} transparent={op.muscle < 0.99} opacity={op.muscle} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* ====== LAYER 2: SUBCUTANEOUS ADIPOSE & DEEP FASCIA ====== */}
      {op.fascia > 0.01 && (
        <group onClick={pick('fascia')}>
          <mesh position={[0, 0.66, 0.02]} scale={[1.05, 1.0, 0.73]}>
            <cylinderGeometry args={[chestW * 1.02, waistW * 1.04, 1.56, 22]} />
            <meshStandardMaterial map={textures.fascia} transparent opacity={op.fascia * 0.92} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.18, 0.01]} scale={[1.04, 1.0, 0.77]}>
            <cylinderGeometry args={[waistW * 1.05, hipW * 1.05, 0.6, 22]} />
            <meshStandardMaterial map={textures.fascia} transparent opacity={op.fascia * 0.92} roughness={0.55} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={`fas-${side}`}>
              <mesh position={[side * (shoulderW + 0.09), 1.02, 0]} rotation={[0, 0, side * 0.14]}>
                <capsuleGeometry args={[0.115, 0.68, 8, 14]} />
                <meshStandardMaterial map={textures.fascia} transparent opacity={op.fascia * 0.85} roughness={0.55} />
              </mesh>
              <mesh position={[side * 0.24, -0.82, 0.01]} rotation={[0, 0, side * -0.04]}>
                <capsuleGeometry args={[0.178, 0.8, 8, 14]} />
                <meshStandardMaterial map={textures.fascia} transparent opacity={op.fascia * 0.88} roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* ====== LAYER 1: NATURAL SKIN & BODY CONTOUR ====== */}
      {op.skin > 0.01 && (
        <group onClick={pick('skin')}>
          {/* Head & Hair */}
          <mesh position={[0, 2.16, 0]} scale={[0.92, 1.08, 0.98]} castShadow>
            <sphereGeometry args={[0.325, 28, 24]} />
            <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
          </mesh>
          <mesh position={[0, 2.3, -0.06]} scale={[0.95, 0.82, 0.98]}>
            <sphereGeometry args={[0.31, 24, 18]} />
            <meshStandardMaterial color={isFemale ? '#3b2820' : '#2a211b'} roughness={0.85} transparent={op.skin < 0.99} opacity={op.skin} />
          </mesh>
          {/* Neck */}
          <mesh position={[0, 1.72, 0]}>
            <cylinderGeometry args={[0.125, 0.145, 0.38, 18]} />
            <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
          </mesh>
          {/* Torso */}
          <mesh position={[0, 0.84, 0]} scale={[1.08, 1.0, 0.72]} castShadow>
            <cylinderGeometry args={[chestW * 1.05, waistW * 1.04, 1.44, 24]} />
            <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
          </mesh>
          {/* Chest contours */}
          {isFemale &&
            [-1, 1].map((side) => (
              <mesh key={`bust-${side}`} position={[side * 0.17, 1.18, 0.24]} scale={[1.0, 0.92, 0.85]}>
                <sphereGeometry args={[0.165, 20, 16]} />
                <meshStandardMaterial map={skinTex} roughness={0.6} transparent={op.skin < 0.99} opacity={op.skin} />
              </mesh>
            ))}
          {/* Hips / Pelvis */}
          <mesh position={[0, -0.18, 0]} scale={[1.06, 1.0, 0.76]} castShadow>
            <cylinderGeometry args={[waistW * 1.04, hipW * 1.04, 0.62, 24]} />
            <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
          </mesh>
          {/* Limbs */}
          {[-1, 1].map((side) => (
            <group key={`skn-${side}`}>
              <mesh position={[side * (shoulderW + 0.01), 1.44, 0]}>
                <sphereGeometry args={[0.165, 18, 14]} />
                <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
              </mesh>
              <mesh position={[side * (shoulderW + 0.09), 1.02, 0]} rotation={[0, 0, side * 0.14]} castShadow>
                <capsuleGeometry args={[0.128, 0.68, 8, 16]} />
                <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
              </mesh>
              <mesh position={[side * (shoulderW + 0.21), 0.22, 0.02]} rotation={[0, 0, side * 0.08]} castShadow>
                <capsuleGeometry args={[0.096, 0.66, 8, 14]} />
                <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
              </mesh>
              <mesh position={[side * (shoulderW + 0.26), -0.34, 0.04]}>
                <boxGeometry args={[0.13, 0.24, 0.06]} />
                <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
              </mesh>
              <mesh position={[side * 0.24, -0.82, 0.01]} rotation={[0, 0, side * -0.04]} castShadow>
                <capsuleGeometry args={[0.19, 0.82, 8, 16]} />
                <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
              </mesh>
              <mesh position={[side * 0.22, -1.82, 0]} castShadow>
                <capsuleGeometry args={[0.132, 0.78, 8, 16]} />
                <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
              </mesh>
              <mesh position={[side * 0.22, -2.35, 0.1]}>
                <boxGeometry args={[0.17, 0.12, 0.37]} />
                <meshStandardMaterial map={skinTex} roughness={0.62} transparent={op.skin < 0.99} opacity={op.skin} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  )
}