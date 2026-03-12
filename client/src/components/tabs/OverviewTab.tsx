import type { MacroData, MacroIndicator } from "@shared/schema";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

interface OverviewTabProps {
  data: MacroData;
}

export function OverviewTab({ data }: OverviewTabProps) {
  return (
    <div className="fade-in space-y-3">
      {/* KPI Cards row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
        {data.indicators.map((ind) => (
          <IndicatorCard key={ind.key} indicator={ind} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* SPY chart */}
        <ChartCard
          title="S&P 500 (SPY) — 1 Ano"
          data={data.spySeries}
          color="hsl(210,90%,60%)"
          formatY={(v) => `$${v}`}
        />

        {/* Yield 10Y chart */}
        <ChartCard
          title="Yield Tesouro 10A — 6 Meses"
          data={data.yieldSeries}
          color="hsl(38,92%,50%)"
          formatY={(v) => `${v}%`}
        />
      </div>

      {/* Regime summary */}
      <div
        className="rounded border p-4"
        style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="mono text-[10px] tracking-widest" style={{ color: "hsl(var(--text-dim))" }}>
            REGIME MACRO ATUAL
          </div>
          <span
            className="mono text-[10px] px-2 py-0.5 rounded"
            style={{ background: "hsl(38 92% 50% / 0.12)", color: "hsl(var(--amber))", border: "1px solid hsl(38 92% 50% / 0.25)" }}
          >
            {data.regime.label}
          </span>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: "hsl(var(--text))" }}>
          {data.regime.summary}
        </p>
      </div>

      {/* Indicator detail cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        {data.indicators.filter(i => i.commentary).map((ind) => (
          <IndicatorDetail key={ind.key} indicator={ind} />
        ))}
      </div>
    </div>
  );
}

function IndicatorCard({ indicator: ind }: { indicator: MacroIndicator }) {
  const colorClass =
    ind.color === "green" ? "text-green" :
    ind.color === "red" ? "text-red" :
    ind.color === "amber" ? "text-amber" :
    "";
  const dirIcon = ind.direction === "up" ? "▲" : ind.direction === "down" ? "▼" : "●";
  const dirColor = ind.direction === "up" ? "text-green" : ind.direction === "down" ? "text-red" : "text-dim";

  return (
    <div
      className="rounded border p-3 space-y-1 cursor-default hover:border-[hsl(var(--blue))] transition-colors"
      style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
      data-testid={`card-indicator-${ind.key}`}
    >
      <div className="mono text-[9px] tracking-wider truncate" style={{ color: "hsl(var(--text-muted))" }}>
        {ind.label.toUpperCase()}
      </div>
      <div className={`mono text-base font-bold ${colorClass}`}>{ind.value}</div>
      {ind.change && (
        <div className={`mono text-[10px] flex items-center gap-1 ${dirColor}`}>
          <span>{dirIcon}</span>
          <span>{ind.change}</span>
        </div>
      )}
      <div className="mono text-[9px]" style={{ color: "hsl(var(--text-muted))" }}>
        {ind.period}
      </div>
    </div>
  );
}

function IndicatorDetail({ indicator: ind }: { indicator: MacroIndicator }) {
  const borderAccent =
    ind.color === "green" ? "hsl(142,70%,45%)" :
    ind.color === "red" ? "hsl(0,72%,55%)" :
    ind.color === "amber" ? "hsl(38,92%,50%)" :
    "hsl(var(--border))";

  return (
    <div
      className="rounded border-l-2 border p-3 space-y-1"
      style={{
        background: "hsl(var(--surface))",
        borderColor: "hsl(var(--border))",
        borderLeftColor: borderAccent,
      }}
    >
      <div className="flex items-center justify-between">
        <div className="mono text-[10px] font-semibold" style={{ color: "hsl(var(--text))" }}>
          {ind.label}
        </div>
        <div className="mono text-[10px]" style={{ color: "hsl(var(--text-muted))" }}>
          {ind.source}
        </div>
      </div>
      <p className="text-xs leading-relaxed" style={{ color: "hsl(var(--text-dim))" }}>
        {ind.commentary}
      </p>
    </div>
  );
}

function ChartCard({
  title, data, color, formatY,
}: {
  title: string;
  data: { date: string; value: number }[];
  color: string;
  formatY: (v: number) => string;
}) {
  if (!data.length) return null;
  // Format dates to short form
  const formatted = data.map(d => ({ ...d, label: d.date.slice(5) }));

  return (
    <div
      className="rounded border p-3"
      style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
    >
      <div className="mono text-[10px] tracking-wider mb-3" style={{ color: "hsl(var(--text-dim))" }}>
        {title.toUpperCase()}
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={formatted} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="hsl(220,10%,18%)" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9, fill: "hsl(220,10%,40%)", fontFamily: "JetBrains Mono" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 9, fill: "hsl(220,10%,40%)", fontFamily: "JetBrains Mono" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatY}
            width={44}
          />
          <Tooltip
            contentStyle={{
              background: "hsl(220,13%,12%)",
              border: "1px solid hsl(220,10%,22%)",
              borderRadius: "4px",
              fontSize: "11px",
              fontFamily: "JetBrains Mono",
              color: "hsl(210,20%,88%)",
            }}
            formatter={(v: number) => [formatY(v), ""]}
            labelStyle={{ color: "hsl(220,10%,52%)" }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 3, fill: color }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
