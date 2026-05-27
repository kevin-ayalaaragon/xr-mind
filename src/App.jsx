import { useState, useEffect } from "react"
import PeppersGhost from "./PeppersGhost"

export default function App() {
  const [exploded, setExploded] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [showInstructions, setShowInstructions] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowInstructions(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setFullscreen(true)
    } else {
      document.exitFullscreen()
      setFullscreen(false)
    }
  }

  return (
    <div style={{
      width: "100vw", height: "100vh", background: "#000",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      userSelect: "none",
    }}>

      {/* Title */}
      {!fullscreen && (
        <div style={{ marginBottom: 16, textAlign: "center" }}>
          <div style={{ color: "#4488ff", fontSize: 22, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}>
            XR Mind
          </div>
          <div style={{ color: "#445566", fontSize: 12, letterSpacing: 2, marginTop: 4 }}>
            Pepper's Ghost Holographic Display
          </div>
        </div>
      )}

      {/* Ghost display */}
      <div
        onClick={() => setExploded(e => !e)}
        style={{ cursor: "pointer", position: "relative" }}
      >
        <PeppersGhost exploded={exploded} fullscreen={fullscreen} />

        {/* Center divider lines (pyramid alignment guides) */}
        <div style={{
          position: "absolute", top: 0, left: "50%",
          width: 1, height: "100%",
          background: "rgba(68,136,255,0.15)",
          pointerEvents: "none",
          transform: "translateX(-50%)",
        }} />
        <div style={{
          position: "absolute", left: 0, top: "50%",
          height: 1, width: "100%",
          background: "rgba(68,136,255,0.15)",
          pointerEvents: "none",
          transform: "translateY(-50%)",
        }} />

        {/* Tap hint */}
        {showInstructions && (
          <div style={{
            position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)",
            color: "rgba(68,136,255,0.7)", fontSize: 11, letterSpacing: 1,
            whiteSpace: "nowrap", pointerEvents: "none",
          }}>
            TAP TO REVEAL HARDWARE
          </div>
        )}
      </div>

      {/* Controls */}
      {!fullscreen && (
        <div style={{ marginTop: 20, display: "flex", gap: 12 }}>
          <button
            onClick={() => setExploded(e => !e)}
            style={{
              background: "transparent",
              border: `1px solid ${exploded ? "#ff6ec7" : "#4488ff"}`,
              color: exploded ? "#ff6ec7" : "#4488ff",
              padding: "8px 20px", borderRadius: 4,
              fontSize: 12, letterSpacing: 2, cursor: "pointer",
              textTransform: "uppercase", transition: "all 0.3s",
            }}
          >
            {exploded ? "← Neural Net" : "Explode →"}
          </button>
          <button
            onClick={toggleFullscreen}
            style={{
              background: "transparent",
              border: "1px solid #334455",
              color: "#667788",
              padding: "8px 20px", borderRadius: 4,
              fontSize: 12, letterSpacing: 2, cursor: "pointer",
              textTransform: "uppercase",
            }}
          >
            Fullscreen
          </button>
        </div>
      )}

      {/* Hardware labels (shown when exploded) */}
      {exploded && !fullscreen && (
        <div style={{
          marginTop: 16,
          display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center",
          maxWidth: 400,
        }}>
          {[
            { label: "Display", color: "#00f5ff" },
            { label: "Sensors", color: "#ff6ec7" },
            { label: "Compute", color: "#a78bfa" },
            { label: "Camera",  color: "#34d399" },
            { label: "Battery", color: "#fbbf24" },
            { label: "IMU",     color: "#f87171" },
          ].map(({ label, color }) => (
            <span key={label} style={{
              fontSize: 11, letterSpacing: 1, padding: "3px 10px",
              border: `1px solid ${color}44`,
              borderRadius: 2, color, textTransform: "uppercase",
            }}>
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Build credit */}
      {!fullscreen && (
        <div style={{ position: "absolute", bottom: 12, color: "#223344", fontSize: 10, letterSpacing: 1 }}>
          KEVIN AYALA · XR PORTFOLIO · 2026
        </div>
      )}
    </div>
  )
}
