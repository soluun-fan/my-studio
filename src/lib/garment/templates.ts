import type { DressDesign } from "@/types/dressPattern";

const base: DressDesign = { garment: "dress", fit: "fitted", fabric: "medium_woven", sleeve: "sleeveless", skirt: "straight", length: "knee", closure: "center_back_zip" };

/** Curated parametric starting points, not separate claims of fit-certified patterns. */
export const templates = [
  { id: "essential", category: "dress", design: base },
  { id: "day", category: "dress", design: { ...base, sleeve: "short", skirt: "half_circle" } },
  { id: "evening", category: "dress", design: { ...base, sleeve: "long", skirt: "full_circle", length: "midi" } },
  { id: "gathered", category: "dress", design: { ...base, sleeve: "short", skirt: "gathered", length: "mini", fabric: "light_woven" } },
  { id: "relaxed", category: "dress", design: { ...base, fit: "relaxed", skirt: "gathered", length: "ankle" } },
  { id: "tailored", category: "dress", design: { ...base, sleeve: "three_quarter", length: "midi" } },
  { id: "half", category: "skirt", design: { ...base, garment: "skirt", skirt: "half_circle", length: "midi" } },
  { id: "circle", category: "skirt", design: { ...base, garment: "skirt", skirt: "full_circle" } },
  { id: "dirndl", category: "skirt", design: { ...base, garment: "skirt", skirt: "gathered", fabric: "light_woven", length: "midi" } },
  { id: "close", category: "block", design: base },
  { id: "easy", category: "block", design: { ...base, fit: "relaxed" } },
  { id: "tee", category: "knit", design: { ...base, sleeve: "short" } },
] satisfies { id: string; category: "dress" | "skirt" | "block" | "knit"; design: DressDesign }[];
