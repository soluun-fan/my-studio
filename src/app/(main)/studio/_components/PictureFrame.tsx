"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

type PictureFrameProps = { /** Whether something else draws the canvas (the fold shading); if not, this frame is drawn here. */ isDrawn: boolean; onTaken: (picture: Blob | null) => void };

/**
 * Takes the next frame as a PNG picture. It runs after the canvas has been drawn and reads it at once, while the picture is still in it
 * (the canvas keeps nothing between frames). Mounted for one picture only: while it is, the canvas does not draw by itself.
 */
export default function PictureFrame({ isDrawn, onTaken }: PictureFrameProps) {
  const isTaken = useRef(false);
  useFrame(({ gl, scene, camera }) => {
    if (isTaken.current) return;
    isTaken.current = true;
    if (!isDrawn) gl.render(scene, camera);
    gl.domElement.toBlob(onTaken, "image/png");
  }, 2);
  return null;
}
