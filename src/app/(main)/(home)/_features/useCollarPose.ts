"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Mesh } from "three";
import type { ClothLine, StoryFrame } from "@/types/clothStory";
import { posePoint } from "./posePoint";

/** Standing collar height (mm) at the back; it is lower towards the front ends (docs/drafting/deel.md §2 step 19). */
const COLLAR_HEIGHT = 40;
/** How far the top edge leans in towards the neck's middle (share of the way). */
const LEAN = 0.12;
const at = new Float32Array(3);

/**
 * Raises the standing collar (босоо зах) from the neck line of the posed garment: a band of two rows of the ring,
 * the top leaning in towards the ring's own middle. Grows with the finishing (`trim`); a display of the collar, not its drafted shape.
 */
export function useCollarPose(story: RefObject<StoryFrame>, neck: ClothLine, mesh: RefObject<Mesh | null>) {
  useFrame(() => {
    if (!mesh.current) return;
    const { state, time, changed } = story.current;
    const visible = state.trim > 0.01;
    Object.assign(mesh.current, { visible });
    if (!visible || !changed) return;
    const position = mesh.current.geometry.getAttribute("position");
    const out = position.array as Float32Array;
    const count = neck.points.length;
    let middleX = 0;
    let middleZ = 0;
    neck.points.forEach((p, i) => {
      posePoint(p.u, p.v, p.depth, 0.5, state, time, at, 0);
      out.set(at, i * 3);
      middleX += at[0] / count;
      middleZ += at[2] / count;
    });
    for (let i = 0; i < count; i++) {
      const height = (COLLAR_HEIGHT * (0.72 + 0.28 * Math.sin((Math.PI * i) / (count - 1))) * state.trim) / 1000;
      const [x, y, z] = [out[i * 3], out[i * 3 + 1], out[i * 3 + 2]];
      out[(count + i) * 3] = x + (middleX - x) * LEAN;
      out[(count + i) * 3 + 1] = y + height;
      out[(count + i) * 3 + 2] = z + (middleZ - z) * LEAN;
    }
    position.needsUpdate = true;
    mesh.current.geometry.computeVertexNormals();
  }, -1);
}
