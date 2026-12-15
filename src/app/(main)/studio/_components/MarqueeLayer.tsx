import type { ClothPieceId } from "@/types/freePiece";
import { useMarquee } from "../_features/useMarquee";

type MarqueeLayerProps = {
  box: { minX: number; minY: number; width: number; height: number }; scale: number;
  onPick: (pieces: ClothPieceId[], isAdding: boolean) => void;
};

/** The empty sheet under the pieces, where a drag draws a selection box (Alt: a lasso) and a click clears the selection. */
export default function MarqueeLayer({ box, scale, onPick }: MarqueeLayerProps) {
  const { handlers, shape } = useMarquee(onPick);
  const line = { fill: "var(--select)", fillOpacity: 0.08, stroke: "var(--select)", strokeWidth: 1.5 / scale, strokeDasharray: `${4 / scale} ${3 / scale}`, pointerEvents: "none" } as const;
  const [a, b] = shape ? [shape.points[0], shape.points.at(-1) ?? shape.points[0]] : [];
  return (
    <>
      <rect x={box.minX} y={box.minY} width={box.width} height={box.height} fill="transparent" style={{ touchAction: "none" }} {...handlers} />
      {shape?.mode === "box" && a && b && <rect x={Math.min(a.x, b.x)} y={Math.min(a.y, b.y)} width={Math.abs(b.x - a.x)} height={Math.abs(b.y - a.y)} style={line} />}
      {shape?.mode === "lasso" && <polygon points={shape.points.map(({ x, y }) => `${x},${y}`).join(" ")} style={line} />}
    </>
  );
}
