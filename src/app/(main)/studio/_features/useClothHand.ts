"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Plane, Raycaster, Vector2, Vector3 } from "three";
import type { LiveClothLink } from "./LiveClothLink";

/** Pressing on live cloth takes hold of it: it follows the pointer, level with the screen, until let go. The camera keeps still meanwhile.
 * While `isPinning`, the cloth stays pinned where it is let go. */
export function useClothHand(link: LiveClothLink, isPinning: boolean) {
  const get = useThree((state) => state.get);
  const letGo = useRef<(() => void) | null>(null);
  useEffect(() => () => letGo.current?.(), [link]);

  return (event: ThreeEvent<PointerEvent>, first: number) => {
    if (event.button !== 0 || !event.face || !link.frame || link.frame.phase === "sewing") return;
    event.stopPropagation();
    const { camera, gl, controls } = get();
    const at = event.point.clone(), { positions } = link.frame, corner = new Vector3();
    const { a, b, c } = event.face;
    const nearest = [a, b, c].map((local) => ({ point: first + local, away: corner.fromArray(positions, (first + local) * 3).distanceTo(at) })).sort((one, other) => one.away - other.away)[0].point;
    const plane = new Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new Vector3()), at);
    const orbit = controls as { enabled: boolean } | null;
    const ray = new Raycaster(), spot = new Vector3();
    const move = (moved: PointerEvent) => {
      const box = gl.domElement.getBoundingClientRect();
      ray.setFromCamera(new Vector2(((moved.clientX - box.left) / box.width) * 2 - 1, 1 - ((moved.clientY - box.top) / box.height) * 2), camera);
      if (ray.ray.intersectPlane(plane, spot)) link.drag([spot.x, spot.y, spot.z]);
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (orbit) orbit.enabled = true;
      document.body.style.cursor = "";
      link.release(isPinning);
      letGo.current = null;
    };
    letGo.current?.();
    letGo.current = end;
    if (orbit) orbit.enabled = false;
    document.body.style.cursor = "grabbing";
    link.grab(nearest);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };
}
