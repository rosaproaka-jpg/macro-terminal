import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { fetchAllData } from "./fetcher";

// Refresh interval: 24 hours in ms
const REFRESH_MS = 24 * 60 * 60 * 1000;
let refreshTimer: NodeJS.Timeout | null = null;

async function refreshData() {
  try {
    console.log("[Refresh] A recolher dados macro...");
    const data = await fetchAllData();
    storage.setMacroData(data);
    console.log(`[Refresh] Dados atualizados: ${data.generatedAt}`);
  } catch (e) {
    console.error("[Refresh] Erro:", e);
  }
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  // Initial data load on startup (async, don't block)
  refreshData();

  // Schedule daily refresh
  if (!refreshTimer) {
    refreshTimer = setInterval(refreshData, REFRESH_MS);
  }

  // GET /api/macro — returns the latest snapshot
  app.get("/api/macro", (_req, res) => {
    const data = storage.getMacroData();
    if (!data) {
      return res.status(503).json({ error: "Dados ainda não disponíveis. Aguarda alguns segundos." });
    }
    res.json(data);
  });

  // POST /api/refresh — manual trigger for refresh
  app.post("/api/refresh", async (_req, res) => {
    res.json({ message: "Atualização iniciada..." });
    refreshData();
  });

  return httpServer;
}
