import { useRef, useState, useEffect, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

const HARDWARE_NODES = [
  { label: "Display", color: "#00f5ff", targetPos: [0, 1.4, 0] },
  { label: "Sensors", color: "#ff6ec7", targetPos: [-1.4, 0, 0] },
  { label: "Compute", color: "#a78bfa", targetPos: [1.4, 0, 0] },
  { label: "Camera", color: "#34d399", targetPos: [0, -1.4, 0] },
  { label: "Battery", color: "#fbbf24", targetPos: [0, 0, 1.4] },
  { label: "IMU", color: "#f87171", targetPos: [0, 0, -1.4] },
]

const NEURAL_COUNT = 22

function generateNeuralPositions() {
  const pos = []
  for (let i = 0; i < NEURAL_COUNT; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const r = 0.6 + Math.random() * 1.0
    pos.push([
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi),
    ])
  }
  return pos
}

const neuralPositions = generateNeuralPositions()

function lerp(a, b, t) {
  return a + (b - a) * t
}

function lerpV3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

function NeuralEdges({ positions, explodeT }) {
  const ref = useRef()

  useFrame(() => {
    if (!ref.current) return
    const pts = []
    const pairs = [
      [0,1],[1,2],[2,3],[3,4],[4,0],[5,6],[6,7],[7,8],[8,5],
      [0,5],[1,6],[2,7],[3,8],[4,9],[9,10],[10,11],[11,12],
      [12,13],[13,9],[0,9],[1,10],[2,11],[3,12],[4,13],
      [14,15],[15,16],[16,14],[17,18],[18,19],[19,17],[14,17],[15,18],[16,19],
      [20,21],[20,0],[21,3],[20,14],[21,17]
    ]
    pairs.forEach(([i, j]) => {
      if (i >= positions.length || j >= positions.length) return
      pts.push(new THREE.Vector3(...positions[i]), new THREE.Vector3(...positions[j]))
    })
    ref.current.geometry.setFromPoints(pts)
  })

  return (
    <lineSegments ref={ref}>
      <bufferGeometry />
      <lineBasicMaterial color="#4488ff" transparent opacity={0.25 + explodeT * 0.1} />
    </lineSegments>
  )
}

function Node({ neuralPos, hardwarePos, hardwareColor, explodeT, pulseOffset, label, exploded }) {
  const meshRef = useRef()
  const glowRef = useRef()
  const [currentPos, setCurrentPos] = useState(neuralPos)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const pulse = Math.sin(t * 1.8 + pulseOffset) * 0.08
    const pos = lerpV3(neuralPos, hardwarePos, explodeT)
    setCurrentPos(pos)
    if (meshRef.current) {
      meshRef.current.position.set(...pos)
      const s = 1 + pulse
      meshRef.current.scale.setScalar(s)
    }
    if (glowRef.current) {
      glowRef.current.position.set(...pos)
      const gs = 1.6 + pulse * 1.5
      glowRef.current.scale.setScalar(gs)
      glowRef.current.material.opacity = 0.12 + pulse * 0.08
    }
  })

  const color = explodeT > 0.5 ? hardwareColor : "#88aaff"

  return (
    <group>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.15} />
      </mesh>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}

function CoreSphere({ explodeT }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.getElapsedTime()
    ref.current.rotation.y = t * 0.3
    ref.current.rotation.x = t * 0.15
    const s = 1 + Math.sin(t * 2) * 0.05
    ref.current.scale.setScalar(s * (1 - explodeT * 0.5))
  })
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[0.3, 1]} />
      <meshBasicMaterial color="#2244ff" wireframe />
    </mesh>
  )
}

function HardwareLabels({ explodeT }) {
  if (explodeT < 0.7) return null
  const opacity = (explodeT - 0.7) / 0.3
  return (
    <>
      {HARDWARE_NODES.map((n, i) => (
        <mesh key={i} position={n.targetPos}>
          <planeGeometry args={[0.01, 0.01]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      ))}
    </>
  )
}

export default function XRMind({ exploded, tapped, onTapHandled }) {
  const explodeTRef = useRef(0)
  const [explodeT, setExplodeT] = useState(0)

  useFrame((_, delta) => {
    const target = exploded ? 1 : 0
    explodeTRef.current = THREE.MathUtils.damp(explodeTRef.current, target, 1.8, delta)
    setExplodeT(explodeTRef.current)
  })

  const nodes = useMemo(() => {
    return HARDWARE_NODES.map((hw, i) => {
      const neuralPos = neuralPositions[i % neuralPositions.length]
      return { neuralPos, hardwarePos: hw.targetPos, hardwareColor: hw.color, label: hw.label, pulseOffset: i * 1.1 }
    })
  }, [])

  const extraNodes = useMemo(() => {
    return neuralPositions.slice(HARDWARE_NODES.length).map((pos, i) => ({
      neuralPos: pos,
      hardwarePos: pos,
      hardwareColor: "#4488ff",
      label: "",
      pulseOffset: i * 0.7,
    }))
  }, [])

  return (
    <group>
      <CoreSphere explodeT={explodeT} />
      <NeuralEdges positions={neuralPositions} explodeT={explodeT} />
      {nodes.map((n, i) => (
        <Node key={i} {...n} explodeT={explodeT} exploded={exploded} />
      ))}
      {extraNodes.map((n, i) => (
        <Node key={"e" + i} {...n} explodeT={0} exploded={false} />
      ))}
    </group>
  )
}
