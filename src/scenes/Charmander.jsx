import { useRef, useMemo, useState } from "react"
import { useFrame } from "@react-three/fiber"
import { useTexture } from "@react-three/drei"
import * as THREE from "three"
import { seededRandom } from "../seededRandom"

function emberColor(life, t, index) {
  const cycle = (life * 0.7 + t * 0.25 + index * 0.13) % 1
  if (cycle < 0.25) return new THREE.Color().setRGB(0.9, 0.1 + cycle * 1.4, 0)
  if (cycle < 0.5)  return new THREE.Color().setRGB(1, 0.45 + (cycle-0.25)*2.2, 0)
  if (cycle < 0.75) return new THREE.Color().setRGB(1, 0.72 + (cycle-0.5)*1.0, 0.05)
  return new THREE.Color().setRGB(1, 0.92 + (cycle-0.75)*0.32, 0.3 + (cycle-0.75)*2.8)
}

// Tail sparks — originate from flame center (mid-flame, not tip)
// ox/oy = center of the flame on the sprite
function TailSparks({ ox, oy, count=60, intense }) {
  const refs = useRef([])
  const data = useMemo(() => {
    const rnd = seededRandom(Math.round(ox * 1000) * 31 + Math.round(oy * 1000) * 17 + count)
    return Array.from({ length: count }, (_, i) => ({
      angle: (rnd() - 0.5) * 2.2,
      speed: 0.7 + rnd() * 2.0,
      drift: (rnd() - 0.5) * 0.7,
      phase: (i / count) * Math.PI * 2,
      size: 0.016 + rnd() * 0.026,
      rise: 0.5 + rnd() * 1.2,
      spin: (rnd() - 0.5) * 0.3,
    }))
  }, [ox, oy, count])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const boost = intense ? 2.8 : 1
    data.forEach((d, i) => {
      const mesh = refs.current[i]
      if (!mesh) return
      const life = ((t * d.speed * boost + d.phase) % Math.PI) / Math.PI
      const spread = intense ? 2.2 : 1.0
      // sparks radiate outward from flame center
      const angle = d.angle + d.spin * t
      const dist = life * d.rise * (intense ? 2.4 : 1.0) * 0.5
      mesh.position.set(
        ox + Math.cos(angle) * dist * spread + Math.sin(t * 2 + d.phase) * d.drift * life * 0.3,
        oy + Math.sin(angle) * dist * spread * 0.6 + life * d.rise * (intense ? 1.8 : 0.8) * 0.35,
        Math.sin(d.phase) * 0.12
      )
      const s = d.size * (1 - life * 0.75) * (intense ? 1.5 : 1)
      mesh.scale.setScalar(Math.max(s, 0.001))
      mesh.material.color.copy(emberColor(life, t, i))
      mesh.material.opacity = (1 - life) * (intense ? 1.0 : 0.92)
    })
  })

  return (
    <>
      {data.map((_, i) => (
        <mesh key={i} ref={el => refs.current[i] = el}>
          <sphereGeometry args={[1, 5, 5]} />
          <meshBasicMaterial color="#ff6600" transparent opacity={0.9} />
        </mesh>
      ))}
    </>
  )
}

// Ambient embers — fill the scene like floating stars
function AmbientEmbers({ count=100, intense }) {
  const refs = useRef([])
  const data = useMemo(() => {
    const rnd = seededRandom(200 + count)
    return Array.from({ length: count }, (_, i) => ({
      x: (rnd() - 0.5) * 3.5,
      z: (rnd() - 0.5) * 1.5,
      speed: 0.18 + rnd() * 0.55,
      drift: (rnd() - 0.5) * 0.4,
      phase: (i / count) * Math.PI * 4,
      size: 0.007 + rnd() * 0.02,
      sway: (rnd() - 0.5) * 0.35,
    }))
  }, [count])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const boost = intense ? 2.0 : 1
    const range = intense ? 4.0 : 2.5
    data.forEach((d, i) => {
      const mesh = refs.current[i]
      if (!mesh) return
      const life = ((t * d.speed * boost + d.phase) % (Math.PI * 2)) / (Math.PI * 2)
      mesh.position.set(
        d.x + Math.sin(t * 0.7 + d.phase) * d.sway,
        -1.4 + life * range * 2,
        d.z
      )
      const s = d.size * (intense ? 1.6 : 1) * (0.4 + Math.sin(t * 2.5 + d.phase) * 0.6)
      mesh.scale.setScalar(Math.max(s, 0.001))
      mesh.material.color.copy(emberColor(life, t, i))
      mesh.material.opacity = Math.sin(life * Math.PI) * (intense ? 0.92 : 0.5)
    })
  })

  return (
    <>
      {data.map((_, i) => (
        <mesh key={i} ref={el => refs.current[i] = el}>
          <sphereGeometry args={[1, 4, 4]} />
          <meshBasicMaterial color="#ff8800" transparent opacity={0.5} />
        </mesh>
      ))}
    </>
  )
}

// SCENE 1: Charmander — tail sparks only, very dramatic
// charmander-flat.png: tail curves to upper-right
// flame center is approximately at (0.52, 0.45) in scene coords
export function CharmCozyDen({ tapped, onTapHandled }) {
  const [intense, setIntense] = useState(false)
  const tex = useTexture('/sprites/charmander-flat.png')
  const spriteRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (tapped) { setIntense(v => !v); onTapHandled?.() }
    if (spriteRef.current) {
      spriteRef.current.rotation.y = Math.sin(t * 0.5) * 0.05
      spriteRef.current.scale.setScalar(1 + Math.sin(t * 0.9) * 0.01)
    }
  })

  return (
    <group>
      <mesh ref={spriteRef} position={[-0.1, -0.2, 0]}>
        <planeGeometry args={[1.9, 1.9]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* Flame center of charmander-flat tail: upper left of sprite */}
      <TailSparks ox={-0.62} oy={0.38} count={intense ? 130 : 65} intense={intense} />
    </group>
  )
}

// SCENE 2: Shrine — 3D render Charmander + tail sparks from flame center + ambient embers
export function CharmShrine({ tapped, onTapHandled }) {
  const [intense, setIntense] = useState(false)
  const tex = useTexture('/sprites/charmander-shrine.png')
  const spriteRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (tapped) { setIntense(v => !v); onTapHandled?.() }
    if (spriteRef.current) {
      spriteRef.current.rotation.y = Math.sin(t * 0.55) * 0.06
      spriteRef.current.scale.setScalar(1 + Math.sin(t * 0.75) * 0.012 + (intense ? 0.03 : 0))
    }
  })

  return (
    <group>
      <AmbientEmbers count={intense ? 220 : 85} intense={intense} />
      <mesh ref={spriteRef} position={[0, -0.08, 0.1]}>
        <planeGeometry args={[2.1, 2.1]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* charmander-shrine.png: tail flame is upper-right of the image */}
      <TailSparks ox={0.72} oy={0.62} count={intense ? 110 : 55} intense={intense} />
    </group>
  )
}
