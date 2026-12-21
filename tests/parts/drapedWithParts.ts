import { writeFileSync } from "node:fs";
import { drapeOn } from "@/lib/garment/drapeOn";
import { requestWearer } from "@/lib/garment/requestWearer";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "../garment/garmentCrossings";

const FORM: MannequinSettings = { kind: "form", gender: "female", display: "full", pose: "relaxed" };

/** A garment with generated parts draped as the server does, and what is looked at: crossings, how high each piece hangs, how far its cloth is stretched. */
export function drapedWithParts(spec: GarmentSpec, fabric: FabricId = "jersey", mannequin: MannequinSettings = FORM) {
  const request = { spec, fabric, mannequin }, started = Date.now();
  const { parts, state } = drapeOn(request, requestWearer(request));
  const heights = (id: string) => {
    const ys = parts.filter((part) => part.pieceId === id).flatMap((part) => part.position.filter((_, i) => i % 3 === 1)).sort((a, b) => a - b);
    return { low: ys[0], middle: ys[Math.floor(ys.length / 2)], high: ys.at(-1)! };
  };
  const crossings = garmentCrossings(state.positions, state.grain.triangles);
  const ratios = parts.flatMap((part) => part.index.flatMap((a, k) => {
    const b = part.index[k % 3 === 2 ? k - 2 : k + 1], gap = (values: number[]) => Math.hypot(...[0, 1, 2].map((axis) => values[a * 3 + axis] - values[b * 3 + axis]));
    return [gap(part.position) / Math.max(1e-6, gap(part.flat))];
  })).sort((a, b) => a - b);
  const stretch = ratios[Math.floor(ratios.length * 0.99)];
  const isFinite = state.positions.every(Number.isFinite);
  if (process.env.PARTS_SAID) {
    const ids = [...new Set(parts.map(({ pieceId }) => pieceId))].filter((id) => id.startsWith("part-"));
    process.stderr.write(`${JSON.stringify({ parts: spec.addedParts?.map((part) => (part.kind === "edge" ? [part.on, part.depth, part.gather, part.flare] : [part.on, part.width])), kind: spec.kind, fabric, crossings, stretch: +stretch.toFixed(3), points: state.positions.length / 3, seconds: Math.round((Date.now() - started) / 1000), heights: ids.map((id) => { const { low, middle, high } = heights(id); return [id, low, middle, high].map((v) => (typeof v === "number" ? +v.toFixed(2) : v)); }) })}\n`);
  }
  // For a look at it without the app: the pieces' triangles, one file per garment.
  if (process.env.PARTS_DUMP) writeFileSync(`${process.env.PARTS_DUMP}/${spec.kind}-${spec.addedParts?.map((part) => `${part.on}${part.depth}`).join("-")}.json`, JSON.stringify(parts.map(({ pieceId, position, index }) => ({ pieceId, position: position.map((v) => +v.toFixed(4)), index }))));
  return { parts, crossings, heights, stretch, isFinite };
}
