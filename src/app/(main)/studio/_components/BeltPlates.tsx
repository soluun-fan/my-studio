import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type BufferAttribute, type BufferGeometry, type Group, Matrix4, Vector3 } from "three";
import type { SashFolds } from "@/types/sashFolds";
import { beltPlateGeometry } from "../_features/beltPlateGeometry";
import { sashKnotPlace } from "../_features/sashKnotPlace";

/** Silver: bright, a little warm, polished but worn. */
const SILVER = { hex: "#d9d6cf", metalness: 0.95, roughness: 0.28 };
/** Plates either side of the centre one, and how far apart (rad round the waist: about 5 cm on a woman's waist). */
const EACH_SIDE = 3, APART = 0.38;
const TURNS = Array.from({ length: 2 * EACH_SIDE + 1 }, (_, k) => Math.PI / 2 + (k - EACH_SIDE) * APART);
const noPick = () => undefined;

/**
 * A Mongolian silver belt's plates (мөнгөн бүс, D-91): a large buckle plate at the centre front and three smaller ones each side of
 * it round the front of the draped belt, display only (the belt drapes as the sash it is cut as). Placed again whenever the belt
 * moves (the live cloth moves it every frame).
 */
export default function BeltPlates({ geometry, folds }: { geometry: BufferGeometry; folds: SashFolds }) {
  const width = folds.to - folds.from, plates = useRef<(Group | null)[]>([]), placed = useRef<{ geometry: BufferGeometry; version: number } | null>(null);
  const shapes = useMemo(() => ({ side: beltPlateGeometry(width, false), centre: beltPlateGeometry(width, true) }), [width]);
  useEffect(() => () => { shapes.side.dispose(); shapes.centre.dispose(); }, [shapes]);
  useFrame(() => {
    const version = (geometry.getAttribute("position") as BufferAttribute).version;
    if (placed.current?.geometry === geometry && placed.current.version === version) return;
    placed.current = { geometry, version };
    TURNS.forEach((turn, k) => {
      const plate = plates.current[k], place = plate ? sashKnotPlace(geometry, folds, turn) : null;
      if (!plate) return;
      plate.visible = place !== null;
      if (!place) return;
      plate.matrix.copy(new Matrix4().makeBasis(new Vector3(...place.along), new Vector3(0, 1, 0), new Vector3(...place.out)).setPosition(...place.at));
      plate.matrixWorldNeedsUpdate = true;
    });
  });
  return (
    <group>
      {TURNS.map((turn, k) => (
        <group key={turn} ref={(plate) => { plates.current[k] = plate; }} matrixAutoUpdate={false} visible={false}>
          <mesh geometry={k === EACH_SIDE ? shapes.centre : shapes.side} castShadow raycast={noPick}>
            <meshStandardMaterial color={SILVER.hex} metalness={SILVER.metalness} roughness={SILVER.roughness} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
