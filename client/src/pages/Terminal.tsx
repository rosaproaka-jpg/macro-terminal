import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { MacroData, MacroIndicator, RiskItem } from "@shared/schema";
import { TickerBar } from "@/components/TickerBar";
import { Header } from "@/components/Header";
import { TabNav } from "@/components/TabNav";
import { OverviewTab } from "@/components/tabs/OverviewTab";
import { RatesTab } from "@/components/tabs/RatesTab";
import { SentimentTab } from "@/components/tabs/SentimentTab";
import { LoadingScreen } from "@/components/LoadingScreen";

export type TabKey = "visao-geral" | "taxas" | "mercados" | "risco";

export default function Terminal() {
  const [activeTab, setActiveTab] = useState<TabKey>("visao-geral");

  const { data, isLoading, isError, refetch } = useQuery<MacroData>({
    queryKey: ["/api/macro"],
    refetchInterval: 5 * 60 * 1000, // refetch every 5min in foreground
    staleTime: 60 * 1000,
  });

  if (isLoading) return <LoadingScreen />;

  if (isError || !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-[hsl(var(--bg))] text-[hsl(var(--text))]">
        <div className="text-center space-y-3">
          <div className="mono text-red-400 text-sm tracking-wider">ERRO DE LIGAÇÃO</div>
          <p className="text-dim text-xs">Não foi possível obter os dados. Tenta novamente.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-[hsl(var(--surface-2))] border border-[hsl(var(--border))] text-xs mono rounded hover:border-[hsl(var(--blue))] transition-colors"
          >
            TENTAR NOVAMENTE
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{ background: "hsl(var(--bg))", color: "hsl(var(--text))" }}
    >
      {/* Top ticker */}
      <TickerBar assets={data.marketAssets} />

      {/* Header */}
      <Header generatedAt={data.generatedAt} regime={data.regime.label} onRefresh={() => refetch()} />

      {/* Tab navigation */}
      <TabNav activeTab={activeTab} onChange={setActiveTab} />

      {/* Main content */}
      <main className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-3">
        {activeTab === "visao-geral" && <OverviewTab data={data} />}
        {activeTab === "taxas" && <RatesTab data={data} />}
        {activeTab === "mercados" && <SentimentTab data={data} />}
        {activeTab === "risco" && <RiskTab data={data} />}
      </main>
    </div>
  );
}

// Risk tab — inline for simplicity
function RiskTab({ data }: { data: MacroData }) {
  return (
    <div className="fade-in space-y-3">
      {/* Regime summary */}
      <div className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
        <div className="mono text-[10px] text-[hsl(var(--text-dim))] tracking-widest uppercase mb-1">Regime Macro</div>
        <div className="mono text-[hsl(var(--amber))] text-sm font-bold mb-2">{data.regime.label}</div>
        <p className="text-[hsl(var(--text))] text-xs leading-relaxed mb-3">{data.regime.summary}</p>
        <div className="space-y-1">
          {data.regime.bullets.map((b, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-[hsl(var(--text-dim))]">
              <span className="text-[hsl(var(--amber))] mt-0.5">›</span>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Risks */}
        <div className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="mono text-[10px] text-[hsl(var(--text-dim))] tracking-widest uppercase mb-3">Principais Riscos</div>
          <div className="space-y-3">
            {data.risks.map((r, i) => (
              <RiskCard key={i} item={r} type="risk" />
            ))}
          </div>
        </div>

        {/* Opportunities */}
        <div className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="mono text-[10px] text-[hsl(var(--text-dim))] tracking-widest uppercase mb-3">Oportunidades</div>
          <div className="space-y-3">
            {data.opportunities.map((o, i) => (
              <RiskCard key={i} item={o} type="opportunity" />
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming events */}
      <div className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
        <div className="mono text-[10px] text-[hsl(var(--text-dim))] tracking-widest uppercase mb-3">Próximos Eventos</div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {data.events.map((e, i) => (
            <div key={i} className="flex items-center gap-2 p-2 rounded bg-[hsl(var(--surface-2))] border border-[hsl(var(--border))]">
              <span className="mono text-[hsl(var(--blue))] text-xs font-medium min-w-[48px]">{e.date}</span>
              <span className="text-xs text-[hsl(var(--text))]">{e.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RiskCard({ item, type }: { item: RiskItem; type: "risk" | "opportunity" }) {
  const levelClass = item.level === "high" ? "badge-high" : item.level === "medium" ? "badge-medium" : "badge-low";
  const levelLabel = item.level === "high" ? "ALTO" : item.level === "medium" ? "MÉDIO" : "BAIXO";
  const icon = type === "risk" ? "▲" : "●";
  const iconColor = type === "risk" ? "text-red" : "text-green";
  return (
    <div className="flex items-start gap-2">
      <span className={`${iconColor} text-xs mt-0.5`}>{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-medium text-[hsl(var(--text))]">{item.label}</span>
          <span className={`mono text-[9px] px-1.5 py-0.5 rounded-sm ${levelClass}`}>{levelLabel}</span>
        </div>
        <p className="text-xs text-[hsl(var(--text-dim))]">{item.detail}</p>
      </div>
    </div>
  );
}
