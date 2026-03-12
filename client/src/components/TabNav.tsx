import type { TabKey } from "@/pages/Terminal";

const TABS: { key: TabKey; label: string; shortcut: string }[] = [
  { key: "visao-geral", label: "VISÃO GERAL", shortcut: "1" },
  { key: "taxas", label: "TAXAS & CURVA", shortcut: "2" },
  { key: "mercados", label: "MERCADOS", shortcut: "3" },
  { key: "risco", label: "RISCO & REGIME", shortcut: "4" },
];

interface TabNavProps {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
}

export function TabNav({ activeTab, onChange }: TabNavProps) {
  return (
    <div
      className="flex items-center border-b px-3 gap-1"
      style={{ background: "hsl(var(--header-bg))", borderColor: "hsl(var(--border))" }}
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            data-testid={`tab-${tab.key}`}
            className="mono text-[10px] tracking-wider px-3 py-2 border-b-2 transition-colors"
            style={{
              borderBottomColor: isActive ? "hsl(var(--tab-active))" : "transparent",
              color: isActive ? "hsl(var(--tab-active))" : "hsl(var(--text-dim))",
              background: "transparent",
            }}
          >
            <span className="hidden sm:inline">[{tab.shortcut}] </span>
            {tab.label}
          </button>
        );
      })}
      <div className="ml-auto mono text-[9px] text-[hsl(var(--text-muted))] hidden md:block pb-1">
        TECLAS [1-4] PARA NAVEGAR
      </div>
    </div>
  );
}
