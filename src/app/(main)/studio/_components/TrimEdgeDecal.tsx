import { useContext, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { type BufferGeometry, DoubleSide, type Mesh } from "three";
import { DEEL_TRIM_LOOK } from "@/lib/deel/deelTrimLook";
import type { ClothPieceId } from "@/types/freePiece";
import { ClothLookContext } from "../_features/ClothLookContext";
import { type EdgeBand, edgeBandTexture } from "../_features/edgeBandTexture";
import { freeEdgeSegments } from "../_features/freeEdgeSegments";
import { partUvBox } from "../_features/partUvBox";

type TrimEdgeDecalProps = { geometry: BufferGeometry; pieceId: ClothPieceId };

/** The deel's own cloth pieces: their free edges are what its edging binds (D-74). */
const DEEL_CLOTH = /^deel(Back|OuterFront|InnerFront|Sleeve|Collar)$/;

/**
 * A deel's contrast edging along its free edges (collar, opening, hem, sleeve ends) and a turned-back contrast cuff at its sleeve
 * ends, on the cloth in 3D, draped or live, as a thin line, a wide band or two lines (`deelTrimWidth`, D-77), each raised a little: drawn in the colours the pattern's edging strips and sleeve facings are cut from
 * (D-72 piece colours), just in front of the fabric. Display only: the drape never sees them.
 */
export default function TrimEdgeDecal({ geometry, pieceId }: TrimEdgeDecalProps) {
  const look = useContext(ClothLookContext);
  const pieces = look?.spec.kind === "deel" && DEEL_CLOTH.test(pieceId) ? look.spec.prints?.pieces : undefined;
  const trimWidth = look?.spec.style.deelTrimWidth, edgingHex = pieces?.deelCollarEdging?.hex, cuffHex = pieceId === "deelSleeve" ? (pieces?.deelSleeveFacing?.hex ?? pieces?.deelCuff?.hex) : undefined;
  const texture = useMemo(() => {
    const box = partUvBox(geometry), segments = edgingHex || cuffHex ? freeEdgeSegments(geometry) : [];
    if (!box || !segments.length) return null;
    const { edgingCm, bandCm, doubleLineCm, doubleGapCm, cuffCm } = DEEL_TRIM_LOOK;
    const edging = trimWidth === "band" ? { widthM: bandCm / 100 } : trimWidth === "double" ? { widthM: doubleLineCm / 100, gapM: doubleGapCm / 100, innerM: doubleLineCm / 100 } : { widthM: edgingCm / 100 };
    const bands: EdgeBand[] = [
      ...(cuffHex ? [{ hex: cuffHex, widthM: cuffCm / 100, segments }] : []),
      ...(edgingHex ? [{ hex: edgingHex, ...edging, segments }] : []),
    ];
    return edgeBandTexture(box, bands);
  }, [geometry, edgingHex, cuffHex, trimWidth]);
  useEffect(() => () => texture?.dispose(), [texture]);
  const mesh = useRef<Mesh>(null);
  useLayoutEffect(() => mesh.current?.updateMorphTargets(), [geometry, texture]);
  if (!texture) return null;
  return (
    <mesh ref={mesh} geometry={geometry} frustumCulled={false} renderOrder={2} raycast={() => undefined}>
      <meshStandardMaterial map={texture} transparent alphaTest={0.02} depthWrite={false} polygonOffset polygonOffsetFactor={-3} polygonOffsetUnits={-3} roughness={0.8} side={DoubleSide} />
    </mesh>
  );
}
