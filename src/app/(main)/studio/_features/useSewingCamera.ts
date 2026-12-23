"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useRef } from "react";
import { Vector3 } from "three";
import { VIEWER } from "@/lib/constants";
import type { LiveClothLink } from "./LiveClothLink";
import { shotPose } from "./shotPose";
import { VEST_STAGE_SHOTS } from "./vestStageShots";

/** What the camera's orbit controls offer here: their centre, an update, and word of the user taking hold. */
type Controls = { target: Vector3; update: () => void; addEventListener: (type: "start", listener: () => void) => void; removeEventListener: (type: "start", listener: () => void) => void };

/** Seconds: a glide to a step's shot; the turn round the finished garment. Its distance (m) and height above its middle. */
const GLIDE = 0.8, TURN = 6, TURN_DISTANCE = VIEWER.cameraDistance, TURN_RISE = 0.1;

type Move = { start: number; fromPosition: Vector3; fromTarget: Vector3 } & ({ kind: "glide"; position: Vector3; target: Vector3 } | { kind: "turn"; center: Vector3 });

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

/** The middle of all the cloth: what the turn at the end goes round. */
const middleOf = (positions: Float32Array) => {
  const middle = new Vector3();
  for (let i = 0; i < positions.length; i += 3) { middle.x += positions[i]; middle.y += positions[i + 1]; middle.z += positions[i + 2]; }
  return middle.divideScalar(Math.max(1, positions.length / 3));
};

/**
 * The camera of «Амьдаар оёх» on a garment sewn step by step (owner, 2026-12-23): at each step it glides in 0.8 s (eased) to what is
 * being sewn (`VEST_STAGE_SHOTS`); once all is sewn it draws back and goes once slowly round the garment (6 s). The moment the user
 * drags the view it lets go for the rest of the run. Off when `isStill` (the person asked for less motion).
 */
export function useSewingCamera(link: LiveClothLink, controls: RefObject<Controls | null>, isStill: boolean): void {
  const move = useRef<Move | null>(null);
  const seen = useRef({ index: -1, isDone: false });
  const isLetGo = useRef(false);

  // A new run (Sew again) starts with the camera moving again.
  useEffect(() => { move.current = null; seen.current = { index: -1, isDone: false }; isLetGo.current = false; }, [link]);

  useEffect(() => {
    const held = controls.current;
    if (!held) return;
    const letGo = () => { isLetGo.current = true; move.current = null; };
    held.addEventListener("start", letGo);
    return () => held.removeEventListener("start", letGo);
  }, [controls]);

  useFrame((state) => {
    const held = controls.current, frame = link.frame;
    if (!held || !frame || isStill || isLetGo.current || link.stages?.length !== VEST_STAGE_SHOTS.length) return;
    const now = state.clock.elapsedTime, camera = state.camera, stage = frame.stage;
    const from = { start: now, fromPosition: camera.position.clone(), fromTarget: held.target.clone() };
    if (stage && stage.index !== seen.current.index) {
      seen.current = { index: stage.index, isDone: false };
      const shot = VEST_STAGE_SHOTS[stage.index], pose = shot && shotPose(link, stage.index, shot);
      if (pose) move.current = { ...from, kind: "glide", ...pose };
    }
    if (!stage && seen.current.index >= 0 && !seen.current.isDone) {
      seen.current = { ...seen.current, isDone: true };
      move.current = { ...from, kind: "turn", center: middleOf(frame.positions) };
    }
    const going = move.current;
    if (!going) return;
    if (going.kind === "glide") {
      const k = ease(Math.min(1, (now - going.start) / GLIDE));
      camera.position.lerpVectors(going.fromPosition, going.position, k);
      held.target.lerpVectors(going.fromTarget, going.target, k);
      if (k >= 1) move.current = null;
    } else {
      const k = Math.min(1, (now - going.start) / TURN), back = ease(Math.min(1, (now - going.start) / GLIDE));
      const away = going.fromPosition.clone().sub(going.fromTarget), startAngle = Math.atan2(away.x, away.z), angle = startAngle + Math.PI * 2 * ease(k);
      const reach = Math.hypot(away.x, away.z) + (TURN_DISTANCE - Math.hypot(away.x, away.z)) * back;
      held.target.lerpVectors(going.fromTarget, going.center, back);
      camera.position.set(held.target.x + Math.sin(angle) * reach, held.target.y + away.y + (TURN_RISE - away.y) * back, held.target.z + Math.cos(angle) * reach);
      if (k >= 1) move.current = null;
    }
    camera.lookAt(held.target);
    held.update();
  });
}
