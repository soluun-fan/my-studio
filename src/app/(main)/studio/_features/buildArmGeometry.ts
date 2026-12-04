import { BufferGeometry, CurvePath, Float32BufferAttribute, LineCurve3, QuadraticBezierCurve3, Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

const RINGS = 72;
const CAP_RINGS = 10;
const SEGMENTS = 40;

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Limb radius along the arm (share 0 = shoulder ball, 1 = wrist), eased between anatomical landmarks. */
function radiusAt(rig: ArmRig, share: number, elbowShare: number) {
  const { deltoid, bicep, elbow, forearm, wrist } = rig.radii;
  const keys: [number, number][] = [
    [0, deltoid], [elbowShare * 0.22, deltoid * 0.98], [elbowShare * 0.55, bicep], [elbowShare * 0.9, elbow * 1.06],
    [elbowShare, elbow], [elbowShare + (1 - elbowShare) * 0.28, forearm], [1, wrist],
  ];
  let k = 1;
  while (k < keys.length - 1 && keys[k][0] < share) k++;
  const [s0, r0] = keys[k - 1];
  const [s1, r1] = keys[k];
  return r0 + (r1 - r0) * smooth(Math.min(1, Math.max(0, (share - s0) / Math.max(1e-6, s1 - s0))));
}

/**
 * One continuous arm surface swept along the bones (shoulder joint → elbow → wrist, rounded at the elbow), with a round
 * deltoid cap at the top (it overlaps the torso's rounded shoulder) and a closed wrist end under the hand.
 */
export function buildArmGeometry(rig: ArmRig): BufferGeometry {
  // Straight bones with a short rounded bend at the elbow, so the drawn arm matches its collision capsules.
  const bend = Math.min(0.03, rig.joint.distanceTo(rig.elbow) * 0.1, rig.elbow.distanceTo(rig.wrist) * 0.1);
  const intoElbow = rig.elbow.clone().addScaledVector(rig.elbow.clone().sub(rig.joint).normalize(), -bend);
  const outOfElbow = rig.elbow.clone().addScaledVector(rig.wrist.clone().sub(rig.elbow).normalize(), bend);
  const curve = new CurvePath<Vector3>();
  curve.add(new LineCurve3(rig.joint, intoElbow));
  curve.add(new QuadraticBezierCurve3(intoElbow, rig.elbow, outOfElbow));
  curve.add(new LineCurve3(outOfElbow, rig.wrist));
  const upper = rig.joint.distanceTo(rig.elbow);
  const elbowShare = upper / (upper + rig.elbow.distanceTo(rig.wrist));
  const frames = curve.computeFrenetFrames(RINGS, false);
  const rings: { centre: Vector3; tangent: Vector3; normal: Vector3; binormal: Vector3; radius: number }[] = [];
  const frameAt = (i: number) => ({ tangent: frames.tangents[i], normal: frames.normals[i], binormal: frames.binormals[i] });

  // Hemispherical cap above the joint, then the limb, then a cap closing the wrist.
  const top = frameAt(0);
  const topRadius = radiusAt(rig, 0, elbowShare);
  for (let i = CAP_RINGS; i > 0; i--) {
    const angle = (i / CAP_RINGS) * (Math.PI / 2);
    rings.push({ ...top, centre: rig.joint.clone().addScaledVector(top.tangent, -topRadius * Math.sin(angle)), radius: topRadius * Math.cos(angle) });
  }
  for (let i = 0; i <= RINGS; i++) {
    const share = i / RINGS;
    rings.push({ ...frameAt(i), centre: curve.getPointAt(share), radius: radiusAt(rig, share, elbowShare) });
  }
  const end = frameAt(RINGS);
  for (let i = 1; i <= CAP_RINGS; i++) {
    const angle = (i / CAP_RINGS) * (Math.PI / 2);
    rings.push({ ...end, centre: rig.wrist.clone().addScaledVector(end.tangent, rig.radii.wrist * Math.sin(angle)), radius: rig.radii.wrist * Math.cos(angle) });
  }

  const positions: number[] = [];
  for (const ring of rings) {
    for (let s = 0; s <= SEGMENTS; s++) {
      const angle = (s / SEGMENTS) * Math.PI * 2;
      const point = ring.centre.clone()
        .addScaledVector(ring.normal, Math.cos(angle) * ring.radius)
        .addScaledVector(ring.binormal, Math.sin(angle) * ring.radius * 0.94);
      positions.push(point.x, point.y, point.z);
    }
  }
  const indices: number[] = [];
  const stride = SEGMENTS + 1;
  for (let r = 0; r < rings.length - 1; r++) {
    for (let s = 0; s < SEGMENTS; s++) {
      const a = r * stride + s;
      indices.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
