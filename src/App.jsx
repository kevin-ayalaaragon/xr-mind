import { useState, useRef, useEffect } from "react"
import TitleScreen from "./TitleScreen"
import PeppersGhost from "./PeppersGhost"
import XRMind from "./scenes/XRMind"
import Astrophage from "./scenes/Astrophage"
import ArcReactor from "./scenes/ArcReactor"
import NanoSuit from "./scenes/NanoSuit"
import Rocky from "./scenes/Rocky"
import { CharmCozyDen, CharmShrine } from "./scenes/Charmander"

const SCENES = [
  { id: "xrmind",     label: "XR Mind",     sublabel: "Neural → Hardware",    color: "#4488ff" },
  { id: "astrophage", label: "Astrophage",  sublabel: "Project Hail Mary",    color: "#14dca0" },
  { id: "reactor",    label: "Arc Reactor", sublabel: "Tap to surge",         color: "#00ccff" },
  { id: "nanosuit",   label: "Nano Suit",   sublabel: "Tap to reassemble",    color: "#cc2200" },
  { id: "rocky",      label: "Rocky",       sublabel: "Project Hail Mary",    color: "#a06030" },
  { id: "charmander", label: "Charmander",  sublabel: "Tap to ignite",        color: "#ff8830" },
  { id: "shrine",     label: "Shrine",      sublabel: "Tap to fill the sky",  color: "#ffaa00" },
]

function SceneWrapper({ sceneId, tapped, onTapHandled, exploded, setExploded }) {
  switch (sceneId) {
    case "xrmind":     return <XRMind exploded={exploded} tapped={tapped} onTapHandled={() => { setExploded(e => !e); onTapHandled() }} />
    case "astrophage": return <Astrophage tapped={tapped} onTapHandled={onTapHandled} />
    case "reactor":    return <ArcReactor tapped={tapped} onTapHandled={onTapHandled} />
    case "nanosuit":   return <NanoSuit tapped={tapped} onTapHandled={onTapHandled} />
    case "rocky":      return <Rocky tapped={tapped} onTapHandled={onTapHandled} />
    case "charmander": return <CharmCozyDen tapped={tapped} onTapHandled={onTapHandled} />
    case "shrine":     return <CharmShrine tapped={tapped} onTapHandled={onTapHandled} />
    default:           return null
  }
}

export default function App() {
  const [started, setStarted] = useState(false)
  const [sceneIndex, setSceneIndex] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [tapped, setTapped] = useState(false)
  const [exploded, setExploded] = useState(false)
  const touchStartX = useRef(null)
  const scene = SCENES[sceneIndex]

  const prevScene = () => setSceneIndex(i => (i - 1 + SCENES.length) % SCENES.length)
  const nextScene = () => setSceneIndex(i => (i + 1) % SCENES.length)
  const handleTap = () => setTapped(true)
  const handleTapHandled = () => setTapped(false)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") prevScene()
      if (e.key === "ArrowRight") nextScene()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 40) { dx < 0 ? nextScene() : prevScene() }
    touchStartX.current = null
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen(); setFullscreen(true) }
    else { document.exitFullscreen(); setFullscreen(false) }
  }

  if (!started) return <TitleScreen onEnter={() => setStarted(true)} />

  return (
    <div
      style={{ width:"100vw", height:"100vh", background:"#000", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", userSelect:"none" }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={scene.id === "xrmind" ? () => setExploded(e => !e) : handleTap}
    >
      {!fullscreen && (
        <div style={{ marginBottom:12, textAlign:"center" }}>
          <div style={{ color:scene.color, fontSize:18, fontWeight:700, letterSpacing:3, textTransform:"uppercase" }}>{scene.label}</div>
          <div style={{ color:"rgba(255,255,255,0.2)", fontSize:10, letterSpacing:2, marginTop:2 }}>{scene.sublabel}</div>
        </div>
      )}

      <PeppersGhost>
        <SceneWrapper sceneId={scene.id} tapped={tapped} onTapHandled={handleTapHandled} exploded={exploded} setExploded={setExploded} />
      </PeppersGhost>

      {!fullscreen && (
        <div style={{ marginTop:16, display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
          <div style={{ display:"flex", gap:8 }}>
            {SCENES.map((s,i) => (
              <div key={s.id} onClick={e => { e.stopPropagation(); setSceneIndex(i) }} style={{
                width: i===sceneIndex ? 20 : 7, height:7, borderRadius:4,
                background: i===sceneIndex ? scene.color : "rgba(255,255,255,0.15)",
                cursor:"pointer", transition:"all 0.3s",
              }} />
            ))}
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={e => { e.stopPropagation(); prevScene() }} style={btnStyle}>← Prev</button>
            <button onClick={e => { e.stopPropagation(); toggleFullscreen() }} style={btnStyle}>Fullscreen</button>
            <button onClick={e => { e.stopPropagation(); nextScene() }} style={btnStyle}>Next →</button>
          </div>
          <div style={{ fontSize:10, letterSpacing:2, color:"rgba(255,255,255,0.15)" }}>Click · Arrow keys · Swipe</div>
        </div>
      )}
    </div>
  )
}

const btnStyle = {
  background:"transparent", border:"1px solid rgba(255,255,255,0.15)",
  color:"rgba(255,255,255,0.4)", padding:"6px 14px", borderRadius:4,
  fontSize:11, letterSpacing:1, cursor:"pointer", textTransform:"uppercase",
}
