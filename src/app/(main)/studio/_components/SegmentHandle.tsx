import { useRef } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { lengthIn } from "../_features/lengthIn";
import { useStudioSettings } from "../_features/useStudioSettings";
import type { OutlineSegmentAt } from "@/lib/pattern/outlineSegments";
import { segmentLength } from "@/lib/pattern/segmentLength";
import type { PatternPiece, PiecePlacement, Point } from "@/types/pattern";
import { placementTransform } from "../_features/placementTransform";
import { alongSegment } from "../_features/alongSegment";
import { useSegmentDrag } from "../_features/useSegmentDrag";

type SegmentHandleProps = {
  piece: PatternPiece;
  at: OutlineSegmentAt;
  /** The piece's points moved by hand (cm from the draft). */
  offsets: Record<string, Point> | undefined;
  /** Canvas pixels per cm. */
  scale: number;
  label: string;
  isSelected: boolean;
  placement?: PiecePlacement;
  onPointMove: (point: string, offset: Point | null) => void;
  onSelect: () => void;
  /** Double-click: a point added where the edge was clicked (how far along it, 0–1). */
  onAddPoint: (along: number) => void;
};

const STILL: Point = { x: 0, y: 0 };
/** Pixels on screen: the grab band's width, the highlight's width, the reading's text size. */
const GRAB_PX = 10, LINE_PX = 2.5, TEXT_PX = 11;
const xy = (p: Point) => `${p.x} ${p.y}`;
/** The point half-way along the segment (a curve's at t = ½). */
function middleOf({ from, segment }: OutlineSegmentAt): Point {
  if (segment.kind === "line") return { x: (from.x + segment.to.x) / 2, y: (from.y + segment.to.y) / 2 };
  const { c1, c2, to } = segment;
  return { x: (from.x + 3 * c1.x + 3 * c2.x + to.x) / 8, y: (from.y + 3 * c1.y + 3 * c2.y + to.y) / 8 };
}

/**
 * One edge of a piece's outline under the edit tool: drag it and both its end points move together (a point on the fold only
 * along the fold); click it to pick it, so its length can be typed. Its length shows while it is dragged or picked. UI only.
 */
export default function SegmentHandle({ piece, at, offsets, scale, label, isSelected, placement, onPointMove, onSelect, onAddPoint }: SegmentHandleProps) {
  const grabbed = useRef({ start: STILL, end: STILL });
  const { units } = useStudioSettings(), unitNames = useDictionary().pattern.units;
  const { isDragging, handlers } = useSegmentDrag(scale, {
    onGrab: () => { grabbed.current = { start: offsets?.[at.start.name] ?? STILL, end: offsets?.[at.end.name] ?? STILL }; },
    onTravel: (travel) => {
      const { start, end } = grabbed.current;
      onPointMove(at.start.name, { x: at.start.isOnFold ? start.x : start.x + travel.x, y: start.y + travel.y });
      onPointMove(at.end.name, { x: at.end.isOnFold ? end.x : end.x + travel.x, y: end.y + travel.y });
    },
    onClick: onSelect,
  }, placement);
  const { origin, bounds } = piece;
  const { segment } = at;
  const d = `M${xy(at.from)} ${segment.kind === "line" ? `L${xy(segment.to)}` : `C${xy(segment.c1)} ${xy(segment.c2)} ${xy(segment.to)}`}`;
  const middle = middleOf(at), text = TEXT_PX / scale;
  const isLit = isSelected || isDragging;
  return (
    <g data-ui="true" transform={placementTransform(piece, placement)}>
      <g transform={`translate(${origin.x - bounds.minX} ${origin.y - bounds.minY})`}>
        <g role="button" tabIndex={0} aria-label={label} aria-pressed={isSelected} style={{ cursor: "grab", touchAction: "none", outline: "none" }} className="group" {...handlers}
          onDoubleClick={(event) => {
            const frame = event.currentTarget.getScreenCTM();
            if (!frame) return;
            const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.inverse());
            onAddPoint(alongSegment(at.from, segment, { x: local.x, y: local.y }));
          }}>
          <title>{label}</title>
          <path d={d} fill="none" stroke="transparent" strokeWidth={GRAB_PX / scale} />
          <path d={d} fill="none" strokeWidth={LINE_PX / scale} strokeLinecap="round"
            style={{ stroke: isLit ? "var(--accent-strong)" : "transparent" }} className="group-hover:[stroke:var(--accent)] group-focus-visible:[stroke:var(--ink)]" />
        </g>
        {isLit && (
          <text x={middle.x} y={middle.y - text * 0.8} textAnchor="middle" fontSize={text} fontWeight={600}
            style={{ fill: "var(--ink)", paintOrder: "stroke", stroke: "var(--surface)", pointerEvents: "none" }} strokeWidth={text * 0.3}>
            {lengthIn(segmentLength(at.from, segment), units, 1, unitNames)}
          </text>
        )}
      </g>
    </g>
  );
}
