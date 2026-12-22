import { useLayoutEffect, useRef } from "react";
import { type BufferGeometry, DoubleSide, type Mesh } from "three";
import { useRepeatTexture } from "../_features/useRepeatTexture";

type PrintRepeatDecalProps = {
  geometry: BufferGeometry;
  /** One repeat of the print, its ground clear (or a photo tile, which covers the cloth). */
  src: string;
  /** The repeat's side on the cloth (mm). */
  tileMm: number;
  /** Where the print starts (mm across and along the piece): matched as on the 2D sheet. */
  shift?: { dx: number; dy: number };
};

/**
 * A figured print (floral, paisley, roundel, cloud) or a photo's tile over a piece's cloth at the print's real size (D-77), apart
 * from the yarn texture's own 64 mm tile: the piece's cloth again, draped or live, wearing the repeat across its texture layout
 * (m of fabric), drawn just in front of the fabric. Display only: the drape never sees it.
 */
export default function PrintRepeatDecal({ geometry, src, tileMm, shift }: PrintRepeatDecalProps) {
  const texture = useRepeatTexture(src);
  const mesh = useRef<Mesh>(null);
  const dx = shift?.dx ?? 0, dy = shift?.dy ?? 0;
  useLayoutEffect(() => mesh.current?.updateMorphTargets(), [geometry, texture]);
  useLayoutEffect(() => {
    if (!texture) return;
    // Metres of cloth to repeats; the picture's rows run up the cloth (flipped on upload), so a print moved down moves the other way.
    const perMetre = 1000 / tileMm;
    texture.matrix.set(perMetre, 0, dx / tileMm, 0, perMetre, -dy / tileMm, 0, 0, 1);
  }, [texture, tileMm, dx, dy]);
  if (!texture) return null;
  return (
    <mesh ref={mesh} geometry={geometry} frustumCulled={false} renderOrder={1} raycast={() => undefined}>
      <meshStandardMaterial map={texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} roughness={0.8} side={DoubleSide} />
    </mesh>
  );
}
