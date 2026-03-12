/**
 * Data fetcher — gathers real macro data from free public APIs
 * Sources: Yahoo Finance v8 chart, Stooq, open APIs
 */
import axios from "axios";
import { MacroData, MarketAsset, YieldPoint, TimeSeriesPoint, MacroIndicator } from "@shared/schema";
import { generateAnalysis } from "./analyst";

const YF_CHART = "https://query2.finance.yahoo.com/v8/finance/chart";

// Fetch a single quote via Yahoo Finance v8 chart (no auth needed)
async function yfPrice(symbol: string): Promise<{ price: number; change: number; changePct: number } | null> {
  try {
    const r = await axios.get(`${YF_CHART}/${encodeURIComponent(symbol)}`, {
      params: { range: "5d", interval: "1d", includePrePost: false },
      headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" },
      timeout: 8000,
    });
    const result = r.data?.chart?.result?.[0];
    if (!result) return null;
    const meta = result.meta;
    const price = meta.regularMarketPrice ?? meta.previousClose;
    const prevClose = meta.previousClose ?? meta.chartPreviousClose;
    const change = price - prevClose;
    const changePct = (change / prevClose) * 100;
    return { price, change, changePct };
  } catch (e: any) {
    console.warn(`[YF] ${symbol}: ${e?.message}`);
    return null;
  }
}

// Fetch historical series via Yahoo Finance v8 chart
async function yfHistory(symbol: string, range: string, interval: string): Promise<TimeSeriesPoint[]> {
  try {
    const r = await axios.get(`${YF_CHART}/${encodeURIComponent(symbol)}`, {
      params: { range, interval, includePrePost: false },
      headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" },
      timeout: 10000,
    });
    const chart = r.data?.chart?.result?.[0];
    if (!chart) return [];
    const timestamps: number[] = chart.timestamp || [];
    const closes: number[] = chart.indicators?.quote?.[0]?.close || [];
    return timestamps.map((ts, i) => ({
      date: new Date(ts * 1000).toISOString().slice(0, 10),
      value: closes[i] ? parseFloat(closes[i].toFixed(2)) : null as any,
    })).filter(p => p.value !== null && !isNaN(p.value));
  } catch (e: any) {
    console.warn(`[YF history] ${symbol}: ${e?.message}`);
    return [];
  }
}

// Treasury yield symbols on Yahoo Finance
const YIELD_SYMBOLS: { maturity: string; symbol: string }[] = [
  { maturity: "3M", symbol: "^IRX" },
  { maturity: "2A", symbol: "^UST2Y" },
  { maturity: "5A", symbol: "^FVX" },
  { maturity: "10A", symbol: "^TNX" },
  { maturity: "30A", symbol: "^TYX" },
];

// Fallback yield data when API unavailable
const FALLBACK_YIELDS: YieldPoint[] = [
  { maturity: "3M", current: 4.32, w1ago: 4.35, m1ago: 4.41 },
  { maturity: "2A", current: 3.99, w1ago: 4.05, m1ago: 4.18 },
  { maturity: "5A", current: 4.21, w1ago: 4.28, m1ago: 4.35 },
  { maturity: "10A", current: 4.55, w1ago: 4.62, m1ago: 4.71 },
  { maturity: "30A", current: 4.82, w1ago: 4.89, m1ago: 4.94 },
];

async function fetchYields(): Promise<YieldPoint[]> {
  const results: YieldPoint[] = [];
  for (const { maturity, symbol } of YIELD_SYMBOLS) {
    const hist = await yfHistory(symbol, "3mo", "1wk");
    if (hist.length >= 4) {
      const current = hist[hist.length - 1].value;
      const w1ago = hist[hist.length - 2]?.value ?? current;
      const m1ago = hist[hist.length - 4]?.value ?? current;
      results.push({ maturity, current, w1ago, m1ago });
    }
  }
  if (results.length < 3) {
    console.warn("[Yields] Using fallback data");
    return FALLBACK_YIELDS;
  }
  return results;
}

async function fetchYieldSeries(): Promise<TimeSeriesPoint[]> {
  return yfHistory("^TNX", "6mo", "1wk");
}

async function fetchSPY(): Promise<TimeSeriesPoint[]> {
  return yfHistory("SPY", "1y", "1wk");
}

const MARKET_ASSETS = [
  { symbol: "SPY", name: "S&P 500" },
  { symbol: "QQQ", name: "Nasdaq 100" },
  { symbol: "USO", name: "Petróleo Bruto" },
  { symbol: "HYG", name: "Obrig. High Yield" },
  { symbol: "GLD", name: "Ouro" },
  { symbol: "TLT", name: "Treas. 20A+" },
];

async function fetchMarketAssets(): Promise<MarketAsset[]> {
  const results = await Promise.all(
    MARKET_ASSETS.map(async ({ symbol, name }) => {
      const q = await yfPrice(symbol);
      return {
        symbol,
        name,
        price: q ? parseFloat(q.price.toFixed(2)) : 0,
        change: q ? parseFloat(q.change.toFixed(2)) : 0,
        changePct: q ? parseFloat(q.changePct.toFixed(2)) : 0,
      };
    })
  );
  return results;
}

