"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import type { Group } from "three";
import type { SewAction } from "@/types/sewAlong";
import type { SewNow } from "../_features/sewNow";
import { smoothStep } from "../_features/smoothStep";

/** A knot button's radius and its loop's (m), drawn a little larger than life. */
const KNOT = 0.0065, LOOP = 0.009;

type SewAlongButtonsProps = { buttons: [number, number, number][]; order: SewAction[]; now: RefObject<SewNow> };

/** The gold knot buttons (товч) with their loops (шилбэ): each pops on in turn during the last step, then stays. */
export default function SewAlongButtons({ buttons, order, now }: SewAlongButtonsProps) {
  const group = useRef<Group>(null);
  const step = order.indexOf("finish");

  useFrame(() => {
    const { state } = now.current;
    group.current?.children.forEach((button, k) => {
      const shown = step < 0 || state.step > step ? 1 : state.step < step ? 0 : smoothStep((state.needle - k / buttons.length) * buttons.length * 1.6);
      button.visible = shown > 0;
      button.scale.setScalar(Math.max(0.001, shown * (1 + 0.25 * Math.sin(shown * Math.PI))));
    });
  });

  return (
    <group ref={group}>
      {buttons.map((at, k) => (
        <group key={k} position={at} visible={false}>
          <mesh castShadow>
            <sphereGeometry args={[KNOT, 20, 16]} />
            <meshStandardMaterial color="#d8b25a" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position-x={-LOOP} rotation-y={Math.PI / 2}>
            <torusGeometry args={[LOOP * 0.6, 0.0016, 8, 24]} />
            <meshStandardMaterial color="#c9a14c" metalness={0.8} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
