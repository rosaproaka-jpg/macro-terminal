import type { MacroData } from "@shared/schema";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  ReferenceLine,
} from "recharts";

export function SentimentTab({ data }: { data: MacroData }) {
  const spy = data.marketAssets.find(a => a.symbol === "SPY");
  const gld = data.marketAssets.find(a => a.symbol === "GLD");
  const hyg = data.marketAssets.find(a => a.symbol === "HYG");
  const oil = data.marketAssets.find(a => a.symbol === "USO");
  const tlt = data.marketAssets.find(a => a.symbol === "TLT");

  const spyInd = data.indicators.find(i => i.key === "spy");
  const gldInd = data.indicators.find(i => i.key === "gld");
  const hygInd = data.indicators.find(i => i.key === "hyg");
  const oilInd = data.indicators.find(i => i.key === "oil");

  // SPY 1y chart
  const spyChart = data.spySeries.map(p => ({ date: p.date.slice(5), value: p.value }));

  const assets = [
    { name: "S&P 500 (SPY)", symbol: "SPY", asset: spy, ind: spyInd },
    { name: "Ouro (GLD)", symbol: "GLD", asset: gld, ind: gldInd },
    { name: "High Yield (HYG)", symbol: "HYG", asset: hyg, ind: hygInd },
    { name: "Petróleo (USO)", symbol: "USO", asset: oil, ind: oilInd },
  ];

  return (
    <div className="fade-in space-y-3">
      {/* Asset cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
        {assets.map(({ name, symbol, asset, ind }) => (
          <AssetCard key={symbol} name={name} symbol={symbol} asset={asset} ind={ind} />
        ))}
      </div>

      {/* SPY chart */}
      <div
        className="rounded border p-3"
        style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
      >
        <div className="mono text-[10px] tracking-widest mb-3" style={{ color: "hsl(var(--text-dim))" }}>
          S&P 500 (SPY) — 1 ANO
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={spyChart} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="hsl(220,10%,18%)" />
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: "hsl(220,10%,40%)", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 9, fill: "hsl(220,10%,40%)", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} width={48} />
            <Tooltip
              contentStyle={{ background: "hsl(220,13%,12%)", border: "1px solid hsl(220,10%,22%)", borderRadius: 4, fontSize: 11, fontFamily: "JetBrains Mono", color: "hsl(210,20%,88%)" }}
              formatter={(v: number) => [`$${v.toFixed(2)}`, "SPY"]}
            />
            <Line type="monotone" dataKey="value" stroke="hsl(210,90%,60%)" strokeWidth={2} dot={false} activeDot={{ r: 3, fill: "hsl(210,90%,60%)" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Commentary grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {assets.filter(a => a.ind?.commentary).map(({ name, symbol, ind }) => (
          <div
            key={symbol}
            className="rounded border p-3"
            style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
          >
            <div className="mono text-[10px] font-semibold mb-1" style={{ color: "hsl(var(--text))" }}>{name}</div>
            <p className="text-xs leading-relaxed" style={{ color: "hsl(var(--text-dim))" }}>
              {ind?.commentary}
            </p>
            <div className="mono text-[9px] mt-1" style={{ color: "hsl(var(--text-muted))" }}>{ind?.source}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AssetCard({ name, symbol, asset, ind }: any) {
  if (!asset) return null;
  const isUp = asset.changePct >= 0;
  return (
    <div
      className="rounded border p-3"
      style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
      data-testid={`card-asset-${symbol}`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="mono text-[9px] font-semibold" style={{ color: "hsl(var(--text-muted))" }}>{symbol}</span>
        <span className={`mono text-[10px] ${isUp ? "text-green" : "text-red"}`}>
          {isUp ? "▲" : "▼"} {Math.abs(asset.changePct).toFixed(2)}%
        </span>
      </div>
      <div className="mono text-lg font-bold" style={{ color: "hsl(var(--text))" }}>
        ${asset.price.toFixed(2)}
      </div>
      <div className="text-[10px] mt-0.5 truncate" style={{ color: "hsl(var(--text-dim))" }}>{name}</div>
    </div>
  );
}
