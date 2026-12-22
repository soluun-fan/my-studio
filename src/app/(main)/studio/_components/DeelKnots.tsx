import { useContext, useMemo } from "react";
import { type BufferGeometry, Color, Matrix4, Vector3 } from "three";
import { DEEL_KNOT_DISPLAY } from "@/lib/deel/deelKnotDisplay";
import { deelKnotSpots } from "@/lib/deel/deelKnotSpots";
import { ClothLookContext } from "../_features/ClothLookContext";
import { knotsOnCloth } from "../_features/knotsOnCloth";

type DeelKnotsProps = { geometry: BufferGeometry };

const { knotRadiusM, loopLengthM, loopWidthM, liftM, shade } = DEEL_KNOT_DISPLAY;
/** The loop strip's thickness (m): a folded bias strip. */
const LOOP_THICK_M = 0.0016;

/**
 * The deel's knot buttons (сампин) and their loops on the draped outer front (D-74 strips, places `DEEL_KNOT_DISPLAY`): display
 * only, set on the cloth where it hangs and never draped. In the edging's colour when it has one, else the cloth's, darker.
 */
export default function DeelKnots({ geometry }: DeelKnotsProps) {
  const look = useContext(ClothLookContext);
  const spec = look?.spec;
  const knots = useMemo(() => {
    if (!spec) return [];
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const centre = geometry.boundingSphere?.center ?? new Vector3();
    return knotsOnCloth(geometry, deelKnotSpots(spec)).map(({ at, normal, loopTo }) => {
      const base = new Vector3(...at), out = new Vector3(...normal).normalize();
      if (out.dot(base.clone().sub(centre)) < 0) out.negate();
      const end = new Vector3(...loopTo).addScaledVector(out, liftM), start = base.clone().addScaledVector(out, liftM);
      const along = end.clone().sub(start), length = Math.max(along.length(), loopLengthM * 0.5);
      along.normalize();
      const across = new Vector3().crossVectors(out, along).normalize(), flatOut = new Vector3().crossVectors(along, across);
      const loop = new Matrix4().makeBasis(along, across, flatOut).setPosition(start.clone().addScaledVector(along, length / 2));
      return { knot: base.clone().addScaledVector(out, liftM + knotRadiusM * 0.6).toArray(), loop, length };
    });
  }, [geometry, spec]);
  if (!look || knots.length === 0) return null;
  // The knots' own colour (Parts & colours: their tubing, `deelButtonStrip`) first, else the edging's.
  const edging = look.spec.prints?.pieces?.deelButtonStrip?.hex ?? look.spec.prints?.pieces?.deelOpeningEdging?.hex;
  const colour = edging ?? new Color(look.dye.hex).multiplyScalar(shade).getStyle();
  return (
    <group userData={{ showWhen: "sewn" }}>
      {knots.map(({ knot, loop, length }, k) => (
        <group key={k}>
          <mesh position={knot} raycast={() => undefined} castShadow>
            <sphereGeometry args={[knotRadiusM, 16, 12]} />
            <meshStandardMaterial color={colour} roughness={0.55} />
          </mesh>
          <mesh matrix={loop} matrixAutoUpdate={false} raycast={() => undefined}>
            <boxGeometry args={[length, loopWidthM, LOOP_THICK_M]} />
            <meshStandardMaterial color={colour} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
