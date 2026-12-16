import { useMemo } from "react";
import type { BufferGeometry } from "three";
import { topstitchAnchors } from "@/lib/trims/topstitchAnchors";
import { topstitchRows } from "@/lib/trims/topstitchRows";
import type { ClothPieceId } from "@/types/freePiece";
import { useTopstitch } from "../_features/useTopstitch";
import TopstitchRun from "./TopstitchRun";

type TopstitchThreadsProps = { geometry: BufferGeometry; pieceId: ClothPieceId; finish?: "fabric" | "band" };

/**
 * The garment's topstitches on one cloth piece, draped or live (G3, render only, shown while sewn): each row found on the cloth
 * once, through the piece's flat shape (its texture layout, which never changes), then drawn where that cloth is.
 */
export default function TopstitchThreads({ geometry, pieceId, finish }: TopstitchThreadsProps) {
  const topstitch = useTopstitch();
  const stitches = topstitch?.stitches, pattern = topstitch?.pattern, freePieces = topstitch?.freePieces;
  const threads = useMemo(() => {
    const piece = pattern?.pieces.find(({ id }) => id === pieceId);
    const mine = stitches?.filter((stitch) => stitch.piece === pieceId) ?? [];
    const uv = geometry.getAttribute("uv"), index = geometry.index;
    if (!piece || !mine.length || !uv || !index) return [];
    const layout = { uv: uv.array, index: index.array, count: (geometry.userData as { count?: number }).count ?? uv.count };
    const corners = [piece.start, ...piece.outline.map(({ to }) => to)], xs = corners.map(({ x }) => x), ys = corners.map(({ y }) => y);
    const cut = {
      cut: piece.cut, start: piece.start, xRange: [Math.min(...xs), Math.max(...xs)] as [number, number], grainAngle: freePieces?.find(({ id }) => id === piece.id)?.grainAngle,
      // A band is cut twice its finished width and folded: its 2D height is both halves.
      ...(finish === "band" ? { band: { low: Math.min(...ys), high: Math.max(...ys) } } : {}),
    };
    return mine.flatMap((stitch) => topstitchAnchors(layout, topstitchRows(piece.start, piece.outline, stitch), cut).map((run, k) => ({ key: `${stitch.id}-${k}`, run, stitch })));
  }, [geometry, pieceId, finish, stitches, pattern, freePieces]);
  if (!threads.length) return null;
  return (
    <group userData={{ showWhen: "sewn" }}>
      {threads.map(({ key, run, stitch }) => <TopstitchRun key={key} geometry={geometry} run={run} stitch={stitch} />)}
    </group>
  );
}
