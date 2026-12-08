"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import type { PerspectiveCamera } from "three";
import { createDepthShading } from "../_features/createDepthShading";

/** Takes over drawing the canvas, adding the shade that gathers in folds. Leave it out and the canvas draws itself without. */
export default function DepthShading() {
  const gl = useThree((state) => state.gl), scene = useThree((state) => state.scene), camera = useThree((state) => state.camera);
  const shading = useMemo(() => createDepthShading(gl, scene, camera as PerspectiveCamera), [gl, scene, camera]);
  useEffect(() => () => shading.dispose(), [shading]);
  // A priority above 0 tells the canvas not to draw by itself.
  useFrame(() => shading.draw(), 1);
  return null;
}
