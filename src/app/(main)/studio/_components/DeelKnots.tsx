import { useFrame } from "@react-three/fiber";
import { useContext, useEffect, useMemo, useRef } from "react";
import { type BufferAttribute, type BufferGeometry, IcosahedronGeometry, type InstancedMesh, Vector3 } from "three";
import { DEEL_KNOT_DISPLAY } from "@/lib/deel/deelKnotDisplay";
import { deelKnotHex } from "@/lib/deel/deelKnotHex";
import { deelKnotSpots } from "@/lib/deel/deelKnotSpots";
import { ClothLookContext } from "../_features/ClothLookContext";
import { knotPoses } from "../_features/knotPoses";
import { knotVertices } from "../_features/knotVertices";
import { loopCordGeometry } from "../_features/loopCordGeometry";

/** `isGlossy`: a satin or silk deel, whose knots are gilt when its edging is not another colour. */
type DeelKnotsProps = { geometry: BufferGeometry; isGlossy: boolean };

const { knotRadiusM, loopLengthM, loopWidthM, cordRadiusM, shoulderLoops, liftM } = DEEL_KNOT_DISPLAY;
const noPick = () => undefined;

/**
 * The deel's knot buttons (сампин) and their loops (шилбэ) on the outer front, draped or live (D-74 strips, places
 * `DEEL_KNOT_DISPLAY`): display only, set on the cloth where it hangs, moved with it every frame, never draped. Each a 13 mm knotted
 * ball with a cord loop reaching across the opening; at the shoulder a row of three with long loops. Coloured by `deelKnotHex`.
 */
export default function DeelKnots({ geometry, isGlossy }: DeelKnotsProps) {
  const look = useContext(ClothLookContext), spec = look?.spec;
  const knots = useMemo(() => (spec ? knotVertices(geometry, deelKnotSpots(spec)) : []), [geometry, spec]);
  const shapes = useMemo(() => ({
    knot: new IcosahedronGeometry(knotRadiusM, 1).scale(1, 1, 0.8),
    short: loopCordGeometry(loopLengthM, loopWidthM, cordRadiusM),
    long: loopCordGeometry(shoulderLoops.lengthM, loopWidthM * 0.8, cordRadiusM),
  }), []);
  useEffect(() => () => Object.values(shapes).forEach((shape) => shape.dispose()), [shapes]);
  const balls = useRef<InstancedMesh>(null), shortLoops = useRef<InstancedMesh>(null), longLoops = useRef<InstancedMesh>(null);
  const placed = useRef<{ version: number; knots: typeof knots } | null>(null);
  const longCount = knots.filter(({ isLong }) => isLong).length;
  // Placed again whenever the cloth moves (the live cloth moves every frame), on the cloth as it is now.
  useFrame(() => {
    const version = (geometry.getAttribute("position") as BufferAttribute).version;
    if (!balls.current || (placed.current?.knots === knots && placed.current.version === version)) return;
    placed.current = { version, knots };
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const poses = knotPoses(geometry, knots, geometry.boundingSphere?.center ?? new Vector3(), liftM, knotRadiusM * 0.7);
    let [s, l] = [0, 0];
    poses.forEach(({ knot, loop, isLong }, k) => {
      balls.current?.setMatrixAt(k, knot);
      if (isLong) longLoops.current?.setMatrixAt(l++, loop);
      else shortLoops.current?.setMatrixAt(s++, loop);
    });
    for (const mesh of [balls.current, shortLoops.current, longLoops.current]) if (mesh) mesh.instanceMatrix.needsUpdate = true;
  });
  if (!look || knots.length === 0) return null;
  const colour = deelKnotHex(look.spec, look.dye, isGlossy), metal = colour === DEEL_KNOT_DISPLAY.brassHex;
  const material = <meshStandardMaterial color={colour} roughness={metal ? 0.38 : 0.6} metalness={metal ? 0.55 : 0} flatShading />;
  return (
    <group userData={{ showWhen: "sewn" }}>
      <instancedMesh key={`k${knots.length}`} ref={balls} args={[shapes.knot, undefined, knots.length]} raycast={noPick} castShadow frustumCulled={false}>{material}</instancedMesh>
      {knots.length > longCount && (
        <instancedMesh key={`s${knots.length - longCount}`} ref={shortLoops} args={[shapes.short, undefined, knots.length - longCount]} raycast={noPick} frustumCulled={false}>
          <meshStandardMaterial color={colour} roughness={metal ? 0.45 : 0.7} metalness={metal ? 0.4 : 0} />
        </instancedMesh>
      )}
      {longCount > 0 && (
        <instancedMesh key={`l${longCount}`} ref={longLoops} args={[shapes.long, undefined, longCount]} raycast={noPick} frustumCulled={false}>
          <meshStandardMaterial color={colour} roughness={metal ? 0.45 : 0.7} metalness={metal ? 0.4 : 0} />
        </instancedMesh>
      )}
    </group>
  );
}
