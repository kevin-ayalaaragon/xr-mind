import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { seededRandom } from "../seededRandom"

// Iron Man suit silhouette keypoints — red/gold nano particles assemble here
const SUIT_TARGETS = [
  // helmet
  [0,1.18,0],[0.12,1.08,0],[-0.12,1.08,0],[0.08,1.22,0.05],[-0.08,1.22,0.05],
  [0.18,1.0,0],[-0.18,1.0,0],[0,1.28,0],
  // faceplate glow
  [0.1,1.1,0.08],[-0.1,1.1,0.08],[0,1.06,0.1],
  // shoulders
  [0.52,0.75,0],[-0.52,0.75,0],[0.58,0.65,0],[-0.58,0.65,0],
  [0.48,0.8,0.08],[-0.48,0.8,0.08],[0.55,0.7,-0.05],[-0.55,0.7,-0.05],
  // chest plates
  [0.22,0.55,0.08],[-0.22,0.55,0.08],[0.28,0.45,0.06],[-0.28,0.45,0.06],
  [0.15,0.62,0.1],[-0.15,0.62,0.1],[0,0.6,0.14],[0,0.42,0.1],
  // arc reactor center
  [0,0.52,0.15],[0.06,0.52,0.14],[-0.06,0.52,0.14],
  // upper arms
  [0.62,0.45,0],[-0.62,0.45,0],[0.66,0.3,0],[-0.66,0.3,0],
  [0.64,0.38,0.05],[-0.64,0.38,0.05],
  // forearms
  [0.64,0.1,0],[-0.64,0.1,0],[0.62,-0.08,0],[-0.62,-0.08,0],
  [0.6,0.02,0.05],[-0.6,0.02,0.05],
  // hands/repulsors
  [0.62,-0.22,0],[-0.62,-0.22,0],[0.6,-0.28,0.05],[-0.6,-0.28,0.05],
  // torso
  [0.18,0.25,0.06],[-0.18,0.25,0.06],[0.22,0.1,0.05],[-0.22,0.1,0.05],
  [0,0.3,0.1],[0,0.12,0.08],[0.12,0.2,0.08],[-0.12,0.2,0.08],
  // waist
  [0.14,-0.02,0.06],[-0.14,-0.02,0.06],[0,-0.08,0.06],
  // thighs
  [0.22,-0.22,0],[-0.22,-0.22,0],[0.25,-0.38,0],[-0.25,-0.38,0],
  [0.2,-0.3,0.05],[-0.2,-0.3,0.05],
  // knees
  [0.22,-0.52,0.04],[-0.22,-0.52,0.04],
  // shins
  [0.2,-0.65,0],[-0.2,-0.65,0],[0.2,-0.8,0],[-0.2,-0.8,0],
  [0.18,-0.72,0.04],[-0.18,-0.72,0.04],
  // boots
  [0.18,-0.95,0],[-0.18,-0.95,0],[0.15,-1.05,0.04],[-0.15,-1.05,0.04],
  [0,-0.98,0.06],
]

// Color based on body region — red armor, gold accents, blue reactor
function getParticleColor(index, assembleT) {
  const total = SUIT_TARGETS.length
  const norm = index / total
  if (index >= 28 && index <= 30) return new THREE.Color("#00ccff") // arc reactor — blue
  if (norm < 0.1) return new THREE.Color("#cc1100") // helmet — deep red
  if (norm < 0.22) return new THREE.Color("#b8860b") // shoulders — gold
  if (norm < 0.35) return new THREE.Color("#cc1100") // chest — red
  if (norm < 0.5) return new THREE.Color("#aa1100")  // arms — red
  if (norm < 0.65) return new THREE.Color("#b8860b") // torso — gold accent
  return new THREE.Color("#cc1100") // legs — red
}

