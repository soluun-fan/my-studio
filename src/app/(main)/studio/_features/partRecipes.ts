import type { PartRecipe } from "@/types/shaping";

/**
 * The Parts tray: one tap adds one of these (cm; gather and flare as ratios, inside `ADDED_PART_LIMITS`). Every number is only a
 * start that the user pulls into shape. Our own starting sizes, not from a drafting source. TODO(pattern-maker)
 */
export const PART_RECIPES: readonly PartRecipe[] = [
  { id: "ruffle", kind: "edge", edges: ["hem", "sleeveHem", "neckline", "waist"], shape: { depth: 8, gather: 1.8, flare: 1 } },
  { id: "flounce", kind: "edge", edges: ["hem", "sleeveHem", "neckline"], shape: { depth: 12, gather: 1, flare: 1.7 } },
  { id: "tier", kind: "edge", edges: ["hem"], shape: { depth: 22, gather: 1.5, flare: 1 } },
  { id: "peplum", kind: "edge", edges: ["waist", "hem"], shape: { depth: 16, gather: 1, flare: 1.5 } },
  { id: "capeCollar", kind: "edge", edges: ["neckline"], shape: { depth: 24, gather: 1, flare: 2.4 } },
  { id: "bellCuff", kind: "edge", edges: ["sleeveHem"], shape: { depth: 14, gather: 1, flare: 1.6 } },
  { id: "band", kind: "edge", edges: ["hem", "sleeveHem"], shape: { depth: 5, gather: 1, flare: 1 } },
  { id: "patch", kind: "patch", shape: { at: { x: 0.5, y: 0.35 }, width: 12, depth: 12 } },
];
