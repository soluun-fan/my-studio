"use client";

import { Line } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useRef, useState } from "react";
import { Plane, Vector3 } from "three";
import type { ArmAngles } from "@/types/garment3d";
import type { ArmJoints } from "@/types/mannequin";
import { armPointsOf } from "../_features/armPointsOf";
import { draggedAngles } from "../_features/draggedAngles";

type Part = "elbow" | "wrist";
type ArmHandlesProps = {
  arm: ArmJoints;
  /** The arm's pose now, which a drag starts from. */
  angles: ArmAngles;
  /** While a handle is held, the camera must not turn. */
  onHolding: (isHolding: boolean) => void;
  onPosed: (angles: ArmAngles) => void;
};

const BONE = "#ffb547";
const HANDLE = "#f09aa7";
const HELD = "#ffffff";
/** Drawn over the body and cloth alike, as CLO's X-ray joints. */
const XRAY = { depthTest: false, depthWrite: false, transparent: true } as const;

/** One arm's skeleton seen through the cloth: drag its elbow to turn the arm at the shoulder, its wrist to bend the elbow. */
export default function ArmHandles({ arm, angles, onHolding, onPosed }: ArmHandlesProps) {
  const [held, setHeld] = useState<Part | null>(null);
  const [preview, setPreview] = useState<ArmAngles | null>(null);
  const plane = useRef(new Plane());
  const points = preview ? armPointsOf(arm, preview) : [new Vector3(...arm.joint), new Vector3(...arm.elbow), new Vector3(...arm.wrist)];

  const grab = (part: Part) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    (event.target as Element).setPointerCapture(event.pointerId);
    plane.current.setFromNormalAndCoplanarPoint(event.camera.getWorldDirection(new Vector3()), event.object.getWorldPosition(new Vector3()));
    setHeld(part);
    setPreview(angles);
    onHolding(true);
  };
  const move = (event: ThreeEvent<PointerEvent>) => {
    if (!held) return;
    event.stopPropagation();
    const to = event.ray.intersectPlane(plane.current, new Vector3());
    if (to) setPreview(draggedAngles(arm, angles, held, to));
  };
  const letGo = (event: ThreeEvent<PointerEvent>) => {
    if (!held) return;
    event.stopPropagation();
    (event.target as Element).releasePointerCapture(event.pointerId);
    setHeld(null);
    onHolding(false);
    if (preview) onPosed(preview);
    setPreview(null);
  };

  return (
    <group>
      <Line points={points} color={BONE} lineWidth={2.5} {...XRAY} renderOrder={20} />
      <mesh position={points[0]} renderOrder={21}>
        <sphereGeometry args={[0.012, 16, 12]} />
        <meshBasicMaterial color={BONE} {...XRAY} />
      </mesh>
      {(["elbow", "wrist"] as const).map((part, k) => (
        <mesh
          key={part}
          position={points[k + 1]}
          renderOrder={22}
          userData={{ isJointHandle: true }}
          onPointerDown={grab(part)}
          onPointerMove={move}
          onPointerUp={letGo}
          onPointerOver={() => { document.body.style.cursor = "grab"; }}
          onPointerOut={() => { document.body.style.cursor = ""; }}
        >
          <sphereGeometry args={[0.022, 20, 14]} />
          <meshBasicMaterial color={held === part ? HELD : HANDLE} opacity={0.92} {...XRAY} />
        </mesh>
      ))}
    </group>
  );
}
