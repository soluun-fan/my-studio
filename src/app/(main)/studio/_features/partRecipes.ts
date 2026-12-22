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
  // D-67: the frill is a narrow ruffle for a seam or an opening; the flat collars lie out over the shoulders; the sleeves go round a sleeveless armhole.
  { id: "frill", kind: "edge", edges: ["waist", "neckline", "armhole", "sleeveHem", "hem"], shape: { depth: 4, gather: 2, flare: 1 } },
  { id: "peterPanCollar", kind: "edge", edges: ["neckline"], shape: { depth: 7, gather: 1, flare: 1 } },
  { id: "sailorCollar", kind: "edge", edges: ["neckline"], shape: { depth: 14, gather: 1, flare: 1 } },
  { id: "flutterSleeve", kind: "edge", edges: ["armhole"], shape: { depth: 9, gather: 1, flare: 1.8 } },
  { id: "capSleeve", kind: "edge", edges: ["armhole"], shape: { depth: 6, gather: 1, flare: 1 } },
  { id: "patch", kind: "patch", shape: { at: { x: 0.5, y: 0.35 }, width: 12, depth: 12 } },
  // D-73: ornaments. A deel's binding (эмжээр) and knot buttons (товч, гогцоо); bows, ribbon ties and appliqués on the front.
  { id: "binding", kind: "binding", edges: ["opening", "collarEdge", "sleeveHem", "hem"], shape: { width: 1 } },
  { id: "knots", kind: "knots", shape: { count: 5 } },
  { id: "bow", kind: "patch", look: "bow", shape: { at: { x: 0.5, y: 0.2 }, width: 11, depth: 8 } },
  { id: "ribbonTie", kind: "patch", look: "ribbonTie", shape: { at: { x: 0.5, y: 0.2 }, width: 6, depth: 12 } },
  { id: "circle", kind: "patch", look: "circle", shape: { at: { x: 0.5, y: 0.45 }, width: 8, depth: 8 } },
  { id: "diamond", kind: "patch", look: "diamond", shape: { at: { x: 0.5, y: 0.45 }, width: 8, depth: 9 } },
];
