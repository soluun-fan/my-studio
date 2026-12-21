import { nearestOnOutline } from "@/lib/sewing/nearestOnOutline";
import { spanPoints } from "@/lib/sewing/spanPoints";
import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern, PatternPiece, PieceLayout, Point } from "@/types/pattern";
import type { OutlineAt, Seam, SeamSide } from "@/types/sewing";
import { placementTransform } from "../_features/placementTransform";
import { segmentPolyline } from "@/lib/sewing/segmentPolyline";

type SewingLayerProps = {
  pattern: DraftedPattern; layout: PieceLayout; scale: number; seams: readonly Seam[];
  /** The sewing tool in use: its edges can be clicked, and what is clicked so far is drawn. None: the seams are only shown. */
  tool: {
    /** The sides of a half-made seam (several when sewn M:N), drawn dashed. */
    pending: SeamSide[]; clicks: { piece: ClothPieceId; at: OutlineAt[] } | null; onPick: (piece: ClothPieceId, at: OutlineAt, isAdding: boolean) => void;
    /** A sewn seam clicked on (C3), drawn thicker; null when none is. */
    selected: string | null; onSelect: (id: string) => void;
  } | null;
};

/** Seam colours, one per seam in turn, so the two sides of a seam read as a pair (C3). */
const COLOURS = ["var(--select)", "var(--ok)", "var(--warn)", "var(--accent-strong)"];
/** Pixels on screen: a seam line's width, the click band's width, a seam start's dot. */
const LINE_PX = 3, GRAB_PX = 12, DOT_PX = 4;
const pathOf = (points: Point[]) => points.map((p, k) => `${k ? "L" : "M"}${p.x} ${p.y}`).join(" ");

/** A piece's own frame on the sheet: where it was placed by hand, then its drafted origin (one transform list nests both). */
const frameOf = (piece: PatternPiece, layout: PieceLayout) =>
  `${placementTransform(piece, layout[piece.id])} translate(${piece.origin.x - piece.bounds.minX} ${piece.origin.y - piece.bounds.minY})`;

/**
 * Seams on the 2D sheet (C1, C3): both sides of each seam in one colour, a dot where it starts, so its direction shows. With a
 * sewing tool, every edge is a click band, and the side clicked so far is drawn dashed.
 */
export default function SewingLayer({ pattern, layout, scale, seams, tool }: SewingLayerProps) {
  const byId = new Map(pattern.pieces.map((piece) => [piece.id, piece]));
  const sides = seams.flatMap((seam, k) => [...seam.a, ...seam.b].map((side) => ({ side, colour: COLOURS[k % COLOURS.length], isPending: false, id: seam.id as string | null })));
  for (const side of tool?.pending ?? []) sides.push({ side, colour: "var(--accent)", isPending: true, id: null });
  return (
    <g data-ui="true">
      {tool && pattern.pieces.map((piece) => (
        <g key={`band-${piece.id}`} transform={frameOf(piece, layout)}>
          {piece.outline.map((segment, index) => {
            const from = index === 0 ? piece.start : piece.outline[index - 1].to;
            return (
              <path key={index} d={pathOf(segmentPolyline(from, segment))} fill="none" stroke="transparent" strokeWidth={GRAB_PX / scale} data-sew-piece={piece.id} data-sew-edge={index}
                className="cursor-crosshair hover:[stroke:var(--accent)] hover:[stroke-opacity:0.35]"
                onPointerDown={(event) => {
                  const frame = event.currentTarget.getScreenCTM();
                  if (!frame || event.button !== 0) return;
                  event.stopPropagation();
                  const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.inverse());
                  tool.onPick(piece.id, nearestOnOutline(piece.start, piece.outline, { x: local.x, y: local.y }, [index]), event.shiftKey);
                }} />
            );
          })}
        </g>
      ))}
      {sides.map(({ side, colour, isPending, id }, k) => {
        const piece = byId.get(side.piece);
        if (!piece) return null;
        const points = spanPoints(piece.start, piece.outline, side);
        return (
          <g key={`side-${k}`} transform={frameOf(piece, layout)}>
            {tool && id && <path d={pathOf(points)} fill="none" stroke="transparent" strokeWidth={GRAB_PX / scale} className="cursor-pointer"
              onPointerDown={(event) => { if (event.button !== 0) return; event.stopPropagation(); tool.onSelect(id); }} />}
            <path d={pathOf(points)} fill="none" style={{ stroke: colour, pointerEvents: "none" }} strokeWidth={(id && id === tool?.selected ? 2.2 : 1) * LINE_PX / scale} strokeLinecap="round"
              strokeDasharray={isPending ? `${6 / scale} ${4 / scale}` : undefined} />
            {points[0] && <circle cx={points[0].x} cy={points[0].y} r={DOT_PX / scale} style={{ fill: colour, pointerEvents: "none" }} />}
          </g>
        );
      })}
      {tool?.clicks && byId.get(tool.clicks.piece) && (
        <g transform={frameOf(byId.get(tool.clicks.piece)!, layout)}>
          {tool.clicks.at.map((at, k) => {
            const piece = byId.get(tool.clicks!.piece)!, [point] = spanPoints(piece.start, piece.outline, { from: at, to: at });
            return point && <circle key={k} cx={point.x} cy={point.y} r={DOT_PX / scale} style={{ fill: "var(--accent)", pointerEvents: "none" }} />;
          })}
        </g>
      )}
    </g>
  );
}
