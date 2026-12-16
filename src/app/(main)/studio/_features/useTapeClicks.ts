"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useEffectEvent } from "react";
import { Mesh, Raycaster, Vector2 } from "three";
import type { Object3D } from "three";
import type { TapeHit } from "@/types/tape";

/** A press that moves further than this (px) turns the camera: it is not a click. */
const DRAG_TOLERANCE_PX = 5;

/**
 * Clicks in the 3D window while the tape measure is on: where each met the garment's cloth or the avatar (meshes marked
 * `userData.tape`), the nearest one seen. Read from the canvas itself, so the cloth's own click (select, separate) is not involved.
 */
export function useTapeClicks(isOn: boolean, onHit: (hit: TapeHit) => void) {
  const { gl, camera, scene } = useThree();
  const hitOf = useEffectEvent(onHit);
  useEffect(() => {
    if (!isOn) return;
    const canvas = gl.domElement;
    const raycaster = new Raycaster();
    let pressed: { x: number; y: number } | null = null;
    const down = (event: PointerEvent) => { pressed = { x: event.clientX, y: event.clientY }; };
    const up = (event: PointerEvent) => {
      if (!pressed || Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > DRAG_TOLERANCE_PX) return;
      pressed = null;
      const box = canvas.getBoundingClientRect();
      raycaster.setFromCamera(new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1), camera);
      const targets: Object3D[] = [];
      scene.traverseVisible((node) => { if (node instanceof Mesh && node.userData.tape) targets.push(node); });
      const [hit] = raycaster.intersectObjects(targets, false);
      if (!hit) return;
      hitOf({ point: [hit.point.x, hit.point.y, hit.point.z], isCloth: hit.object.userData.tape === "cloth", isShift: event.shiftKey });
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerup", up);
    document.body.style.cursor = "crosshair";
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerup", up);
      document.body.style.cursor = "";
    };
  }, [isOn, gl, camera, scene]);
}
