"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { AdditiveBlending, type Group } from "three";
import { buttonsShut } from "../_features/buttonsShut";
import type { LiveClothLink } from "../_features/LiveClothLink";

/** A sparkle's length (s), how far its sparks fly (m), and how many there are; at most this many sparkles at once. */
const SPARKLE = 0.4, REACH = 0.03, SPARKS = 8, SLOTS = 4;
const GOLD = "#ffd56b";

/**
 * A small gold sparkle (0.4 s) where each button of the хантааз snaps shut in «Амьдаар оёх» (owner, 2026-12-23): a flash and sparks
 * flying out, at the moment its snap is heard (`buttonsShut`). Left out for people who asked for less motion (not mounted).
 */
export default function ButtonSparkles({ link }: { link: LiveClothLink }) {
  const slots = useRef<(Group | null)[]>([]);
  const started = useRef<number[]>([]);
  const shownFor = useRef({ link, count: 0 });

  useFrame((state) => {
    const now = state.clock.elapsedTime, shut = buttonsShut(link, link.frame?.stage);
    if (shownFor.current.link !== link || shut.length < shownFor.current.count) shownFor.current = { link, count: 0 };
    for (; shownFor.current.count < shut.length; shownFor.current.count++) {
      const slot = shownFor.current.count % SLOTS;
      slots.current[slot]?.position.set(...shut[shownFor.current.count]);
      started.current[slot] = now;
    }
    slots.current.forEach((group, slot) => {
      if (!group) return;
      const age = (now - (started.current[slot] ?? -1)) / SPARKLE;
      group.visible = age >= 0 && age < 1;
      if (!group.visible) return;
      group.children.forEach((child, k) => {
        if (k === 0) { child.scale.setScalar(0.4 + age * 1.6); return; }
        const turn = ((k - 1) / SPARKS) * Math.PI * 2;
        child.position.set(Math.cos(turn) * REACH * age, Math.sin(turn) * REACH * age, 0.004);
      });
      group.traverse((child) => { const material = (child as { material?: { opacity: number } }).material; if (material) material.opacity = 1 - age; });
    });
  });

  return Array.from({ length: SLOTS }, (_, slot) => (
    <group key={slot} ref={(group) => { slots.current[slot] = group; }} visible={false} renderOrder={5}>
      <mesh>
        <sphereGeometry args={[0.008, 12, 8]} />
        <meshBasicMaterial color={GOLD} toneMapped={false} transparent depthTest={false} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      {Array.from({ length: SPARKS }, (_, k) => (
        <mesh key={k}>
          <sphereGeometry args={[0.0022, 6, 4]} />
          <meshBasicMaterial color={GOLD} toneMapped={false} transparent depthTest={false} depthWrite={false} blending={AdditiveBlending} />
        </mesh>
      ))}
    </group>
  ));
}
