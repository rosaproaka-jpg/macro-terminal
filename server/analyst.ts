/**
 * AI Analyst — uses Claude to generate Portuguese commentary
 * for each macro indicator and produce a regime summary
 */
import Anthropic from "@anthropic-ai/sdk";
import { MacroData, MacroIndicator, MarketAsset, YieldPoint, RiskItem } from "@shared/schema";

const client = new Anthropic();

interface AnalystInput {
  marketAssets: MarketAsset[];
  yields: YieldPoint[];
  indicators: MacroIndicator[];
}

interface AnalystOutput {
  indicatorCommentary: Record<string, string>;
  regime: MacroData["regime"];
  risks: RiskItem[];
  opportunities: RiskItem[];
}

export async function generateAnalysis(input: AnalystInput): Promise<AnalystOutput> {
  const { marketAssets, yields, indicators } = input;

  // Build a concise data summary for the prompt
  const dataStr = [
    "=== DADOS DE MERCADO ===",
    ...marketAssets.map(a => `${a.name} (${a.symbol}): $${a.price} (${a.changePct >= 0 ? "+" : ""}${a.changePct}%)`),
    "",
    "=== CURVA DE RENDIMENTOS TESOURO EUA ===",
    ...yields.map(y => `${y.maturity}: ${y.current}% (há 1M: ${y.m1ago}%)`),
    "",
    "=== SPREADS ===",
    `Spread 2A-10A: ${indicators.find(i => i.key === "spread2_10")?.value || "N/D"}`,
  ].join("\n");

  const today = new Date().toLocaleDateString("pt-PT", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  const prompt = `És um analista macro sénior experiente, com uma perspetiva inspirada em Stanley Druckenmiller — pragmático, orientado para o risco, foco no ciclo de crédito e liquidez. Hoje é ${today}.

Dados em tempo real:
${dataStr}

Com base nestes dados, gera em PORTUGUÊS EUROPEU:

1. Um comentário analítico conciso (2-3 frases, máx. 80 palavras) para cada um destes indicadores:
   - spy: S&P 500 (SPY)
   - yield10: Yield do Tesouro a 10 anos
   - spread2_10: Spread 2A-10A da curva de rendimentos
   - gld: Ouro (GLD)
   - hyg: Crédito High Yield (HYG)
   - oil: Petróleo (USO/WTI)

2. O regime macro atual com:
   - Um rótulo curto (ex: "RISCO DE ESTAGFLAÇÃO", "EXPANSÃO MODERADA", etc.)
   - Um resumo de 3-4 frases sobre o estado atual da economia dos EUA
   - 4 riscos principais (bullet points curtos)
   - 4 oportunidades principais (bullet points curtos)

3. Lista de 3-4 riscos com nível (high/medium/low) e detalhe curto
4. Lista de 3-4 oportunidades com nível e detalhe curto

Responde APENAS em JSON válido com esta estrutura exata:
{
  "indicatorCommentary": {
    "spy": "...",
    "yield10": "...",
    "spread2_10": "...",
    "gld": "...",
    "hyg": "...",
    "oil": "..."
  },
  "regime": {
    "label": "...",
    "summary": "...",
    "bullets": ["...", "...", "...", "..."]
  },
  "risks": [
    {"label": "...", "detail": "...", "level": "high"},
    {"label": "...", "detail": "...", "level": "medium"},
    {"label": "...", "detail": "...", "level": "low"}
  ],
  "opportunities": [
    {"label": "...", "detail": "...", "level": "high"},
    {"label": "...", "detail": "...", "level": "medium"},
    {"label": "...", "detail": "...", "level": "low"}
  ]
}`;

  const message = await client.messages.create({
    model: "claude_sonnet_4_6",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = (message.content[0] as any).text;

  // Extract JSON from response
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON found in AI response");

  const parsed = JSON.parse(jsonMatch[0]) as AnalystOutput;
  return parsed;
}
