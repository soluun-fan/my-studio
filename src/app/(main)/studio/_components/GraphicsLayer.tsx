import { useContext } from "react";
import type { DraftedPattern, PieceLayout } from "@/types/pattern";
import type { PieceGraphic } from "@/types/pieceGraphic";
import { GraphicStudioContext } from "../_features/GraphicStudioContext";
import { pieceFrameOf } from "../_features/pieceFrameOf";
import { useGraphicDrag } from "../_features/useGraphicDrag";

type GraphicsLayerProps = { pattern: DraftedPattern; layout: PieceLayout; scale: number };

/** Pixels on screen: the outline of a picked graphic, its handles' size and how far the turn handle stands off. */
const LINE_PX = 1.2, HANDLE_PX = 5, STALK_PX = 18;

/**
 * Graphics and logos on the 2D sheet (F4), in each piece's frame so they move, turn and mirror with it. Clicking one picks it;
 * then it can be dragged, scaled by its corner and turned by its handle (`useGraphicDrag`).
 */
export default function GraphicsLayer({ pattern, layout, scale }: GraphicsLayerProps) {
  const studio = useContext(GraphicStudioContext);
  const drag = useGraphicDrag(studio);
  if (!studio?.graphics.length) return null;
  const byId = new Map(pattern.pieces.map((piece) => [piece.id, piece]));
  const [line, handle, stalk] = [LINE_PX / scale, HANDLE_PX / scale, STALK_PX / scale];
  const grip = (graphic: PieceGraphic, kind: "move" | "scale" | "turn") => ({
    onPointerDown: drag.start(graphic, kind), onPointerMove: drag.move(graphic), onPointerUp: drag.end, onPointerCancel: drag.end,
  });
  return (
    <g data-ui="true" data-graphics="true">
      {studio.graphics.map((saved) => {
        const piece = byId.get(saved.piece);
        if (!piece) return null;
        const graphic = drag.shown(saved), isPicked = graphic.id === studio.selected;
        const { x, y, width } = graphic, height = width * graphic.aspect;
        return (
          <g key={graphic.id} data-frame="true" transform={pieceFrameOf(piece, layout)}>
            <g transform={`rotate(${graphic.angle} ${x} ${y})`}>
              <image href={graphic.src} x={x - width / 2} y={y - height / 2} width={width} height={height} preserveAspectRatio="none"
                style={{ cursor: "move" }} {...grip(saved, "move")} />
              {isPicked && (
                <>
                  <rect x={x - width / 2} y={y - height / 2} width={width} height={height} fill="none" strokeWidth={line} style={{ stroke: "var(--select)", pointerEvents: "none" }} />
                  <line x1={x} y1={y - height / 2} x2={x} y2={y - height / 2 - stalk} strokeWidth={line} style={{ stroke: "var(--select)", pointerEvents: "none" }} />
                  <circle cx={x} cy={y - height / 2 - stalk} r={handle} strokeWidth={line} style={{ stroke: "var(--select)", fill: "var(--surface)", cursor: "grab" }} {...grip(saved, "turn")} />
                  <rect x={x + width / 2 - handle} y={y + height / 2 - handle} width={handle * 2} height={handle * 2} strokeWidth={line}
                    style={{ stroke: "var(--select)", fill: "var(--surface)", cursor: "nwse-resize" }} {...grip(saved, "scale")} />
                </>
              )}
            </g>
          </g>
        );
      })}
    </g>
  );
}
