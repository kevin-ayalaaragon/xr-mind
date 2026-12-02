import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

function HexPanel({ angle, radius, surgeRef }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const surge = surgeRef.current
    ref.current.rotation.z = angle + t * 0.15
    ref.current.material.opacity = 0.25 + Math.sin(t * 1.5 + angle) * 0.08 + surge * 0.3
  })
  const x = Math.cos(angle) * radius
  const y = Math.sin(angle) * radius
  return (
    <mesh ref={ref} position={[x, y, 0]} rotation={[0, 0, angle]}>
      <circleGeometry args={[0.09, 6]} />
      <meshBasicMaterial color="#003366" transparent opacity={0.25} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Ring({ radius, tube, color, opacity, rotX, rotZ, speed, surgeRef }) {
  const ref = useRef()
  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime()
    const surge = surgeRef.current
    ref.current.rotation.z += delta * speed * (1 + surge * 4)
    ref.current.rotation.x = rotX + Math.sin(t * 0.4) * 0.04
    ref.current.material.opacity = opacity + surge * 0.35 + Math.sin(t * 2.2) * 0.04
    const col = new THREE.Color(color)
    col.lerp(new THREE.Color("#ffffff"), surge * 0.3)
    ref.current.material.color.copy(col)
  })
  return (
    <mesh ref={ref} rotation={[rotX, 0, 0]}>
      <torusGeometry args={[radius, tube, 16, 90]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  )
}

function EnergyArc({ index, total, surgeRef }) {
  const ref = useRef()
  const phase = useRef(index / total * Math.PI * 2)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const surge = surgeRef.current
    const speed = 1.2 + surge * 5
    const a = phase.current + t * speed
    const r = 0.52 + Math.sin(t * 3 + phase.current) * 0.04
    ref.current.position.set(Math.cos(a) * r, Math.sin(a) * r, 0)
    const pulse = Math.abs(Math.sin(t * 4 + phase.current))
    const s = 0.03 + pulse * 0.05 + surge * 0.06
    ref.current.scale.setScalar(s)
    ref.current.material.opacity = 0.5 + pulse * 0.5
    ref.current.material.color.setRGB(
      0.3 + surge * 0.7,
      0.75 + pulse * 0.25,
      1.0
    )
  })
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#44aaff" transparent opacity={0.7} />
    </mesh>
  )
}

function TriangularCore({ surgeRef }) {
  const ref = useRef()
  const glow1 = useRef()
  const glow2 = useRef()
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const surge = surgeRef.current
    const pulse = 1 + Math.sin(t * 3) * 0.08 + surge * 0.5
    if (ref.current) {
      ref.current.rotation.z = t * (0.4 + surge * 4)
      ref.current.scale.setScalar(pulse)
      ref.current.material.color.setRGB(0, 0.85 + surge * 0.15, 1)
    }
    if (glow1.current) {
      glow1.current.scale.setScalar(pulse * 1.4)
      glow1.current.material.opacity = 0.18 + surge * 0.4 + Math.sin(t * 3) * 0.05
    }
    if (glow2.current) {
      glow2.current.scale.setScalar(pulse * 2.2)
      glow2.current.material.opacity = 0.07 + surge * 0.15
    }
  })
  return (
    <group>
      {/* Triangle core — Iron Man accurate */}
      <mesh ref={ref}>
        <torusGeometry args={[0.13, 0.048, 3, 3]} />
        <meshBasicMaterial color="#00ddff" transparent opacity={0.95} />
      </mesh>
      {/* Inner fill */}
      <mesh>
        <circleGeometry args={[0.1, 3]} />
        <meshBasicMaterial color="#001133" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* Glow layers */}
      <mesh ref={glow1}>
        <circleGeometry args={[0.16, 32]} />
        <meshBasicMaterial color="#00aaff" transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={glow2}>
        <circleGeometry args={[0.28, 32]} />
        <meshBasicMaterial color="#0055ff" transparent opacity={0.07} side={THREE.DoubleSide} />
      </mesh>
      {/* Center point */}
      <mesh>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.98} />
      </mesh>
    </group>
  )
}

export default function ArcReactor({ tapped, onTapHandled }) {
  const surgeRef = useRef(0)
  const outerRingRef = useRef()
  const goldRingRef = useRef()
  const ambientRef = useRef()

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime()
    if (tapped) { surgeRef.current = 1; onTapHandled?.() }
    if (surgeRef.current > 0) surgeRef.current = Math.max(0, surgeRef.current - delta * 1.0)

    const surge = surgeRef.current
    // Gold outer housing — Iron Man reference
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.08
      outerRingRef.current.material.opacity = 0.7 + surge * 0.2
    }
    if (goldRingRef.current) {
      goldRingRef.current.rotation.z = -t * 0.06
      goldRingRef.current.material.opacity = 0.55 + surge * 0.25
    }
    if (ambientRef.current) {
      ambientRef.current.scale.setScalar(1 + surge * 0.4 + Math.sin(t * 1.5) * 0.02)
      ambientRef.current.material.opacity = 0.04 + surge * 0.1
    }
  })

  const hexAngles = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2)
  const arcs = Array.from({ length: 12 }, (_, i) => i)

  return (
    <group>
      {/* Outer gold housing ring */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[0.82, 0.028, 12, 72]} />
        <meshBasicMaterial color="#b8860b" transparent opacity={0.7} />
      </mesh>
      {/* Secondary gold detail ring */}
      <mesh ref={goldRingRef}>
        <torusGeometry args={[0.74, 0.014, 8, 60]} />
        <meshBasicMaterial color="#daa520" transparent opacity={0.55} />
      </mesh>
      {/* Hex panels around middle */}
      {hexAngles.map((a, i) => <HexPanel key={i} angle={a} radius={0.62} surgeRef={surgeRef} />)}
      {/* Blue energy rings */}
      <Ring radius={0.66} tube={0.013} color="#0088ff" opacity={0.5} rotX={0} rotZ={0} speed={0.35} surgeRef={surgeRef} />
      <Ring radius={0.66} tube={0.013} color="#00aaff" opacity={0.3} rotX={Math.PI/2} rotZ={0} speed={-0.28} surgeRef={surgeRef} />
      <Ring radius={0.48} tube={0.015} color="#44ccff" opacity={0.6} rotX={0.3} rotZ={0} speed={0.65} surgeRef={surgeRef} />
      <Ring radius={0.48} tube={0.015} color="#00bbff" opacity={0.4} rotX={-0.3} rotZ={0} speed={-0.55} surgeRef={surgeRef} />
      <Ring radius={0.32} tube={0.018} color="#88ddff" opacity={0.7} rotX={0.15} rotZ={0} speed={0.9} surgeRef={surgeRef} />
      <Ring radius={0.32} tube={0.018} color="#aaeeff" opacity={0.5} rotX={-0.15} rotZ={0} speed={-0.75} surgeRef={surgeRef} />
      {/* Energy arc bolts */}
      {arcs.map(i => <EnergyArc key={i} index={i} total={arcs.length} surgeRef={surgeRef} />)}
      {/* Triangular core */}
      <TriangularCore surgeRef={surgeRef} />
      {/* Ambient glow */}
      <mesh ref={ambientRef}>
        <circleGeometry args={[0.75, 32]} />
        <meshBasicMaterial color="#0033aa" transparent opacity={0.04} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
