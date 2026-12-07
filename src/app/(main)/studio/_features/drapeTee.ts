import type { BufferGeometry, Vector3 } from "three";
import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import { settleDrape } from "./settleDrape";
import { updateDrapeParts } from "./updateDrapeParts";

/** Sent to 0.01 mm: far finer than the eye, and a third of the size of full numbers. */
const STEPS_PER_METRE = 1e5;
const round = (value: number) => Math.round(value * STEPS_PER_METRE) / STEPS_PER_METRE;
const rounded = (values: ArrayLike<number>) => Array.from(values, round);
const coordinates = (points: Vector3[]) => rounded(points.flatMap((point) => point.toArray()));
const attribute = (geometry: BufferGeometry, name: "position" | "uv") => rounded(geometry.getAttribute(name).array);

/** The finished tee, ready to draw: every piece draped at rest, its flat pattern shape, its threads and its pattern lines. */
export function drapeTee(request: DrapeRequest): DrapedGarment {
  const { tee, positions } = settleDrape(request);
  updateDrapeParts(positions, tee.parts, tee.panels, tee.stitches);
  return {
    parts: tee.parts.map((part) => ({
      key: part.key,
      pieceId: part.pieceId,
      finish: part.finish,
      offset: part.offset,
      position: attribute(part.geometry, "position"),
      flat: rounded(part.geometry.morphAttributes.position?.[0].array ?? []),
      uv: attribute(part.geometry, "uv"),
      index: Array.from(part.geometry.getIndex()?.array ?? []),
      stitches: part.stitches.map(coordinates),
      patternLines: part.patternLines.map((line) => ({ points: coordinates(line.points), isCut: line.isCut })),
    })),
  };
}
