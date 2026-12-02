import { useRef, useState } from "react"
import { useFrame } from "@react-three/fiber"
import { useTexture } from "@react-three/drei"
import * as THREE from "three"

function ArcReactorRings({ surgeRef }) {
  const rings = useRef([])
  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime()
    const surge = surgeRef.current
    rings.current.forEach((ring, i) => {
      if (!ring) return
      ring.rotation.z = t * (0.4 + i * 0.2) * (1 + surge * 3)
      ring.rotation.x = t * (0.1 + i * 0.1) + i
      ring.material.opacity = 0.3 + Math.sin(t * 2 + i) * 0.1 + surge * 0.4
    })
  })
  return (
    <group>
      {[0.8, 0.6, 0.4, 0.25].map((r, i) => (
        <mesh key={i} ref={el => rings.current[i] = el}>
          <torusGeometry args={[r, 0.012, 8, 60]} />
          <meshBasicMaterial color={i < 2 ? "#00aaff" : "#00eeff"} transparent opacity={0.3} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.95} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial color="#00ccff" transparent opacity={0.15} />
      </mesh>
    </group>
  )
}

export default function IronMan({ tapped, onTapHandled }) {
  const [tapCount, setTapCount] = useState(0)
  const surgeRef = useRef(0)
  const scaleRef = useRef(1)
  const opacityRef = useRef({ suit: 1, helmet: 0 })

  const suitTex = useTexture('/sprites/ironman-suit.png')
  const helmetTex = useTexture('/sprites/ironman-helmet.png')

  const suitRef = useRef()
  const helmetRef = useRef()
  const groupRef = useRef()

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime()

    if (tapped) {
      const next = (tapCount + 1) % 3
      setTapCount(next)
      if (next === 1) surgeRef.current = 1
      onTapHandled?.()
    }

    if (surgeRef.current > 0) surgeRef.current = Math.max(0, surgeRef.current - delta * 1.2)

    const breathe = 1 + Math.sin(t * 0.8) * 0.02
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.15
      groupRef.current.scale.setScalar(breathe)
    }

    // suit → helmet transition
    const targetSuit = tapCount === 1 ? 0 : 1
    const targetHelmet = tapCount === 1 ? 1 : 0
    if (suitRef.current) suitRef.current.material.opacity = THREE.MathUtils.lerp(suitRef.current.material.opacity, targetSuit, delta * 2)
    if (helmetRef.current) helmetRef.current.material.opacity = THREE.MathUtils.lerp(helmetRef.current.material.opacity, targetHelmet, delta * 2)
  })

  return (
    <group ref={groupRef}>
      {/* Full suit */}
      <mesh ref={suitRef} position={[0, 0, 0]}>
        <planeGeometry args={[1.6, 3.2]} />
        <meshBasicMaterial map={suitTex} transparent opacity={1} alphaTest={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* Helmet close-up */}
      <mesh ref={helmetRef} position={[0, 0, 0.01]}>
        <planeGeometry args={[2.2, 2.2]} />
        <meshBasicMaterial map={helmetTex} transparent opacity={0} alphaTest={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* Arc reactor rings always present */}
      <group position={[0, 0.3, 0.1]}>
        <ArcReactorRings surgeRef={surgeRef} />
      </group>
    </group>
  )
}
