import { useLayoutEffect, useRef } from "react";
import { type BufferGeometry, DoubleSide, type Mesh } from "three";
import type { Affine } from "@/lib/graphics/graphicUvMatrix";
import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { useGraphicTexture } from "../_features/useGraphicTexture";

type GraphicDecalProps = { geometry: BufferGeometry; src: string; map: Affine };

/**
 * One graphic printed on a cloth piece (F4): the piece's own cloth again, draped or live, wearing the picture where the cloth's
 * texture layout meets it (`map`) and clear everywhere else, drawn just in front of the fabric.
 */
export default function GraphicDecal({ geometry, src, map }: GraphicDecalProps) {
  const made = useGraphicTexture(src);
  const mesh = useRef<Mesh>(null);
  // The cloth's geometry may carry its flat shape as a morph target (separate pieces): the mesh needs its own influences for it.
  useLayoutEffect(() => mesh.current?.updateMorphTargets(), [geometry, made]);
  useLayoutEffect(() => {
    if (!made) return;
    // The picture sits inside its clear edge: picture place (0 to 1) to canvas place.
    const [width, height] = made.size, kx = (width - GRAPHIC.padPx * 2) / width, ky = (height - GRAPHIC.padPx * 2) / height;
    const ox = GRAPHIC.padPx / width, oy = GRAPHIC.padPx / height;
    const [a, b, c, d, e, f] = map;
    made.texture.matrix.set(kx * a, kx * b, kx * c + ox, ky * d, ky * e, ky * f + oy, 0, 0, 1);
  }, [made, map]);
  if (!made) return null;
  return (
    <mesh ref={mesh} geometry={geometry} frustumCulled={false} renderOrder={1} raycast={() => undefined}>
      <meshStandardMaterial map={made.texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} roughness={0.85} side={DoubleSide} />
    </mesh>
  );
}
