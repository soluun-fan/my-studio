import { nearestOnOutline } from "@/lib/sewing/nearestOnOutline";
import { pointOnOutline } from "@/lib/sewing/pointOnOutline";
import { segmentPolyline } from "@/lib/sewing/segmentPolyline";
import { topstitchRows } from "@/lib/trims/topstitchRows";
import type { DraftedPattern, PatternPiece, PieceLayout, Point } from "@/types/pattern";
import { placementTransform } from "../_features/placementTransform";
import { useTopstitch } from "../_features/useTopstitch";

type TopstitchLayerProps = {
  /** The pieces shown (hidden ones left out); with the tool, the editable ones only. */
  pattern: DraftedPattern; layout: PieceLayout; scale: number;
  /** The topstitch tool is in use: edges can be clicked and topstitches picked. */
  isActive: boolean;
};

/** Pixels on screen: the click band's width, the thinnest thread drawn, a pending click's dot, the picked stitch's glow. */
const GRAB_PX = 12, LEAST_PX = 1.2, DOT_PX = 4, GLOW_PX = 6;
const pathOf = (points: Point[]) => points.map((p, k) => `${k ? "L" : "M"}${p.x} ${p.y}`).join(" ");
const frameOf = (piece: PatternPiece, layout: PieceLayout) =>
  `${placementTransform(piece, layout[piece.id])} translate(${piece.origin.x - piece.bounds.minX} ${piece.origin.y - piece.bounds.minY})`;

/**
 * Topstitches on the 2D sheet (G3): each row dashed at its stitch length, in its thread colour and thickness, inside the edge it
 * follows. With the tool, every edge is a click band and a topstitch can be clicked to pick it.
 */
export default function TopstitchLayer({ pattern, layout, scale, isActive }: TopstitchLayerProps) {
  const topstitch = useTopstitch();
  if (!topstitch) return null;
  const { stitches, tool } = topstitch;
  const byId = new Map(pattern.pieces.map((piece) => [piece.id, piece]));
  const pending = tool.pending && byId.get(tool.pending.piece);
  const pendingAt = pending && tool.pending ? pointOnOutline(pending.start, pending.outline, tool.pending.at) : null;
  return (
    <g data-ui="true">
      {isActive && pattern.pieces.map((piece) => (
        <g key={`band-${piece.id}`} transform={frameOf(piece, layout)}>
          {piece.outline.map((segment, index) => (
            <path key={index} d={pathOf(segmentPolyline(index === 0 ? piece.start : piece.outline[index - 1].to, segment))} fill="none" stroke="transparent"
              strokeWidth={GRAB_PX / scale} className="cursor-crosshair hover:[stroke:var(--accent)] hover:[stroke-opacity:0.35]" data-topstitch-piece={piece.id} data-topstitch-edge={index}
              onPointerDown={(event) => {
                const frame = event.currentTarget.getScreenCTM();
                if (!frame || event.button !== 0) return;
                event.stopPropagation();
                const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.inverse());
                tool.pick(piece.id, nearestOnOutline(piece.start, piece.outline, { x: local.x, y: local.y }, [index]));
              }} />
          ))}
        </g>
      ))}
      {stitches.map((stitch) => {
        const piece = byId.get(stitch.piece);
        if (!piece) return null;
        const rows = topstitchRows(piece.start, piece.outline, stitch), isPicked = isActive && stitch.id === tool.selected;
        const width = Math.max(stitch.thickness / 10, LEAST_PX / scale), dash = stitch.stitchLength / 10;
        return (
          <g key={stitch.id} transform={frameOf(piece, layout)}>
            {rows.map((row, k) => (
              <g key={k}>
                {isPicked && <path d={pathOf(row)} fill="none" style={{ stroke: "var(--select)", pointerEvents: "none" }} strokeOpacity={0.45} strokeWidth={GLOW_PX / scale} strokeLinecap="round" />}
                {isActive && <path d={pathOf(row)} fill="none" stroke="transparent" strokeWidth={GRAB_PX / scale} className="cursor-pointer"
                  onPointerDown={(event) => { if (event.button !== 0) return; event.stopPropagation(); tool.select(stitch.id); }} />}
                <path d={pathOf(row)} fill="none" stroke={stitch.colour} strokeWidth={width} strokeDasharray={`${dash * 0.75} ${dash * 0.25}`} style={{ pointerEvents: "none" }} />
              </g>
            ))}
          </g>
        );
      })}
      {isActive && pending && pendingAt && (
        <g transform={frameOf(pending, layout)}>
          <circle cx={pendingAt.x} cy={pendingAt.y} r={DOT_PX / scale} style={{ fill: "var(--accent)", pointerEvents: "none" }} />
        </g>
      )}
    </g>
  );
}
