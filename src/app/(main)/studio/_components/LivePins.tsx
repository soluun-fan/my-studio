import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Object3D } from "three";
import type { InstancedMesh } from "three";
import type { LiveClothLink } from "../_features/LiveClothLink";

/** At most this many pins are drawn. */
const MOST = 64;
const HEAD = 0.009;
const place = new Object3D();

/** A pin head (CLO's pins) at each point of the live cloth that is pinned in place. */
export default function LivePins({ link }: { link: LiveClothLink }) {
  const heads = useRef<InstancedMesh>(null);
  useFrame(() => {
    const pins = link.frame?.pins;
    if (!heads.current || !pins) return;
    heads.current.count = Math.min(MOST, pins.length / 3);
    for (let k = 0; k < heads.current.count; k++) {
      place.position.fromArray(pins, k * 3);
      place.updateMatrix();
      heads.current.setMatrixAt(k, place.matrix);
    }
    heads.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={heads} args={[undefined, undefined, MOST]} count={0} frustumCulled={false} renderOrder={2}>
      <sphereGeometry args={[HEAD, 12, 8]} />
      <meshBasicMaterial color="#ff3d7f" depthTest={false} toneMapped={false} />
    </instancedMesh>
  );
}
