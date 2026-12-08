/** Size (m) of the floor: past it no shadow falls. */
const SIZE = 6;
const FLAT = -Math.PI / 2;

/** The studio floor: only the shadow the main light casts on it is seen, so whoever stands there does not float. */
export default function StudioFloor() {
  return (
    <mesh rotation-x={FLAT} receiveShadow>
      <planeGeometry args={[SIZE, SIZE]} />
      <shadowMaterial transparent opacity={0.16} />
    </mesh>
  );
}
