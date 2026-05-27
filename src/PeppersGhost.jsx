import { Canvas } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import XRMind from "./XRMind"

const PANELS = [
  { id: "top",    rotation: [0, 0, 0],           position: [0, 0]    },
  { id: "bottom", rotation: [0, 0, Math.PI],      position: [2, 2]    },
  { id: "left",   rotation: [0, 0, Math.PI / 2],  position: [0, 2]    },
  { id: "right",  rotation: [0, 0, -Math.PI / 2], position: [2, 0]    },
]

function Scene({ exploded, cameraRotation }) {
  return (
    <>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 0, 5]} intensity={0.5} color="#4488ff" />
      <pointLight position={[0, 0, -5]} intensity={0.3} color="#ff44aa" />
      <XRMind exploded={exploded} />
    </>
  )
}

export default function PeppersGhost({ exploded, fullscreen }) {
  const panelSize = fullscreen
    ? Math.min(window.innerWidth, window.innerHeight) / 2
    : Math.min(window.innerWidth * 0.48, window.innerHeight * 0.48)

  const containerSize = panelSize * 2

  const cameraProps = { position: [0, 0, 4], fov: 45 }

  return (
    <div
      style={{
        width: containerSize,
        height: containerSize,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: 0,
        background: "#000",
      }}
    >
      {PANELS.map((panel) => (
        <div
          key={panel.id}
          style={{
            width: panelSize,
            height: panelSize,
            overflow: "hidden",
            transform: `rotate(${
              panel.id === "bottom" ? "180deg" :
              panel.id === "left"   ? "90deg" :
              panel.id === "right"  ? "-90deg" : "0deg"
            })`,
          }}
        >
          <Canvas
            camera={cameraProps}
            gl={{ antialias: true, alpha: true }}
            style={{ background: "transparent" }}
          >
            <Scene exploded={exploded} />
          </Canvas>
        </div>
      ))}
    </div>
  )
}
