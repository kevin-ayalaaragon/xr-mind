import { Canvas } from "@react-three/fiber"

const PANELS = [
  { id: "top",    rotate: "0deg"    },
  { id: "bottom", rotate: "180deg"  },
  { id: "left",   rotate: "90deg"   },
  { id: "right",  rotate: "-90deg"  },
]

function Scene({ children }) {
  return (
    <>
      <ambientLight intensity={0.05} />
      <pointLight position={[0, 2, 2]} intensity={0.4} color="#4488ff" />
      <pointLight position={[0, -2, -2]} intensity={0.3} color="#ff4400" />
      {children}
    </>
  )
}

export default function PeppersGhost({ children }) {
  const size = Math.min(window.innerWidth, window.innerHeight) / 2

  return (
    <div style={{
      width: size * 2, height: size * 2,
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gridTemplateRows: "1fr 1fr",
      background: "#000",
    }}>
      {PANELS.map(panel => (
        <div key={panel.id} style={{ width: size, height: size, overflow: "hidden", transform: `rotate(${panel.rotate})` }}>
          <Canvas camera={{ position: [0, 0, 3.5], fov: 45 }} gl={{ antialias: true, alpha: true }} style={{ background: "transparent" }}>
            <Scene>{children}</Scene>
          </Canvas>
        </div>
      ))}
    </div>
  )
}
