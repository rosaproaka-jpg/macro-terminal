import type { MacroData, YieldPoint } from "@shared/schema";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar,
} from "recharts";

export function RatesTab({ data }: { data: MacroData }) {
  const { yields, yieldSeries } = data;

  // Build curve chart data
  const curveData = yields.map(y => ({
    maturity: y.maturity,
    atual: y.current,
    "há 1M": y.m1ago,
  }));

  // Spread series derived from yieldSeries (10Y proxy)
  const spreadData = yieldSeries.slice(-20).map(p => ({
    date: p.date.slice(5),
    yield10: p.value,
  }));

  const y10 = yields.find(y => y.maturity === "10A");
  const y2 = yields.find(y => y.maturity === "2A");
  const y30 = yields.find(y => y.maturity === "30A");
  const y3m = yields.find(y => y.maturity === "3M");
  const spread2_10 = y10 && y2 ? (y10.current - y2.current).toFixed(2) : "N/D";
  const spread3m_10 = y10 && y3m ? (y10.current - y3m.current).toFixed(2) : "N/D";
  const isInverted = y10 && y2 && y10.current < y2.current;

  return (
    <div className="fade-in space-y-3">
      {/* Yield table */}
      <div
        className="rounded border p-4"
        style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
      >
        <div className="mono text-[10px] tracking-widest mb-3" style={{ color: "hsl(var(--text-dim))" }}>
          CURVA DE RENDIMENTOS — TESOURO EUA
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs mono">
            <thead>
              <tr style={{ color: "hsl(var(--text-muted))" }}>
                <th className="text-left py-1 pr-4">Maturidade</th>
                <th className="text-right py-1 pr-4">Atual</th>
                <th className="text-right py-1 pr-4">Há 1 Semana</th>
                <th className="text-right py-1 pr-4">Há 1 Mês</th>
                <th className="text-right py-1">Var. (1M)</th>
              </tr>
            </thead>
            <tbody>
              {yields.map((y) => {
                const chg = (y.current - y.m1ago).toFixed(2);
                const chgNum = parseFloat(chg);
                return (
                  <tr
                    key={y.maturity}
                    className="border-t"
                    style={{ borderColor: "hsl(var(--border))" }}
                  >
                    <td className="py-1.5 pr-4 font-medium" style={{ color: "hsl(var(--text))" }}>{y.maturity}</td>
                    <td className="text-right py-1.5 pr-4 text-blue">{y.current}%</td>
                    <td className="text-right py-1.5 pr-4" style={{ color: "hsl(var(--text-dim))" }}>{y.w1ago}%</td>
                    <td className="text-right py-1.5 pr-4" style={{ color: "hsl(var(--text-dim))" }}>{y.m1ago}%</td>
                    <td className={`text-right py-1.5 ${chgNum > 0 ? "text-red" : chgNum < 0 ? "text-green" : "text-dim"}`}>
                      {chgNum > 0 ? "+" : ""}{chg}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Spreads + curve signal */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {[
          {
            label: "Spread 2A–10A",
            value: `${parseFloat(spread2_10) >= 0 ? "+" : ""}${spread2_10}pb`,
            detail: isInverted ? "Curva INVERTIDA — sinal histórico de recessão" : "Curva inclinada positivamente",
            color: isInverted ? "text-red" : "text-green",
          },
          {
            label: "Spread 3M–10A",
            value: `${parseFloat(spread3m_10) >= 0 ? "+" : ""}${spread3m_10}pb`,
            detail: "Preditor de recessão de referência da Fed de NY",
            color: parseFloat(spread3m_10) < 0 ? "text-red" : "text-green",
          },
          {
            label: "Taxa FF vs 10A",
            value: y10 ? `${y10.current}% yield` : "N/D",
            detail: "Posição da yield longa vs política monetária",
            color: "text-amber",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded border p-3"
            style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
          >
            <div className="mono text-[9px] tracking-wider mb-1" style={{ color: "hsl(var(--text-muted))" }}>
              {item.label.toUpperCase()}
            </div>
            <div className={`mono text-lg font-bold ${item.color}`}>{item.value}</div>
            <p className="text-[10px] mt-1" style={{ color: "hsl(var(--text-dim))" }}>{item.detail}</p>
          </div>
        ))}
      </div>

      {/* Yield curve shape chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div
          className="rounded border p-3"
          style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
        >
          <div className="mono text-[10px] tracking-widest mb-3" style={{ color: "hsl(var(--text-dim))" }}>
            FORMA DA CURVA DE RENDIMENTOS
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={curveData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="hsl(220,10%,18%)" />
              <XAxis dataKey="maturity" tick={{ fontSize: 9, fill: "hsl(220,10%,40%)", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9, fill: "hsl(220,10%,40%)", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} width={36} />
              <Tooltip
                contentStyle={{ background: "hsl(220,13%,12%)", border: "1px solid hsl(220,10%,22%)", borderRadius: 4, fontSize: 11, fontFamily: "JetBrains Mono", color: "hsl(210,20%,88%)" }}
                formatter={(v: number) => [`${v}%`, ""]}
              />
              <Line type="monotone" dataKey="atual" stroke="hsl(210,90%,60%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(210,90%,60%)" }} name="Atual" />
              <Line type="monotone" dataKey="há 1M" stroke="hsl(38,92%,50%)" strokeWidth={1} strokeDasharray="4 2" dot={false} name="Há 1M" />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 rounded" style={{ background: "hsl(210,90%,60%)" }} />
              <span className="mono text-[9px]" style={{ color: "hsl(var(--text-dim))" }}>Atual</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 rounded border-dashed" style={{ borderTop: "1px dashed hsl(38,92%,50%)" }} />
              <span className="mono text-[9px]" style={{ color: "hsl(var(--text-dim))" }}>Há 1 Mês</span>
            </div>
          </div>
        </div>

        {/* 10Y time series */}
        <div
          className="rounded border p-3"
          style={{ background: "hsl(var(--surface))", borderColor: "hsl(var(--border))" }}
        >
          <div className="mono text-[10px] tracking-widest mb-3" style={{ color: "hsl(var(--text-dim))" }}>
            YIELD 10A — SÉRIE TEMPORAL (6M)
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={spreadData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="hsl(220,10%,18%)" />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: "hsl(220,10%,40%)", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: "hsl(220,10%,40%)", fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} width={36} />
              <Tooltip
                contentStyle={{ background: "hsl(220,13%,12%)", border: "1px solid hsl(220,10%,22%)", borderRadius: 4, fontSize: 11, fontFamily: "JetBrains Mono", color: "hsl(210,20%,88%)" }}
                formatter={(v: number) => [`${v}%`, "Yield 10A"]}
              />
              <Line type="monotone" dataKey="yield10" stroke="hsl(38,92%,50%)" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
