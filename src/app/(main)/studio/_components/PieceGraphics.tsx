import { useContext, useMemo } from "react";
import type { BufferGeometry } from "three";
import { clothSignOf } from "@/lib/graphics/clothSignOf";
import { graphicUvMatrix } from "@/lib/graphics/graphicUvMatrix";
import type { ClothPieceId } from "@/types/freePiece";
import { ClothLookContext } from "../_features/ClothLookContext";
import GraphicDecal from "./GraphicDecal";

type PieceGraphicsProps = { geometry: BufferGeometry; pieceId: ClothPieceId; finish?: "fabric" | "band" };

/**
 * The graphics and embroidered хээ placed on one cloth piece (F4, D-72; display only), draped or live: each found in the piece's
 * texture layout, which is its flat cut shape, so it stays where it was put on the 2D piece however the cloth hangs. A piece cut
 * on the fold carries it across both halves as placed; a band carries none.
 */
export default function PieceGraphics({ geometry, pieceId, finish }: PieceGraphicsProps) {
  const look = useContext(ClothLookContext);
  const placed = useMemo(() => {
    const mine = look?.spec.graphics?.filter((graphic) => graphic.piece === pieceId) ?? [];
    const piece = look?.pattern.pieces.find(({ id }) => id === pieceId);
    const uv = geometry.getAttribute("uv");
    if (!mine.length || !piece || !uv || finish === "band") return [];
    const count = (geometry.userData as { count?: number }).count ?? uv.count;
    const xs = [piece.start, ...piece.outline.map(({ to }) => to)].map(({ x }) => x);
    const sign = piece.cut === "fold" ? 1 : clothSignOf({ uv: uv.array, count }, [Math.min(...xs), Math.max(...xs)]);
    const grain = look?.spec.freePieces?.find(({ id }) => id === piece.id)?.grainAngle;
    return mine.map((graphic) => ({ graphic, map: graphicUvMatrix(graphic, sign, piece.start, grain) }));
  }, [look, pieceId, geometry, finish]);
  return placed.map(({ graphic, map }) => <GraphicDecal key={graphic.id} geometry={geometry} src={graphic.src} map={map} />);
}
