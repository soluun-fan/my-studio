import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Matrix4, Vector3 } from "three";
import type { BufferAttribute, BufferGeometry, Group } from "three";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { SashFolds } from "@/types/sashFolds";
import { sashEndGeometry } from "../_features/sashEndGeometry";
import { tasselEndGeometry } from "../_features/tasselEndGeometry";
import { sashKnotGeometry } from "../_features/sashKnotGeometry";
import { sashKnotPlace } from "../_features/sashKnotPlace";
import ClothMaterial from "./ClothMaterial";

/** `ends`: two flat cloth ends (a sash), or two cords with tassels (a cord belt, D-77). */
type SashKnotProps = { geometry: BufferGeometry; folds: SashFolds; fabric: FabricPreset; textures: FabricTextures; textureScale: number; ends?: "strips" | "tassels"; /** Where round the waist it is tied (`beltTieTurn`). */ turn: number };

/**
 * The two ends' lengths (m): the second hangs a little shorter, as a tied sash's do; a broad sash's (a deel's бүс, 8 cm and over)
 * hang a hand's length below it (D-91, shortened 2026-12-23 with the smaller knot; ours, TODO(pattern-maker)); a cord's hang longer.
 */
const TIE_LENGTHS = [0.18, 0.14], BROAD_LENGTHS = [0.2, 0.15], CORD_LENGTHS = [0.3, 0.24], BROAD_M = 0.07;

/**
 * A tied sash's knot and its two short hanging ends (a cord's: two cords with tassels), in the sash's own cloth, where it is tied on the draped garment (render only:
 * the sash's ends are tucked in for the drape, D-71; these are never simulated).
 */
export default function SashKnot({ geometry, folds, fabric, textures, textureScale, ends = "strips", turn }: SashKnotProps) {
  const width = folds.to - folds.from, group = useRef<Group>(null), placed = useRef<{ geometry: BufferGeometry; version: number } | null>(null);
  const shape = useMemo(() => ({
    knot: sashKnotGeometry(width),
    ends: ends === "tassels" ? CORD_LENGTHS.map((length, k) => tasselEndGeometry(length, k === 0 ? -1 : 1)) : (width >= BROAD_M ? BROAD_LENGTHS : TIE_LENGTHS).map((length, k) => sashEndGeometry(width, length, k === 0 ? -1 : 1)),
  }), [width, ends]);
  useEffect(() => () => { shape.knot.dispose(); shape.ends.forEach((end) => end.dispose()); }, [shape]);
  // Placed again whenever the sash moves (the live cloth moves it every frame), on the cloth as it is now.
  useFrame(() => {
    const version = (geometry.getAttribute("position") as BufferAttribute).version;
    if (!group.current || (placed.current?.geometry === geometry && placed.current.version === version)) return;
    const place = sashKnotPlace(geometry, folds, turn);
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
