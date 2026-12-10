const STEEL = { color: "#c3c6ca", metalness: 0.9, roughness: 0.28 };
/** The round foot plate and the rod (m) that goes up into the calf. */
const PLATE = { radius: 0.27, height: 0.01 };
const ROD = { radius: 0.005, height: 0.26, x: 0.1, z: -0.075 };

/** What a shop mannequin stands on: a round steel plate, and a rod to its calf. */
export default function MannequinStand() {
  return (
    <group>
      <mesh position={[0, PLATE.height / 2 - 0.004, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[PLATE.radius, PLATE.radius + 0.003, PLATE.height, 96]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[ROD.x, ROD.height / 2, ROD.z]} castShadow>
        <cylinderGeometry args={[ROD.radius, ROD.radius, ROD.height, 16]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
    </group>
  );
}
