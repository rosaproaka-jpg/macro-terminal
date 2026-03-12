export function LoadingScreen() {
  return (
    <div
      className="flex items-center justify-center h-screen"
      style={{ background: "hsl(var(--bg))", color: "hsl(var(--text))" }}
    >
      <div className="text-center space-y-4">
        <svg width="48" height="48" viewBox="0 0 28 28" fill="none" className="mx-auto">
          <rect x="1" y="1" width="26" height="26" rx="4" stroke="hsl(210,90%,60%)" strokeWidth="1.5"/>
          <rect x="5" y="7" width="10" height="2" rx="1" fill="hsl(210,90%,60%)"/>
          <rect x="5" y="12" width="14" height="1.5" rx="0.75" fill="hsl(210,90%,60%)" opacity="0.6"/>
          <rect x="5" y="16" width="12" height="1.5" rx="0.75" fill="hsl(210,90%,60%)" opacity="0.4"/>
          <rect x="5" y="20" width="8" height="1.5" rx="0.75" fill="hsl(210,90%,60%)" opacity="0.25"/>
          <polyline points="17,18 20,13 23,15" stroke="hsl(142,70%,45%)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
        </svg>
        <div>
          <div className="mono text-sm tracking-widest" style={{ color: "hsl(var(--text))" }}>TERMINAL MACRO</div>
          <div className="mono text-[10px] mt-1" style={{ color: "hsl(var(--text-dim))" }}>
            A recolher dados em tempo real...
          </div>
          <div className="mono text-[9px] mt-1" style={{ color: "hsl(var(--text-muted))" }}>
            FRED · BLS · BEA · Yahoo Finance · IA
          </div>
        </div>
        {/* Loading bars */}
        <div className="space-y-1.5 w-48 mx-auto">
          {[100, 75, 85, 60].map((w, i) => (
            <div key={i} className="h-1 rounded" style={{ background: "hsl(var(--surface-2))" }}>
              <div
                className="h-1 rounded"
                style={{
                  width: `${w}%`,
                  background: "hsl(var(--blue))",
                  animation: `pulse-dot ${1 + i * 0.2}s ease-in-out infinite`,
                  opacity: 0.6,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
