import type { PointerEvent } from "react";
import { segmentPolyline } from "@/lib/sewing/segmentPolyline";
import type { Buttonhole } from "@/types/buttons";
import type { DraftedPattern, PatternPiece, PieceLayout, Point } from "@/types/pattern";
import { placementTransform } from "../_features/placementTransform";
import { useStudioButtons } from "../_features/useStudioButtons";

type ButtonsLayerProps = {
  /** The pieces shown (hidden ones left out); with the tool, the editable ones only. */
  pattern: DraftedPattern; layout: PieceLayout; scale: number;
  /** The button tool is in use: pieces can be clicked to place, buttons and holes to pick or button up. */
  isActive: boolean;
};

/** Pixels on screen: the picked one's glow, the thinnest slit, the least a button or its click target is drawn. */
const GLOW_PX = 5, SLIT_PX = 1.6, LEAST_PX = 4;
const frameOf = (piece: PatternPiece, layout: PieceLayout) =>
  `${placementTransform(piece, layout[piece.id])} translate(${piece.origin.x - piece.bounds.minX} ${piece.origin.y - piece.bounds.minY})`;
const outlineOf = (piece: PatternPiece) => piece.outline.flatMap((segment, k) => segmentPolyline(k === 0 ? piece.start : piece.outline[k - 1].to, segment))
  .map((p, k) => `${k ? "L" : "M"}${p.x} ${p.y}`).join(" ") + " Z";
const slitEnds = ({ at, lengthMm, angle }: Buttonhole): [Point, Point] => {
  const half = lengthMm / 20, turn = (angle * Math.PI) / 180, dx = Math.cos(turn) * half, dy = Math.sin(turn) * half;
  return [{ x: at.x - dx, y: at.y - dy }, { x: at.x + dx, y: at.y + dy }];
};
const local = (event: PointerEvent<SVGGraphicsElement>): Point | null => {
  const frame = event.currentTarget.getScreenCTM();
  if (!frame) return null;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.inverse());
  return { x: point.x, y: point.y };
};

/**
 * Buttons and buttonholes on the 2D sheet (G1): each button a disc of its width and colour (ringed in the accent when buttoned),
 * each buttonhole a slit. With the tool, a click on a piece places one, and a click on a button or hole picks it (or buttons up).
 */
export default function ButtonsLayer({ pattern, layout, scale, isActive }: ButtonsLayerProps) {
  const studio = useStudioButtons();
  if (!studio) return null;
  const { buttons, holes, tool } = studio;
  const stop = (event: PointerEvent<SVGElement>) => { if (event.button !== 0) return false; event.stopPropagation(); return true; };
  return (
    <g data-ui="true">
      {pattern.pieces.map((piece) => (
        <g key={piece.id} transform={frameOf(piece, layout)}>
          {isActive && tool.mode !== "link" && (
            <path d={outlineOf(piece)} fill="transparent" className="cursor-crosshair"
              onPointerDown={(event) => { const at = local(event); if (at && stop(event)) tool.place(piece.id, at); }} />
          )}
          {holes.filter((hole) => hole.piece === piece.id).map((hole) => {
            const [from, to] = slitEnds(hole), isPicked = isActive && tool.selected === hole.id;
            return (
              <g key={hole.id} className={isActive ? "cursor-pointer" : undefined} onPointerDown={isActive ? (event) => { if (stop(event)) tool.clickHole(hole.id); } : undefined}>
                {isPicked && <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} style={{ stroke: "var(--select)" }} strokeOpacity={0.45} strokeWidth={GLOW_PX / scale} strokeLinecap="round" />}
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="transparent" strokeWidth={LEAST_PX * 2 / scale} />
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} style={{ stroke: "var(--ink)" }} strokeWidth={SLIT_PX / scale} strokeLinecap="round" />
              </g>
            );
          })}
          {buttons.filter((button) => button.piece === piece.id).map((button) => {
            const radius = Math.max(button.sizeMm / 20, LEAST_PX / scale), isPicked = isActive && (tool.selected === button.id || tool.linking === button.id);
            return (
              <g key={button.id} className={isActive ? "cursor-pointer" : undefined} onPointerDown={isActive ? (event) => { if (stop(event)) tool.clickButton(button.id); } : undefined}>
                {isPicked && <circle cx={button.at.x} cy={button.at.y} r={radius + GLOW_PX / scale} style={{ fill: "var(--select)" }} fillOpacity={0.35} />}
                <circle cx={button.at.x} cy={button.at.y} r={radius} fill={button.colour} style={{ stroke: button.holeId ? "var(--accent)" : "var(--ink-2)" }} strokeWidth={(button.holeId ? 2 : 1) / scale} />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}
