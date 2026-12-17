import { SAVED_DESIGN } from "@/lib/constants";

type Saved = Record<string, string>;

const read = (): Saved => {
  try { return JSON.parse(window.localStorage.getItem(SAVED_DESIGN.swatchesKey) ?? "{}") as Saved; } catch { return {}; }
};

/**
 * Fabric swatch pictures kept in this browser (data URLs by weave and colours), so the Fabric library shows them at once on
 * the next visit instead of waiting for the worker to draw every fabric again. Only the most recent ones are kept.
 */
export const savedSwatches = {
  get: (key: string): string | null => read()[key] ?? null,
  set: (key: string, url: string) => {
    try {
      const kept = Object.entries(read()).filter(([saved]) => saved !== key).slice(-(SAVED_DESIGN.swatchesMax - 1));
      window.localStorage.setItem(SAVED_DESIGN.swatchesKey, JSON.stringify(Object.fromEntries([...kept, [key, url]])));
    } catch {
      // Storage full or blocked: the swatch is drawn again next time.
    }
  },
};
