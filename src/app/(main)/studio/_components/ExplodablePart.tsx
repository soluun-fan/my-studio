import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Mesh } from "three";
import type { Group, Object3D } from "three";

type ExplodablePartProps = { offset: [number, number, number]; isExploded: boolean; children: React.ReactNode };

const SETTLED = 1e-4;

/** Morph target 0 of each mesh is its flat pattern shape: follow the explode progress. */
const applyProgress = (node: Object3D, progress: number) => {
  if (node instanceof Mesh && node.geometry.morphAttributes.position) {
    if (!node.morphTargetInfluences?.length) node.updateMorphTargets();
    if (node.morphTargetInfluences) node.morphTargetInfluences[0] = progress;
    // Laid flat it is a pattern piece to read: the mannequin's shadow across it looks like a stain in the cloth.
    node.receiveShadow = progress < 0.98;
  }
  if (node.userData.showWhen === "flat") node.visible = progress > 0.98;
  if (node.userData.showWhen === "sewn") node.visible = progress < 0.02;
};

/**
 * Moves its piece between the sewn position and the exploded offset while unfolding it into its
 * flat pattern shape (frame-rate independent easing). Stitching shows only when sewn, pattern lines only when flat.
 */
export default function ExplodablePart({ offset, isExploded, children }: ExplodablePartProps) {
  const group = useRef<Group>(null);
  const progress = useRef(0);

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    const goal = isExploded ? 1 : 0;
    progress.current += (goal - progress.current) * (1 - Math.exp(-delta * 6));
    if (Math.abs(goal - progress.current) < SETTLED) progress.current = goal;
    const done = progress.current;
    node.position.set(offset[0] * done, offset[1] * done, offset[2] * done);
    node.traverse((child) => applyProgress(child, done));
  });

  return <group ref={group}>{children}</group>;
}
