import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type BufferAttribute, type BufferGeometry, type Group, Matrix4, Vector3 } from "three";
import { DEEL_KNOT_DISPLAY } from "@/lib/deel/deelKnotDisplay";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { SashFolds } from "@/types/sashFolds";
import type { BeltKind } from "@/types/style";
import { beltFrontGeometry } from "../_features/beltFrontGeometry";
import { sashKnotPlace } from "../_features/sashKnotPlace";
import BeltLeatherMaterial from "./BeltLeatherMaterial";
import ClothMaterial from "./ClothMaterial";

type BeltFrontProps = { kind: Extract<BeltKind, "leather" | "corset">; geometry: BufferGeometry; folds: SashFolds; fabric: FabricPreset; textures: FabricTextures; textureScale: number };

/** The centre front (rad round from the wearer's left), where a buckle or a corset's lacing sits. */
const FRONT = Math.PI / 2;
/** A corset's lacing cord: dark, as most are. */
const CORD_HEX = "#2b2622";
const noPick = () => undefined;

/**
 * A leather belt's buckle, or a corset belt's eyelets and lacing, at the centre front of the draped belt (display only, D-77: the
 * belt drapes as the sash it is cut as). Placed again whenever the belt moves (the live cloth moves it every frame).
 */
export default function BeltFront({ kind, geometry, folds, fabric, textures, textureScale }: BeltFrontProps) {
  const width = folds.to - folds.from, group = useRef<Group>(null), placed = useRef<{ geometry: BufferGeometry; version: number } | null>(null);
  const parts = useMemo(() => beltFrontGeometry(kind, width), [kind, width]);
  useEffect(() => () => Object.values(parts).forEach((part) => part?.dispose()), [parts]);
  useFrame(() => {
    const version = (geometry.getAttribute("position") as BufferAttribute).version;
    if (!group.current || (placed.current?.geometry === geometry && placed.current.version === version)) return;
    const place = sashKnotPlace(geometry, folds, FRONT);
    placed.current = { geometry, version };
    group.current.visible = place !== null;
    if (!place) return;
    group.current.matrix.copy(new Matrix4().makeBasis(new Vector3(...place.along), new Vector3(0, 1, 0), new Vector3(...place.out)).setPosition(...place.at));
    group.current.matrixWorldNeedsUpdate = true;
  });
  return (
    <group ref={group} matrixAutoUpdate={false} visible={false}>
      {parts.metal && (
        <mesh geometry={parts.metal} castShadow raycast={noPick}>
          <meshStandardMaterial color={DEEL_KNOT_DISPLAY.brassHex} metalness={0.85} roughness={0.3} />
        </mesh>
      )}
      {parts.strap && (
        <mesh geometry={parts.strap} castShadow receiveShadow raycast={noPick}>
          {kind === "leather" ? <BeltLeatherMaterial kind="leather" /> : <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand />}
        </mesh>
      )}
      {parts.cord && (
        <mesh geometry={parts.cord} castShadow raycast={noPick}>
          <meshStandardMaterial color={CORD_HEX} roughness={0.8} />
        </mesh>
      )}
    </group>
  );
}
