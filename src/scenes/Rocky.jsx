import { useRef, useState, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { useTexture } from "@react-three/drei"
import * as THREE from "three"
import { seededRandom } from "../seededRandom"

function ShatterParticles({ shatterRef }) {
  const count = 60
  const data = useMemo(() => {
    const rnd = seededRandom(400)
    return Array.from({ length: count }, () => {
      const theta = rnd() * Math.PI * 2
      const phi = Math.acos(2 * rnd() - 1)
      const r = 0.8 + rnd() * 0.8
      return {
        origin: new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        ),
        vel: new THREE.Vector3(
          (rnd() - 0.5) * 4,
          (rnd() - 0.5) * 4,
          (rnd() - 0.5) * 4
        ),
        rot: new THREE.Vector3(rnd(), rnd(), rnd()),
        size: [0.04 + rnd() * 0.12, 0.04 + rnd() * 0.08, 0.01 + rnd() * 0.02],
      }
    })
  }, [])
  const refs = useRef([])

  useFrame((_, delta) => {
    const s = shatterRef.current
    refs.current.forEach((mesh, i) => {
      if (!mesh) return
      if (s <= 0) { mesh.visible = false; return }
      mesh.visible = true
      const d = data[i]
      const ease = 1 - Math.exp(-s * 3)
      mesh.position.copy(d.origin).addScaledVector(d.vel, ease * 0.6)
      mesh.rotation.set(d.rot.x * ease * 8, d.rot.y * ease * 8, d.rot.z * ease * 8)
      mesh.material.opacity = Math.max(0, 0.9 - ease * 0.95)
    })
  })

  return (
    <>
      {data.map((d, i) => (
        <mesh key={i} ref={el => refs.current[i] = el} visible={false} position={d.origin.toArray()}>
          <boxGeometry args={d.size} />
          <meshBasicMaterial color="#88bbcc" transparent opacity={0} />
        </mesh>
      ))}
    </>
  )
}

function CageLines({ shatterRef }) {
  const groupRef = useRef()
  const matRef = useRef()
  const lineGeo = useMemo(() => {
    const pts = []
    const geo = new THREE.IcosahedronGeometry(1.35, 1)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i += 3) {
      const a = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i))
      const b = new THREE.Vector3(pos.getX(i+1), pos.getY(i+1), pos.getZ(i+1))
      const c = new THREE.Vector3(pos.getX(i+2), pos.getY(i+2), pos.getZ(i+2))
      pts.push(a, b, b, c, c, a)
    }
    const g = new THREE.BufferGeometry()
    g.setFromPoints(pts)
    return g
  }, [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const s = shatterRef.current
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.14
      groupRef.current.rotation.x = t * 0.07
      groupRef.current.scale.setScalar(Math.max(0, 1 - s * 5))
    }
    if (matRef.current) matRef.current.opacity = Math.max(0, 0.5 - s * 3)
  })

  return (
    <group ref={groupRef}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial ref={matRef} color="#88ccff" transparent opacity={0.5} />
      </lineSegments>
    </group>
  )
}

function PulseRings({ active }) {
  const refs = useRef([])
  const timeRef = useRef(0)
  useFrame((_, delta) => {
    if (!active) { refs.current.forEach(r => r && (r.visible = false)); return }
    timeRef.current += delta * 0.7
    refs.current.forEach((ring, i) => {
      if (!ring) return
      ring.visible = true
      const phase = (timeRef.current + i * 0.35) % 1
      ring.scale.setScalar(0.3 + phase * 3)
      ring.material.opacity = (1 - phase) * 0.55
      ring.material.color.setRGB(1, 0.3 + phase * 0.3, 0.1)
    })
  })
  return (
    <>
      {[0, 1, 2, 3].map(i => (
        <mesh key={i} ref={el => refs.current[i] = el} visible={false} rotation={[-Math.PI/2, 0, 0]}>
          <ringGeometry args={[0.88, 0.96, 40]} />
          <meshBasicMaterial color="#ff4400" transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  )
}

export default function Rocky({ tapped, onTapHandled }) {
  const [tapState, setTapState] = useState(0)
  const shatterRef = useRef(0)
  const rockyTex = useTexture('/sprites/rocky.png')
  const nebulaTex = useTexture('/sprites/astrophage-nebula.png')
  const rockyRef = useRef()
  const nebulaRef = useRef()
  const groupRef = useRef()

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime()

    if (tapped) {
      const next = (tapState + 1) % 3
      setTapState(next)
      if (next === 1) shatterRef.current = 0.001
      if (next === 0) shatterRef.current = 0
      onTapHandled?.()
    }

    if (shatterRef.current > 0 && shatterRef.current < 1) {
      shatterRef.current = Math.min(1, shatterRef.current + delta * 1.8)
    }

    if (groupRef.current) groupRef.current.rotation.y = Math.sin(t * 0.35) * 0.1

    // Rocky always visible — scale up on tap 1 (fist bump)
    if (rockyRef.current) {
      const targetScale = tapState === 1 ? 1.18 : 1.0
      const cur = rockyRef.current.scale.x
      rockyRef.current.scale.setScalar(THREE.MathUtils.lerp(cur, targetScale, delta * 3))
    }

    // nebula fades in on tapState 2
    if (nebulaRef.current) {
      nebulaRef.current.material.opacity = THREE.MathUtils.lerp(
        nebulaRef.current.material.opacity, tapState === 2 ? 0.9 : 0, delta * 1.8
      )
    }
  })

  return (
    <group ref={groupRef}>
      {/* Nebula bg — fades in on tap 2 */}
      <mesh ref={nebulaRef} position={[0, 0, -0.8]}>
        <planeGeometry args={[4.5, 4.5]} />
        <meshBasicMaterial map={nebulaTex} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Rocky always visible from start */}
      <mesh ref={rockyRef} position={[0, -0.1, 0]}>
        <planeGeometry args={[2.4, 2.0]} />
        <meshBasicMaterial map={rockyTex} transparent alphaTest={0.12} side={THREE.DoubleSide} />
      </mesh>

      {/* Cage overlaid on top, shatters on tap 1 */}
      <CageLines shatterRef={shatterRef} />
      <ShatterParticles shatterRef={shatterRef} />

      {/* Pulse rings for astrophage connection */}
      <PulseRings active={tapState === 2} />
    </group>
  )
}
