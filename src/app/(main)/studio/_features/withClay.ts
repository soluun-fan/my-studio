import type { GarmentSpec, PointMoves } from "@/types/pattern";
import type { ClayControl } from "@/types/shaping";
import { clayCorners } from "./clayCorners";

const round = (cm: number) => Math.round(cm * 100) / 100;

/**
 * The spec with a clay control (D-69) at `value`: a length or girth is the size's own number; a width is shared out over the
 * corners it moves (a hem's four sides, a sleeve's two), each moved out that far from the draft, the way it was already moved up
 * or down kept. The caller keeps `value` inside `clayRange`.
 */
export function withClay(spec: GarmentSpec, control: ClayControl, value: number): GarmentSpec {
  if (control.kind === "length") return { ...spec, measurements: { ...spec.measurements, length: value } };
  if (control.kind === "sleeve") return { ...spec, measurements: { ...spec.measurements, sleeve: value } };
  if (control.kind === "girth") return { ...spec, measurements: { ...spec.measurements, [control.key]: value } };
  const corners = clayCorners(spec, control);
  if (corners.length === 0) return spec;
  const share = control.kind === "hemWidth" ? 4 : 2;
  const moves: PointMoves = { ...spec.pointMoves };
  for (const { piece, name, outward } of corners) {
    const own = { ...moves[piece] }, y = own[name]?.y ?? 0, x = round((outward * value) / share);
    if (x === 0 && y === 0) delete own[name];
    else own[name] = { x, y };
    moves[piece] = own;
  }
  return { ...spec, pointMoves: moves };
}
