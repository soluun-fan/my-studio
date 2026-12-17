import type { Point } from "@/types/pattern";
import type { PieceGraphic, PieceGraphicChange } from "@/types/pieceGraphic";
import { GRAPHIC } from "./graphicSettings";

/** What a drag on the sheet takes hold of: the picture, its corner handle or its turn handle. */
export type GraphicGrip = "move" | "scale" | "turn";

const round = (value: number, step: number) => Math.round(value / step) * step;

/**
 * A graphic as a drag leaves it (F4), all in the piece's frame (cm): moved by the pointer's travel; scaled about its middle by how
 * much further the pointer is from it than where the drag began; turned so its head points at the pointer (`isSnapped`: to 15°).
 */
export function graphicDragged(graphic: Pick<PieceGraphic, "x" | "y" | "width" | "angle">, grip: GraphicGrip, from: Point, to: Point, isSnapped = false): PieceGraphicChange {
  if (grip === "move") return { x: round(graphic.x + to.x - from.x, 0.1), y: round(graphic.y + to.y - from.y, 0.1) };
  const reach = (point: Point) => Math.hypot(point.x - graphic.x, point.y - graphic.y);
  if (grip === "scale") {
    const width = graphic.width * (reach(from) > 1e-6 ? reach(to) / reach(from) : 1);
    return { width: round(Math.min(GRAPHIC.widestCm, Math.max(GRAPHIC.smallestCm, width)), 0.1) };
  }
  const degrees = (Math.atan2(to.y - graphic.y, to.x - graphic.x) * 180) / Math.PI + 90;
  const turned = ((round(degrees, isSnapped ? 15 : 1) + 540) % 360) - 180;
  return { angle: turned === -180 ? 180 : turned };
}
