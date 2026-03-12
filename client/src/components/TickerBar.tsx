import type { MarketAsset } from "@shared/schema";

export function TickerBar({ assets }: { assets: MarketAsset[] }) {
  const items = [...assets, ...assets]; // duplicate for infinite scroll effect
  return (
    <div
      className="overflow-hidden border-b"
      style={{
        background: "hsl(var(--header-bg))",
        borderColor: "hsl(var(--border))",
        height: "28px",
      }}
    >
      <div className="ticker-track flex items-center h-full" style={{ width: "max-content" }}>
        {items.map((a, i) => (
          <div key={i} className="flex items-center gap-2 px-4 border-r h-full" style={{ borderColor: "hsl(var(--border))" }}>
            <span className="mono text-[11px] font-semibold" style={{ color: "hsl(var(--text-dim))" }}>
              {a.symbol}
            </span>
            <span className="mono text-[11px]">${a.price.toFixed(2)}</span>
            <span
              className={`mono text-[11px] ${a.changePct >= 0 ? "text-green" : "text-red"}`}
            >
              {a.changePct >= 0 ? "▲" : "▼"} {Math.abs(a.changePct).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