function Particle({ index, target, origin, assembleRef, resetRef }) {
  const ref = useRef()
  const colorRef = useRef(new THREE.Color("#4488ff"))
  const targetColor = useMemo(() => getParticleColor(index, 0), [index])
  const swarm = useMemo(() => {
    const rnd = seededRandom(1000 + index)
    return { phase: rnd() * Math.PI * 2, radius: 0.3 + rnd() * 0.8, speed: 0.5 + rnd() * 1.5 }
  }, [index])
  const swarmPhase = useRef(swarm.phase)
  const swarmRadius = useRef(swarm.radius)
  const swarmSpeed = useRef(swarm.speed)

  useFrame(({ clock }, delta) => {
    if (!ref.current) return
    const t = clock.getElapsedTime()
    const a = assembleRef.current
    const eased = a < 0.5 ? 4*a**3 : 1-(-2*a+2)**3/2

    // Swarm effect before assembling
    const swarmInfluence = Math.max(0, 1 - eased * 2)
    const swarmX = Math.cos(t * swarmSpeed.current + swarmPhase.current) * swarmRadius.current * swarmInfluence
    const swarmY = Math.sin(t * swarmSpeed.current * 0.7 + swarmPhase.current) * swarmRadius.current * 0.5 * swarmInfluence
    const swarmZ = Math.cos(t * swarmSpeed.current * 0.5 + swarmPhase.current + 1) * 0.3 * swarmInfluence

    ref.current.position.set(
      origin[0] + (target[0] - origin[0]) * eased + swarmX,
      origin[1] + (target[1] - origin[1]) * eased + swarmY,
      origin[2] + (target[2] - origin[2]) * eased + swarmZ,
    )

    // Size — bigger when assembled
    const baseSize = 0.032 + eased * 0.028
    const pulse = 1 + Math.sin(t * 4 + index * 0.3) * 0.15 * (1 - eased * 0.8)
    ref.current.scale.setScalar(baseSize * pulse)

    // Color transition — blue swarm → suit colors
    colorRef.current.lerpColors(new THREE.Color("#2244aa"), targetColor, eased)
    ref.current.material.color.copy(colorRef.current)
    ref.current.material.opacity = 0.6 + eased * 0.4
  })

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#2244aa" transparent opacity={0.8} />
    </mesh>
  )
}

function ArcReactorGlow({ assembleRef }) {
  const ref = useRef()
  const ring1 = useRef()
  const ring2 = useRef()
  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime()
    const a = assembleRef.current
    const eased = a < 0.5 ? 4*a**3 : 1-(-2*a+2)**3/2
    const show = Math.max(0, eased - 0.6) / 0.4
    if (ref.current) {
      ref.current.scale.setScalar(show * (0.1 + Math.sin(t*3)*0.015))
      ref.current.material.opacity = show * 0.95
    }
    if (ring1.current) {
      ring1.current.scale.setScalar(show * (1 + Math.sin(t*2.5)*0.1))
      ring1.current.rotation.z = t * (0.5 + show * 3)
      ring1.current.material.opacity = show * 0.7
    }
    if (ring2.current) {
      ring2.current.scale.setScalar(show * (1.3 + Math.sin(t*2)*0.08))
      ring2.current.rotation.z = -t * 0.4
      ring2.current.material.opacity = show * 0.4
    }
  })
  return (
    <group position={[0, 0.52, 0.16]}>
      <mesh ref={ref}><sphereGeometry args={[1, 16, 16]} /><meshBasicMaterial color="#00eeff" transparent opacity={0} /></mesh>
      <mesh ref={ring1}><torusGeometry args={[0.12, 0.04, 3, 3]} /><meshBasicMaterial color="#00ddff" transparent opacity={0} /></mesh>
      <mesh ref={ring2}><torusGeometry args={[0.18, 0.012, 8, 32]} /><meshBasicMaterial color="#0088ff" transparent opacity={0} /></mesh>
    </group>
  )
}

function RepulsorGlow({ assembleRef, side }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const a = assembleRef.current
    const eased = a < 0.5 ? 4*a**3 : 1-(-2*a+2)**3/2
    const show = Math.max(0, eased - 0.75) / 0.25
    if (ref.current) {
      ref.current.scale.setScalar(show * (0.065 + Math.sin(t*3.5)*0.012))
      ref.current.material.opacity = show * 0.9
    }
  })
  return (
    <mesh ref={ref} position={[side * 0.61, -0.26, 0.06]}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshBasicMaterial color="#00ccff" transparent opacity={0} />
    </mesh>
  )
}

export default function NanoSuit({ tapped, onTapHandled }) {
  const assembleRef = useRef(0)
  const dirRef = useRef(1)

  const origins = useMemo(() => {
    const rnd = seededRandom(300)
    return SUIT_TARGETS.map(() => [
      (rnd() - 0.5) * 5,
      (rnd() - 0.5) * 5,
      (rnd() - 0.5) * 3,
    ])
  }, [])

  useFrame((_, delta) => {
    if (tapped) {
      assembleRef.current = 0
      dirRef.current = 1
      onTapHandled?.()
    }
    assembleRef.current = Math.min(1, Math.max(0, assembleRef.current + delta * 0.38 * dirRef.current))
    if (assembleRef.current >= 1) dirRef.current = -0.12
    if (assembleRef.current <= 0) dirRef.current = 1
  })

  return (
    <group>
      {SUIT_TARGETS.map((target, i) => (
        <Particle
          key={i}
          index={i}
          target={target}
          origin={origins[i]}
          assembleRef={assembleRef}
          resetRef={null}
        />
      ))}
      <ArcReactorGlow assembleRef={assembleRef} />
      <RepulsorGlow assembleRef={assembleRef} side={1} />
      <RepulsorGlow assembleRef={assembleRef} side={-1} />
    </group>
  )
}
