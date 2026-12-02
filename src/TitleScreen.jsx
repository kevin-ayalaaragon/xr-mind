export default function TitleScreen({ onEnter }) {
  return (
    <div style={{
      width: "100vw", height: "100vh", background: "#000",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: 0, opacity: 0.04,
        backgroundImage: "linear-gradient(rgba(0,200,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,255,1) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        animation: "fadeIn 1s 0.5s both",
      }} />
      {["tl","tr","bl","br"].map(c => (
        <div key={c} style={{
          position: "absolute",
          top: c.startsWith("t") ? 24 : "auto", bottom: c.startsWith("b") ? 24 : "auto",
          left: c.endsWith("l") ? 24 : "auto", right: c.endsWith("r") ? 24 : "auto",
          width: 24, height: 24,
          borderTop: c.startsWith("t") ? "1px solid rgba(0,200,255,0.4)" : "none",
          borderBottom: c.startsWith("b") ? "1px solid rgba(0,200,255,0.4)" : "none",
          borderLeft: c.endsWith("l") ? "1px solid rgba(0,200,255,0.4)" : "none",
          borderRight: c.endsWith("r") ? "1px solid rgba(0,200,255,0.4)" : "none",
          animation: "fadeIn 0.4s 0.8s both",
        }} />
      ))}

      <div style={{ textAlign: "center", animation: "riseIn 1s 1.2s cubic-bezier(0.16,1,0.3,1) both" }}>
        <div style={{ fontSize: 48, fontWeight: 700, letterSpacing: 10, color: "#fff", textTransform: "uppercase", lineHeight: 1 }}>
          HOLO<span style={{ color: "rgba(0,200,255,0.9)" }}>GRAM</span>
        </div>
        <div style={{ fontSize: 11, letterSpacing: 4, color: "rgba(0,200,255,0.5)", marginTop: 10, textTransform: "uppercase" }}>
          Pepper's Ghost Display System
        </div>
        <div style={{ width: 0, height: 1, background: "linear-gradient(90deg, transparent, rgba(0,200,255,0.6), transparent)", margin: "18px auto", animation: "expandLine 0.8s 2s both" }} />
        <div style={{ fontSize: 11, letterSpacing: 3, color: "rgba(255,255,255,0.25)", textTransform: "uppercase", animation: "fadeIn 0.8s 2.4s both" }}>
          {SCENES_COUNT} Scenes · Swipe to explore
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 20, animation: "fadeIn 0.8s 2.8s both" }}>
          {Array.from({ length: SCENES_COUNT }).map((_, i) => (
            <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: i === 0 ? "rgba(0,200,255,0.9)" : "rgba(0,200,255,0.2)", border: "1px solid rgba(0,200,255,0.4)" }} />
          ))}
        </div>
        <div onClick={onEnter} style={{ marginTop: 32, fontSize: 11, letterSpacing: 3, color: "rgba(0,200,255,0.5)", textTransform: "uppercase", cursor: "pointer", animation: "pulse 2s 3.2s infinite" }}>
          Tap to begin
        </div>
      </div>

      {/* Watermark */}
      <div style={{
        position: "absolute", bottom: 20,
        fontSize: 10, letterSpacing: 4, color: "rgba(255,255,255,0.12)",
        textTransform: "uppercase", fontWeight: 400,
        animation: "fadeIn 1s 3.5s both",
      }}>
        K E V I N &nbsp; A Y A L A &nbsp; A R A G O N &nbsp; · &nbsp; 2026
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes riseIn { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes expandLine { from { width: 0 } to { width: 200px } }
        @keyframes pulse { 0%,100% { opacity: 0.4 } 50% { opacity: 1 } }
      `}</style>
    </div>
  )
}

const SCENES_COUNT = 7 // XR Mind, Astrophage, Arc Reactor, Nano Suit, Rocky, Charmander, Shrine
