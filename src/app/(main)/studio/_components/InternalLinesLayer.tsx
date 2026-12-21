import { drawnPath } from "@/lib/pattern/drawnPath";
import { outlineToPath } from "@/lib/pattern/outlineToPath";
import type { InternalLine } from "@/types/internalLines";
import type { DraftedPattern, PieceLayout, Point } from "@/types/pattern";
import { pieceFrameOf } from "../_features/pieceFrameOf";
import { useInternalLineTool } from "../_features/useInternalLineTool";
import { useLineDraw } from "../_features/useLineDraw";

type InternalLinesLayerProps = {
  /** The pieces shown (hidden ones left out); with the tool, the editable ones only. */
  pattern: DraftedPattern; layout: PieceLayout; scale: number;
  /** The internal line tool is in use: pieces take clicks and lines can be picked. */
  isActive: boolean;
};

/** Pixels on screen: the line's width, the click band's width, a clicked point's size, the picked line's glow. */
const LINE_PX = 1.2, GRAB_PX = 10, DOT_PX = 3.5, GLOW_PX = 6;
/** How each use is drawn: a guide dashed, a fold dash-dot, a cut line solid. */
const DASH: Record<NonNullable<InternalLine["use"]>, number[] | null> = { guide: [4, 3], fold: [6, 2, 1, 2], cut: null };
const COLOUR: Record<NonNullable<InternalLine["use"]>, string> = { guide: "var(--ink)", fold: "var(--accent-strong)", cut: "var(--bad)" };
const pathOf = ({ start, path, isClosed }: Pick<InternalLine, "start" | "path" | "isClosed">) => {
  const d = outlineToPath(start, path);
  return isClosed ? d : d.slice(0, -2);
};
const localOf = (event: React.PointerEvent<SVGGraphicsElement>): Point | null => {
  const frame = event.currentTarget.getScreenCTM();
  if (!frame) return null;
  const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.inverse());
  return { x: Math.round(at.x * 10) / 10, y: Math.round(at.y * 10) / 10 };
};

/**
 * Internal lines and shapes on the 2D sheet (B4), in each piece's frame so they move, turn and mirror with it. With the tool, a
 * piece takes clicks to draw inside it (`useLineDraw`) and a line can be clicked to pick it; a right-click picks it too, for Cut / Cut & Sew (B9).
 */
export default function InternalLinesLayer({ pattern, layout, scale, isActive }: InternalLinesLayerProps) {
  const studio = useInternalLineTool();
  const draw = useLineDraw(isActive, scale, (piece, line) => studio?.add(piece, line) ?? "line-0", (id) => studio?.remove(id), {
    selected: studio?.selected ?? null, select: (id) => studio?.select(id),
  });
  if (!studio) return null;
  const byId = new Map(pattern.pieces.map((piece) => [piece.id, piece]));
  const drawing = draw.piece ? byId.get(draw.piece) : undefined;
  const preview = draw.points.length >= 2 ? pathOf({ ...drawnPath(draw.points, false), isClosed: false }) : null;
  const [line, dot] = [LINE_PX / scale, DOT_PX / scale];
  const last = draw.points.at(-1);
  return (
    <g data-ui="true">
      {isActive && pattern.pieces.map((piece) => (
        <path key={`area-${piece.id}`} d={outlineToPath(piece.start, piece.outline)} transform={pieceFrameOf(piece, layout)} fill="transparent" style={{ cursor: "crosshair" }}
          onPointerDown={(event) => {
            const at = localOf(event);
            if (!at || event.button !== 0) return;
            event.stopPropagation();
            draw.click(piece.id, at, event.ctrlKey || event.metaKey);
          }}
          onPointerMove={(event) => { const at = localOf(event); if (at) draw.move(piece.id, at); }} />
      ))}
      {studio.lines.map((each) => {
        const piece = byId.get(each.piece);
        if (!piece) return null;
        const use = each.use ?? "guide", d = pathOf(each), isPicked = isActive && each.id === studio.selected;
        return (
          <g key={each.id} transform={pieceFrameOf(piece, layout)}>
            {isPicked && <path d={d} fill="none" style={{ stroke: "var(--select)", pointerEvents: "none" }} strokeOpacity={0.45} strokeWidth={GLOW_PX / scale} />}
            {isActive && !draw.points.length && <path d={d} fill="none" stroke="transparent" strokeWidth={GRAB_PX / scale} className="cursor-pointer"
              onPointerDown={(event) => { if (event.button !== 0) return; event.stopPropagation(); studio.select(each.id); }}
              onContextMenu={(event) => { event.preventDefault(); event.stopPropagation(); studio.select(each.id); }} />}
            <path d={d} fill="none" strokeWidth={line} strokeDasharray={DASH[use]?.map((n) => n * line).join(" ")} style={{ stroke: COLOUR[use], pointerEvents: "none" }} />
          </g>
        );
      })}
      {isActive && drawing && (
        <g transform={pieceFrameOf(drawing, layout)} style={{ pointerEvents: "none" }}>
          {preview && <path d={preview} fill="none" strokeWidth={line} style={{ stroke: "var(--accent-strong)" }} />}
          {last && draw.pointer && <line x1={last.at.x} y1={last.at.y} x2={draw.pointer.x} y2={draw.pointer.y} strokeWidth={line} strokeDasharray={`${dot} ${dot}`} style={{ stroke: "var(--accent-strong)" }} />}
          {draw.points.map(({ at, isCurve }, k) => (isCurve
            ? <circle key={k} cx={at.x} cy={at.y} r={dot} strokeWidth={line} style={{ stroke: "var(--accent-strong)", fill: "var(--surface)" }} />
            : <rect key={k} x={at.x - dot} y={at.y - dot} width={dot * 2} height={dot * 2} strokeWidth={line} style={{ stroke: "var(--accent-strong)", fill: k === 0 ? "var(--accent)" : "var(--surface)" }} />))}
        </g>
      )}
    </g>
  );
}
