import { QuadraticBezierCurve3, Vector3 } from "three";
import { MANNEQUIN } from "@/lib/constants";

type MannequinStandProps = { topY: number };

const HUB_Y = 0.17;
const FOOT_Y = 0.016;
const LEG_REACH = 0.3;
const LEG_RADIUS = 0.0075;
const KNURL_RINGS = 9;

/** Three legs from the hub to the floor with a gentle upward bow, like a real tripod. */
const LEGS = [0, 1, 2].map((index) => {
  const angle = (index / 3) * Math.PI * 2 + Math.PI / 6;
  const out = (reach: number, y: number) => new Vector3(Math.cos(angle) * reach, y, Math.sin(angle) * reach);
  return { key: index, curve: new QuadraticBezierCurve3(out(0.02, HUB_Y - 0.02), out(LEG_REACH * 0.5, (HUB_Y + FOOT_Y) / 2 + 0.025), out(LEG_REACH, FOOT_Y)), foot: out(LEG_REACH, FOOT_Y).toArray() };
});

/**
 * Tripod stand: black pole and curved legs; brass hardware with knurled (ribbed) collars: a clamp with a knob under
 * the form, a hub where the legs meet, and ball feet.
 */
export default function MannequinStand({ topY }: MannequinStandProps) {
  const clampY = topY - 0.05;
  const metal = <meshStandardMaterial color={MANNEQUIN.metal} metalness={0.55} roughness={0.32} />;
  const brass = <meshStandardMaterial color={MANNEQUIN.brass} metalness={0.9} roughness={0.28} />;
  const knurled = (y: number, radius: number, height: number) => (
    <group position={[0, y, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[radius, radius, height, 32]} />
        {brass}
      </mesh>
      {Array.from({ length: KNURL_RINGS }, (_, ring) => (
        <mesh key={ring} position={[0, -height / 2 + (height * (ring + 0.5)) / KNURL_RINGS, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, height / (KNURL_RINGS * 7), 6, 32]} />
          {brass}
        </mesh>
      ))}
    </group>
  );

  return (
    <group>
      <mesh position={[0, (HUB_Y + topY) / 2, 0]} castShadow>
        <cylinderGeometry args={[0.011, 0.011, topY - HUB_Y, 16]} />
        {metal}
      </mesh>
      {knurled(clampY, 0.02, 0.045)}
      <mesh position={[0.032, clampY, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.005, 0.005, 0.03, 12]} />
        {brass}
      </mesh>
      <mesh position={[0.05, clampY, 0]} castShadow>
        <sphereGeometry args={[0.011, 16, 12]} />
        {brass}
      </mesh>
      {knurled(HUB_Y, 0.026, 0.055)}
      {LEGS.map((leg) => (
        <group key={leg.key}>
          <mesh castShadow>
            <tubeGeometry args={[leg.curve, 32, LEG_RADIUS, 10, false]} />
            {metal}
          </mesh>
          <mesh position={leg.foot} castShadow>
            <sphereGeometry args={[0.015, 16, 12]} />
            {brass}
          </mesh>
        </group>
      ))}
    </group>
  );
}
