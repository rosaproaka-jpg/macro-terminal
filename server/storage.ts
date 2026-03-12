import { MacroData } from "@shared/schema";

// In-memory storage for the macro data snapshot
// Data is fetched on startup and refreshed daily
export interface IStorage {
  getMacroData(): MacroData | null;
  setMacroData(data: MacroData): void;
}

export class MemStorage implements IStorage {
  private macroData: MacroData | null = null;

  getMacroData(): MacroData | null {
    return this.macroData;
  }

  setMacroData(data: MacroData): void {
    this.macroData = data;
  }
}

export const storage = new MemStorage();
