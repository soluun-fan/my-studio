import { drapeOn } from "@/lib/garment/drapeOn";
import { requestWearer } from "@/lib/garment/requestWearer";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "../garment/garmentCrossings";

const FORM: MannequinSettings = { kind: "form", gender: "female", display: "full", pose: "relaxed" };

/** A garment with generated parts draped as the server does, and what is looked at: crossings, how high each piece hangs, how far its cloth is stretched. */
export function drapedWithParts(spec: GarmentSpec, fabric: FabricId = "jersey", mannequin: MannequinSettings = FORM) {
  const request = { spec, fabric, mannequin };
  const { parts, state } = drapeOn(request, requestWearer(request));
  const heights = (id: string) => {
    const ys = parts.filter((part) => part.pieceId === id).flatMap((part) => part.position.filter((_, i) => i % 3 === 1)).sort((a, b) => a - b);
    return { low: ys[0], middle: ys[Math.floor(ys.length / 2)], high: ys.at(-1)! };
  };
  /** How far (m) a piece reaches to its farther side of the middle. */
  const reach = (id: string) => Math.max(...parts.filter((part) => part.pieceId === id).flatMap((part) => part.position.filter((_, i) => i % 3 === 0).map(Math.abs)));
  const { positions, grain: { triangles } } = state;
  const pieceAt = new Map<string, string>(), key = (v: number) => [0, 1, 2].map((axis) => positions[v * 3 + axis].toFixed(3)).join();
  for (const part of parts) for (let i = 0; i < part.position.length; i += 3) pieceAt.set(part.position.slice(i, i + 3).map((value) => value.toFixed(3)).join(), part.pieceId);
  /** The crossings by the piece whose cloth is run through. */
  const crossed: Record<string, number> = {};
  const crossings = garmentCrossings(positions, triangles, (_, t) => { const id = pieceAt.get(key(triangles[t])) ?? "?"; crossed[id] = (crossed[id] ?? 0) + 1; });
  const ratios = parts.flatMap((part) => part.index.flatMap((a, k) => {
    const b = part.index[k % 3 === 2 ? k - 2 : k + 1], gap = (values: number[]) => Math.hypot(...[0, 1, 2].map((axis) => values[a * 3 + axis] - values[b * 3 + axis]));
    return [gap(part.position) / Math.max(1e-6, gap(part.flat))];
  })).sort((a, b) => a - b);
  const stretch = ratios[Math.floor(ratios.length * 0.99)];
  const isFinite = state.positions.every(Number.isFinite);
  return { parts, crossings, crossed, heights, reach, stretch, isFinite };
}
