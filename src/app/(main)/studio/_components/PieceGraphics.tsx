import { useContext, useMemo } from "react";
import type { BufferGeometry } from "three";
import { graphicUvMatrix } from "@/lib/graphics/graphicUvMatrix";
import { clothSignOf } from "@/lib/trims/clothSignOf";
import type { ClothPieceId } from "@/types/freePiece";
import { PieceGraphicsContext } from "../_features/PieceGraphicsContext";
import { useTopstitch } from "../_features/useTopstitch";
import GraphicDecal from "./GraphicDecal";

type PieceGraphicsProps = { geometry: BufferGeometry; pieceId: ClothPieceId; finish?: "fabric" | "band" };

/**
 * The graphics placed on one cloth piece (F4, display only), draped or live: each found in the piece's texture layout, which is
 * its flat cut shape, so it stays where it was put on the 2D piece however the cloth hangs. A piece cut on the fold carries it
 * across both halves as placed (over the fold line, a logo sits in the middle); a band carries none.
 */
export default function PieceGraphics({ geometry, pieceId, finish }: PieceGraphicsProps) {
  const all = useContext(PieceGraphicsContext);
  const studio = useTopstitch();
  const pattern = studio?.pattern, freePieces = studio?.freePieces;
  const placed = useMemo(() => {
    const mine = all.filter((graphic) => graphic.piece === pieceId);
    const piece = pattern?.pieces.find(({ id }) => id === pieceId);
    const uv = geometry.getAttribute("uv");
    if (!mine.length || !piece || !uv || finish === "band") return [];
    const count = (geometry.userData as { count?: number }).count ?? uv.count;
    const xs = [piece.start, ...piece.outline.map(({ to }) => to)].map(({ x }) => x);
    const surface = { uv: uv.array, index: geometry.index?.array ?? [], count, position: geometry.getAttribute("position").array };
    const sign = piece.cut === "fold" ? 1 : clothSignOf(surface, [Math.min(...xs), Math.max(...xs)]);
    const grain = freePieces?.find(({ id }) => id === piece.id)?.grainAngle;
    return mine.map((graphic) => ({ graphic, map: graphicUvMatrix(graphic, sign, piece.start, grain) }));
  }, [all, pieceId, pattern, freePieces, geometry, finish]);
  return placed.map(({ graphic, map }) => <GraphicDecal key={graphic.id} geometry={geometry} src={graphic.src} map={map} />);
}
