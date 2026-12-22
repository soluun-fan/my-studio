import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Matrix4, Vector3 } from "three";
import type { BufferAttribute, BufferGeometry, Group } from "three";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { SashFolds } from "@/types/sashFolds";
import { sashEndGeometry } from "../_features/sashEndGeometry";
import { sashKnotGeometry } from "../_features/sashKnotGeometry";
import { sashKnotPlace } from "../_features/sashKnotPlace";
import ClothMaterial from "./ClothMaterial";

type SashKnotProps = { geometry: BufferGeometry; folds: SashFolds; fabric: FabricPreset; textures: FabricTextures; textureScale: number };

/** The two ends' lengths (m): the second hangs a little shorter, as a tied sash's do. */
const END_LENGTHS = [0.22, 0.17];

/**
 * A tied sash's knot and its two short hanging ends, in the sash's own cloth, where it is tied on the draped garment (render only:
 * the sash's ends are tucked in for the drape, D-71; these are never simulated).
 */
export default function SashKnot({ geometry, folds, fabric, textures, textureScale }: SashKnotProps) {
  const width = folds.to - folds.from, group = useRef<Group>(null), placed = useRef<{ geometry: BufferGeometry; version: number } | null>(null);
  const shape = useMemo(() => ({ knot: sashKnotGeometry(width), ends: END_LENGTHS.map((length, k) => sashEndGeometry(width, length, k === 0 ? -1 : 1)) }), [width]);
  useEffect(() => () => { shape.knot.dispose(); shape.ends.forEach((end) => end.dispose()); }, [shape]);
  // Placed again whenever the sash moves (the live cloth moves it every frame), on the cloth as it is now.
  useFrame(() => {
    const version = (geometry.getAttribute("position") as BufferAttribute).version;
    if (!group.current || (placed.current?.geometry === geometry && placed.current.version === version)) return;
    const place = sashKnotPlace(geometry, folds);
    placed.current = { geometry, version };
    group.current.visible = place !== null;
    if (!place) return;
    group.current.matrix.copy(new Matrix4().makeBasis(new Vector3(...place.along), new Vector3(0, 1, 0), new Vector3(...place.out)).setPosition(...place.at));
    group.current.matrixWorldNeedsUpdate = true;
  });
  const material = <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand />;
  return (
    <group ref={group} matrixAutoUpdate={false} visible={false}>
      <mesh geometry={shape.knot} castShadow receiveShadow>{material}</mesh>
      {shape.ends.map((end, k) => (
        <mesh key={k} geometry={end} position={[0, -0.3 * width, 0]} castShadow receiveShadow>{material}</mesh>
      ))}
    </group>
  );
}
