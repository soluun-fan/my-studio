"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useMemo, useRef } from "react";
import { CatmullRomCurve3, type Group, Quaternion, Vector3 } from "three";
import type { SewAction, SewPath, SewRig } from "@/types/sewAlong";
import type { SewNow } from "../_features/sewNow";
import { sewPathAt } from "../_features/sewPathAt";

/** The needle's length and thickness (m): drawn larger than life, so it reads across a room. */
const LENGTH = 0.1, THICK = 0.0034;
/** How far (m) it dips in and out of the cloth as it stitches, and how many stitches a second. */
const DIP = 0.006, STITCHES = 3.2;
const UP = new Vector3(0, 1, 0);

type SewAlongNeedleProps = { rig: SewRig; order: SewAction[]; now: RefObject<SewNow>; path: SewPath; step: number };

/** A needle running along one path during its step, stitching in and out of the cloth; hidden at other times. */
export default function SewAlongNeedle({ rig, order, now, path, step }: SewAlongNeedleProps) {
  const needle = useRef<Group>(null);
  const curve = useMemo(() => (path.length > 1 ? new CatmullRomCurve3(sewPathAt(rig, order, { step, needle: 1 }, path), false, "centripetal") : null), [rig, order, step, path]);
  const turn = useMemo(() => new Quaternion(), []);

  useFrame(({ clock }) => {
    const target = needle.current;
    if (!target || !curve) return;
    const { state, camera } = now.current;
    target.visible = state.step === step && camera >= 1 && state.needle < 1;
    if (!target.visible) return;
    const at = curve.getPointAt(state.needle), along = curve.getTangentAt(state.needle);
    const out = new Vector3(at.x, 0, at.z).normalize();
    const dip = DIP * Math.abs(Math.sin(clock.elapsedTime * Math.PI * STITCHES));
    target.position.copy(at).addScaledVector(out, LENGTH * 0.35 + dip);
    // Tilted from the seam line out of the cloth, as a hand holds it.
    turn.setFromUnitVectors(UP, along.clone().multiplyScalar(-0.45).add(out).normalize());
    target.quaternion.copy(turn);
  });

  return (
    <group ref={needle} visible={false}>
      <mesh castShadow>
        <cylinderGeometry args={[THICK * 0.55, THICK, LENGTH, 12]} />
        <meshStandardMaterial color="#f5f7fa" emissive="#9aa4b0" emissiveIntensity={0.35} metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh position-y={-LENGTH / 2} rotation-x={Math.PI}>
        <coneGeometry args={[THICK, THICK * 6, 12]} />
        <meshStandardMaterial color="#f5f7fa" emissive="#9aa4b0" emissiveIntensity={0.35} metalness={0.8} roughness={0.22} />
      </mesh>
    </group>
  );
}
