"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useRef } from "react";
import { CatmullRomCurve3, type Mesh, TubeGeometry } from "three";
import type { SewAction, SewPath, SewRig } from "@/types/sewAlong";
import type { SewNow } from "../_features/sewNow";
import { sewPathAt } from "../_features/sewPathAt";

/** Lengthwise and round segments of the drawn tube. */
const SEGMENTS = 120, ROUND = 6;
/** Stands off the cloth by this much (m) toward the outside, so it is not hidden in it. */
const PROUD = 0.0015;

type SewAlongThreadProps = {
  rig: SewRig; order: SewAction[]; now: RefObject<SewNow>; path: SewPath; action: SewAction;
  radius: number; color: string; metalness?: number; roughness?: number;
};

/**
 * A sewn line drawn along one needle path: the thread, or the gold piping. It grows behind the needle during its step, stays
 * afterwards and moves with the cloth it lies on; before its step it is not drawn.
 */
export default function SewAlongThread({ rig, order, now, path, action, radius, color, metalness = 0, roughness = 0.6 }: SewAlongThreadProps) {
  const mesh = useRef<Mesh>(null);
  const drawn = useRef("");
  useEffect(() => () => { mesh.current?.geometry.dispose(); }, []);

  useFrame(() => {
    const target = mesh.current;
    if (!target || path.length < 2) return;
    const { state } = now.current;
    const step = order.indexOf(action);
    target.visible = step <= state.step;
    if (!target.visible) return;
    const isCurrent = step === state.step;
    const key = `${state.step}:${state.needle.toFixed(4)}`;
    if (key === drawn.current) return;
    drawn.current = key;
    // The needle's own step: the line is where the cloth will be once sewn there; later, wherever the cloth now is.
    const points = sewPathAt(rig, order, isCurrent ? { step: state.step, needle: 1 } : state, path).map((p) => {
      const out = Math.hypot(p.x, p.z) || 1;
      return p.set(p.x + (p.x / out) * PROUD, p.y, p.z + (p.z / out) * PROUD);
    });
    const tube = new TubeGeometry(new CatmullRomCurve3(points, false, "centripetal"), SEGMENTS, radius, ROUND, false);
    if (isCurrent) tube.setDrawRange(0, Math.floor(SEGMENTS * state.needle) * ROUND * 6);
    target.geometry.dispose();
    target.geometry = tube;
  });

  return (
    <mesh ref={mesh} visible={false} castShadow>
      <bufferGeometry />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}
