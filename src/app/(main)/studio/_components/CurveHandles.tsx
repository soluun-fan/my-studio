import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import type { PatternPiece, PiecePlacement, Point } from "@/types/pattern";
import type { PartShape } from "@/types/outlineEdits";
import { partKeyAt } from "../_features/partKeyAt";
import { placementTransform } from "../_features/placementTransform";
import CurveGrip from "./CurveGrip";

type CurveHandlesProps = {
  piece: PatternPiece;
  index: number;
  /** The edge's name as the panel shows it. */
  edge: string;
  scale: number;
  placement?: PiecePlacement;
  onShape: (partKey: string, shape: PartShape) => void;
};

/** Pixels on screen: the guide line's width. */
const LINE_PX = 1;
const minus = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
const third = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/**
 * The picked edge's two curve handles (CLO's Edit Curve Point): drag one and the edge bends; a straight edge shows them at its
 * thirds and becomes a curve when one is dragged. Not on an edge along the fold, which must stay straight. UI only.
 */
export default function CurveHandles({ piece, index, edge, scale, placement, onShape }: CurveHandlesProps) {
  const template = useDictionary().segments.curveHandle;
  const at = outlineSegments(piece)[index];
  if (!at || at.segment.onFold) return null;
  const { from, segment } = at;
  const thirds: [Point, Point] = [third(from, segment.to, 1 / 3), third(from, segment.to, 2 / 3)];
  const handles: [Point, Point] = segment.kind === "cubic" ? [segment.c1, segment.c2] : thirds;
  const { origin, bounds } = piece;
  return (
    <g data-ui="true" transform={placementTransform(piece, placement)}>
      <g transform={`translate(${origin.x - bounds.minX} ${origin.y - bounds.minY})`}>
        <line x1={from.x} y1={from.y} x2={handles[0].x} y2={handles[0].y} strokeWidth={LINE_PX / scale} style={{ stroke: "var(--accent-strong)", pointerEvents: "none" }} />
        <line x1={segment.to.x} y1={segment.to.y} x2={handles[1].x} y2={handles[1].y} strokeWidth={LINE_PX / scale} style={{ stroke: "var(--accent-strong)", pointerEvents: "none" }} />
        {handles.map((handle, k) => (
          <CurveGrip key={k} at={handle} scale={scale} placement={placement} label={fillTemplate(template, { n: String(k + 1), edge })}
            offsets={[minus(handles[0], thirds[0]), minus(handles[1], thirds[1])]} which={k}
            onBend={(c1, c2) => onShape(partKeyAt(piece, index), { kind: "curve", c1, c2 })} />
        ))}
      </g>
    </g>
  );
}
