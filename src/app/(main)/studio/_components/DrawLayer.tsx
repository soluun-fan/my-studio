import type { DrawnPoint } from "@/lib/pattern/drawnOutline";
import { drawnOutline } from "@/lib/pattern/drawnOutline";
import { outlineToPath } from "@/lib/pattern/outlineToPath";
import type { Point } from "@/types/pattern";
import type { DrawTool } from "../_features/useShapeDraw";

type DrawLayerProps = {
  tool: DrawTool;
  /** The sheet's box (cm): the whole of it takes the clicks. */
  sheet: { minX: number; minY: number; width: number; height: number };
  scale: number;
  points: DrawnPoint[];
  box: { from: Point; to: Point } | null;
  pointer: Point | null;
  handlers: Record<string, (event: React.PointerEvent<SVGRectElement>) => void> & { onPointerLeave: () => void };
};

/** Pixels on screen: a clicked point's size, the outline's width. */
const DOT_PX = 4, LINE_PX = 1.5;

/**
 * The drawing tools' layer over the sheet (UI only, `data-ui`): it takes the clicks and shows what is being drawn, the polygon
 * so far with a line to the pointer (corners square, curve points round), or the box being dragged.
 */
export default function DrawLayer({ tool, sheet, scale, points, box, pointer, handlers }: DrawLayerProps) {
  const [dot, line] = [DOT_PX / scale, LINE_PX / scale];
  const ink = { stroke: "var(--accent-strong)", fill: "none" };
  const preview = points.length >= 2 ? outlineToPath(drawnOutline(points).start, drawnOutline(points).outline.slice(0, -1)) : null;
  const last = points.at(-1);
  const [left, top] = box ? [Math.min(box.from.x, box.to.x), Math.min(box.from.y, box.to.y)] : [0, 0];
  const [width, height] = box ? [Math.abs(box.to.x - box.from.x), Math.abs(box.to.y - box.from.y)] : [0, 0];
  return (
    <g data-ui="true">
      <rect x={sheet.minX} y={sheet.minY} width={sheet.width} height={sheet.height} fill="transparent" style={{ cursor: "crosshair", touchAction: "none" }} {...handlers} />
      <g style={{ pointerEvents: "none" }}>
        {preview && <path d={preview} strokeWidth={line} style={ink} />}
        {last && pointer && <line x1={last.at.x} y1={last.at.y} x2={pointer.x} y2={pointer.y} strokeWidth={line} strokeDasharray={`${dot} ${dot}`} style={ink} />}
        {points.map(({ at, isCurve }, k) => (isCurve
          ? <circle key={k} cx={at.x} cy={at.y} r={dot} strokeWidth={line} style={{ ...ink, fill: "var(--surface)" }} />
          : <rect key={k} x={at.x - dot} y={at.y - dot} width={dot * 2} height={dot * 2} strokeWidth={line} style={{ ...ink, fill: k === 0 ? "var(--accent)" : "var(--surface)" }} />))}
        {box && tool === "rectangle" && <rect x={left} y={top} width={width} height={height} strokeWidth={line} style={ink} />}
        {box && tool === "ellipse" && <ellipse cx={left + width / 2} cy={top + height / 2} rx={width / 2} ry={height / 2} strokeWidth={line} style={ink} />}
        {box && <text x={left + width} y={top + height + dot * 4} fontSize={dot * 3} textAnchor="end" style={{ fill: "var(--ink)" }}>{`${width.toFixed(1)} × ${height.toFixed(1)} cm`}</text>}
      </g>
    </g>
  );
}
