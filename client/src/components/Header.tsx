interface HeaderProps {
  generatedAt: string;
  regime: string;
  onRefresh: () => void;
}

export function Header({ generatedAt, regime, onRefresh }: HeaderProps) {
  return (
    <div
      className="flex items-center justify-between px-4 py-2 border-b"
      style={{ background: "hsl(var(--header-bg))", borderColor: "hsl(var(--border))" }}
    >
      {/* Logo + title */}
      <div className="flex items-center gap-3">
        {/* SVG logo mark */}
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-label="Terminal Macro">
          <rect x="1" y="1" width="26" height="26" rx="4" stroke="hsl(210,90%,60%)" strokeWidth="1.5"/>
          <rect x="5" y="7" width="10" height="2" rx="1" fill="hsl(210,90%,60%)"/>
          <rect x="5" y="12" width="14" height="1.5" rx="0.75" fill="hsl(210,90%,60%)" opacity="0.6"/>
          <rect x="5" y="16" width="12" height="1.5" rx="0.75" fill="hsl(210,90%,60%)" opacity="0.4"/>
          <rect x="5" y="20" width="8" height="1.5" rx="0.75" fill="hsl(210,90%,60%)" opacity="0.25"/>
          <polyline points="17,18 20,13 23,15" stroke="hsl(142,70%,45%)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
        </svg>
        <div>
          <div className="mono font-bold text-sm tracking-widest" style={{ color: "hsl(var(--text))" }}>
            TERMINAL MACRO
          </div>
          <div className="mono text-[9px] tracking-wider" style={{ color: "hsl(var(--text-muted))" }}>
            FRED / BLS / BEA / ISM / YAHOO FINANCE
          </div>
        </div>
      </div>

      {/* Regime badge */}
      <div className="hidden md:flex items-center gap-2">
        <span
          className="mono text-[10px] tracking-widest px-2 py-1 rounded"
          style={{
            background: "hsl(38 92% 50% / 0.12)",
            color: "hsl(var(--amber))",
            border: "1px solid hsl(38 92% 50% / 0.25)",
          }}
        >
          {regime}
        </span>
      </div>

      {/* Right: date + refresh */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:block text-right">
          <div className="mono text-[10px]" style={{ color: "hsl(var(--text-dim))" }}>
            {generatedAt}
          </div>
          <div className="flex items-center justify-end gap-1">
            <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
            <span className="mono text-[9px]" style={{ color: "hsl(var(--text-muted))" }}>AO VIVO</span>
          </div>
        </div>
        <button
          onClick={onRefresh}
          title="Atualizar dados"
          className="mono text-[10px] px-2 py-1 rounded border transition-colors hover:border-[hsl(var(--blue))] hover:text-[hsl(var(--blue))]"
          style={{ borderColor: "hsl(var(--border))", color: "hsl(var(--text-dim))" }}
          data-testid="button-refresh"
        >
          ↻ ATUALIZAR
        </button>
      </div>
    </div>
  );
}
