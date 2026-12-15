import type { Stand } from "../_features/standOf";

/** Dark brushed steel for the plate, polished for the rod, as a shop's display stand. */
const PLATE_STEEL = { color: "#3a3c40", metalness: 0.85, roughness: 0.42 };
const ROD_STEEL = { color: "#d4d7db", metalness: 1, roughness: 0.18 };
/** The square foot plate (m): wide, deep and thick. */
const PLATE = { width: 0.44, depth: 0.36, height: 0.008 };
const ROD_RADIUS = 0.006;

/** What a shop mannequin stands on: a square steel plate under its feet, and a rod rising from it into the calf. */
export default function MannequinStand({ stand: { plate, rod } }: { stand: Stand }) {
  return (
    <group>
      <mesh position={[plate[0], plate[1] + PLATE.height / 2 - 0.002, plate[2]]} castShadow receiveShadow>
        <boxGeometry args={[PLATE.width, PLATE.height, PLATE.depth]} />
        <meshStandardMaterial {...PLATE_STEEL} />
      </mesh>
      <mesh position={rod.middle} quaternion={rod.tilt} castShadow>
        <cylinderGeometry args={[ROD_RADIUS, ROD_RADIUS, rod.length, 16]} />
        <meshStandardMaterial {...ROD_STEEL} />
      </mesh>
    </group>
  );
}
