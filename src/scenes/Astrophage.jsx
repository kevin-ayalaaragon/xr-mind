import { useRef, useState, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { seededRandom } from "../seededRandom"

export default function Astrophage({ tapped, onTapHandled }) {
  const coreRef = useRef()
  const membrane1Ref = useRef()
  const membrane2Ref = useRef()
  const pulseRef = useRef(0)

  const particleCount = 14
  const particleData = useMemo(() => {
    const rnd = seededRandom(101)
    return Array.from({ length: particleCount }, (_, i) => ({
      angle: (i / particleCount) * Math.PI * 2,
      speed: 0.2 + rnd() * 0.3,
      radius: 0.7 + rnd() * 0.15,
      phase: rnd() * Math.PI * 2,
    }))
  }, [])

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime()
    if (tapped) { pulseRef.current = 1; onTapHandled?.() }
    if (pulseRef.current > 0) pulseRef.current = Math.max(0, pulseRef.current - delta * 1.2)

    const pulse = 1 + pulseRef.current * 0.5
    const breathe = 1 + Math.sin(t * 0.8) * 0.04
    const scale = breathe * pulse

    if (coreRef.current) { coreRef.current.scale.setScalar(scale); coreRef.current.rotation.y = t * 0.2 }
    if (membrane1Ref.current) { membrane1Ref.current.rotation.y = t * 0.15; membrane1Ref.current.rotation.x = t * 0.08; membrane1Ref.current.scale.setScalar(scale * 1.02) }
    if (membrane2Ref.current) { membrane2Ref.current.rotation.y = -t * 0.1; membrane2Ref.current.rotation.z = t * 0.06; membrane2Ref.current.scale.setScalar(scale * 1.05) }
  })

  return (
    <group>
      <mesh ref={coreRef}><sphereGeometry args={[0.28, 32, 32]} /><meshBasicMaterial color="#ffb414" transparent opacity={0.95} /></mesh>
      <mesh><sphereGeometry args={[0.38, 32, 32]} /><meshBasicMaterial color="#ff7800" transparent opacity={0.25} /></mesh>
      <mesh><sphereGeometry args={[0.52, 32, 32]} /><meshBasicMaterial color="#cc3300" transparent opacity={0.1} /></mesh>
      <mesh ref={membrane1Ref}><icosahedronGeometry args={[0.62, 1]} /><meshBasicMaterial color="#14dca0" wireframe transparent opacity={0.3} /></mesh>
      <mesh ref={membrane2Ref}><icosahedronGeometry args={[0.72, 2]} /><meshBasicMaterial color="#00b4b4" wireframe transparent opacity={0.12} /></mesh>
      {particleData.map((p, i) => <ParticleOrb key={i} {...p} pulseRef={pulseRef} />)}
    </group>
  )
}

function ParticleOrb({ angle, speed, radius, phase, pulseRef }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const a = angle + t * speed
    const r = (radius + Math.sin(t * 0.7 + phase) * 0.1) * (1 + pulseRef.current * 0.4)
    ref.current.position.set(Math.cos(a) * r, Math.sin(t * 0.4 + phase) * 0.3, Math.sin(a) * r)
    ref.current.scale.setScalar(0.03 + Math.sin(t + phase) * 0.012 + pulseRef.current * 0.02)
  })
  return <mesh ref={ref}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#14dca0" transparent opacity={0.7} /></mesh>
}