async function buildIndicators(marketAssets: MarketAsset[], yields: YieldPoint[]): Promise<MacroIndicator[]> {
  const spy = marketAssets.find(a => a.symbol === "SPY");
  const gld = marketAssets.find(a => a.symbol === "GLD");
  const hyg = marketAssets.find(a => a.symbol === "HYG");
  const oil = marketAssets.find(a => a.symbol === "USO");
  const y10 = yields.find(y => y.maturity === "10A");
  const y2 = yields.find(y => y.maturity === "2A");
  const spread = y10 && y2 ? parseFloat((y10.current - y2.current).toFixed(2)) : null;

  return [
    {
      key: "spy", label: "S&P 500 (SPY)",
      value: spy ? `$${spy.price}` : "N/D",
      change: spy ? `${spy.changePct >= 0 ? "+" : ""}${spy.changePct}%` : "",
      direction: spy ? (spy.changePct >= 0 ? "up" : "down") : "flat",
      source: "Yahoo Finance", period: "Hoje", commentary: "",
      color: spy ? (spy.changePct >= 0 ? "green" : "red") : "neutral",
    },
    {
      key: "yield10", label: "Yield Tesouro 10A",
      value: y10 ? `${y10.current}%` : "N/D",
      change: y10 ? `${(y10.current - y10.m1ago >= 0 ? "+" : "")}${(y10.current - y10.m1ago).toFixed(2)}% vs 1M` : "",
      direction: y10 ? (y10.current > y10.m1ago ? "up" : "down") : "flat",
      source: "Yahoo Finance / FRED", period: "Hoje", commentary: "",
      color: y10 ? (y10.current > 4.5 ? "red" : y10.current > 4.0 ? "amber" : "green") : "neutral",
    },
    {
      key: "spread2_10", label: "Spread 2A–10A",
      value: spread !== null ? `${spread >= 0 ? "+" : ""}${spread}pb` : "N/D",
      direction: spread !== null ? (spread >= 0 ? "up" : "down") : "flat",
      source: "Yahoo Finance", period: "Hoje", commentary: "",
      color: spread !== null ? (spread < 0 ? "red" : spread < 0.3 ? "amber" : "green") : "neutral",
    },
    {
      key: "gld", label: "Ouro (GLD)",
      value: gld ? `$${gld.price}` : "N/D",
      change: gld ? `${gld.changePct >= 0 ? "+" : ""}${gld.changePct}%` : "",
      direction: gld ? (gld.changePct >= 0 ? "up" : "down") : "flat",
      source: "Yahoo Finance", period: "Hoje", commentary: "",
      color: gld ? (gld.changePct >= 0 ? "green" : "amber") : "neutral",
    },
    {
      key: "hyg", label: "HY Credit (HYG)",
      value: hyg ? `$${hyg.price}` : "N/D",
      change: hyg ? `${hyg.changePct >= 0 ? "+" : ""}${hyg.changePct}%` : "",
      direction: hyg ? (hyg.changePct >= 0 ? "up" : "down") : "flat",
      source: "Yahoo Finance", period: "Hoje", commentary: "",
      color: hyg ? (hyg.price > 79 ? "green" : hyg.price > 76 ? "amber" : "red") : "neutral",
    },
    {
      key: "oil", label: "Petróleo (USO)",
      value: oil ? `$${oil.price}` : "N/D",
      change: oil ? `${oil.changePct >= 0 ? "+" : ""}${oil.changePct}%` : "",
      direction: oil ? (oil.changePct >= 0 ? "up" : "down") : "flat",
      source: "Yahoo Finance", period: "Hoje", commentary: "",
      color: oil ? (oil.changePct <= -1 ? "green" : oil.changePct >= 1 ? "red" : "amber") : "neutral",
    },
  ];
}

export async function fetchAllData(): Promise<MacroData> {
  console.log("[Fetcher] Iniciando recolha de dados...");

  const [marketAssets, yields, yieldSeries, spySeries] = await Promise.all([
    fetchMarketAssets(),
    fetchYields(),
    fetchYieldSeries(),
    fetchSPY(),
  ]);

  const indicators = await buildIndicators(marketAssets, yields);

  let analysis: Awaited<ReturnType<typeof generateAnalysis>>;
  try {
    analysis = await generateAnalysis({ marketAssets, yields, indicators });
  } catch (e) {
    console.error("[Fetcher] Erro na análise IA:", e);
    analysis = {
      indicatorCommentary: {},
      regime: { label: "ANÁLISE INDISPONÍVEL", summary: "Não foi possível gerar a análise automática.", bullets: [] },
      risks: [],
      opportunities: [],
    };
  }

  const enrichedIndicators = indicators.map(ind => ({
    ...ind,
    commentary: analysis.indicatorCommentary[ind.key] || "",
  }));

  const today = new Date();
  const generatedAt = today.toLocaleDateString("pt-PT", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  return {
    generatedAt,
    marketAssets,
    yields,
    yieldSeries,
    spySeries,
    indicators: enrichedIndicators,
    risks: analysis.risks,
    opportunities: analysis.opportunities,
    events: getUpcomingEvents(),
    regime: analysis.regime,
  };
}

function getUpcomingEvents(): { date: string; label: string }[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const events = [
    { day: new Date(year, month, 12), label: "Relatório IPC" },
    { day: new Date(year, month, 12), label: "Relatório IPP" },
    { day: new Date(year, month, 28), label: "Relatório PCE" },
    { day: new Date(year, month + 1, 7), label: "Taxa Desemprego" },
    { day: new Date(year, month + 1, 18), label: "Decisão Fed (FOMC)" },
    { day: new Date(year, month + 1, 8), label: "Atas FOMC" },
  ];

  return events
    .filter(e => e.day >= now)
    .sort((a, b) => a.day.getTime() - b.day.getTime())
    .slice(0, 6)
    .map(e => ({
      date: e.day.toLocaleDateString("pt-PT", { day: "numeric", month: "short" }),
      label: e.label,
    }));
}
