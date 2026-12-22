import { useLayoutEffect, useRef } from "react";
import { type BufferGeometry, DoubleSide, type Mesh } from "three";
import { useStripTexture } from "../_features/useStripTexture";

type BorderDecalProps = { geometry: BufferGeometry; src: string; heightOverWidth: number; band: { fromU: number; repeatU: number; footV: number; heightV: number } };

/**
 * A border of хээ printed along a piece's hem (D-72): the piece's cloth again, wearing the strip from `footV` up `heightV` (m of
 * fabric), repeating across from `fromU` every `repeatU`, clear above and below; drawn just in front of the fabric.
 */
export default function BorderDecal({ geometry, src, heightOverWidth, band }: BorderDecalProps) {
  const made = useStripTexture(src, heightOverWidth);
  const mesh = useRef<Mesh>(null);
  useLayoutEffect(() => mesh.current?.updateMorphTargets(), [geometry, made]);
  useLayoutEffect(() => {
    if (!made) return;
    // Up the strip: its foot to its top inside the clear rows (the texture's rows run up the cloth).
    const { pad } = made, along = (1 - 2 * pad) / band.heightV;
    made.texture.matrix.set(1 / band.repeatU, 0, -band.fromU / band.repeatU, 0, along, pad - along * band.footV, 0, 0, 1);
  }, [made, band]);
  if (!made) return null;
  return (
    <mesh ref={mesh} geometry={geometry} frustumCulled={false} renderOrder={1} raycast={() => undefined}>
      <meshStandardMaterial map={made.texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} roughness={0.85} side={DoubleSide} />
    </mesh>
  );
}
