import { pgTable, text, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Snapshot of macro data — one row per daily refresh
export const macroSnapshot = pgTable("macro_snapshot", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  date: text("date").notNull(),
  data: jsonb("data").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMacroSnapshotSchema = createInsertSchema(macroSnapshot).omit({ id: true, updatedAt: true });
export type InsertMacroSnapshot = z.infer<typeof insertMacroSnapshotSchema>;
export type MacroSnapshot = typeof macroSnapshot.$inferSelect;

// TypeScript types for the nested JSON data structure
export interface MarketAsset {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
}

export interface YieldPoint {
  maturity: string;
  current: number;
  w1ago: number;
  m1ago: number;
}

export interface TimeSeriesPoint {
  date: string;
  value: number;
  value2?: number;
}

export interface MacroIndicator {
  key: string;
  label: string;
  value: string;
  prev?: string;
  change?: string;
  direction?: "up" | "down" | "flat";
  source: string;
  period: string;
  commentary: string;
  color?: "green" | "red" | "amber" | "neutral";
}

export interface RiskItem {
  label: string;
  detail: string;
  level: "high" | "medium" | "low";
}

export interface MacroData {
  generatedAt: string;
  marketAssets: MarketAsset[];
  yields: YieldPoint[];
  yieldSeries: TimeSeriesPoint[];
  spySeries: TimeSeriesPoint[];
  indicators: MacroIndicator[];
  risks: RiskItem[];
  opportunities: RiskItem[];
  events: { date: string; label: string }[];
  regime: {
    label: string;
    summary: string;
    bullets: string[];
  };
}
