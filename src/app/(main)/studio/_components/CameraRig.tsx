import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { PerspectiveCamera, Vector3 } from "three";
import type { DrapedGarment } from "@/types/drape";
import type { CameraView, ViewerFrame } from "@/types/garment3d";
import { detailPoint } from "../_features/detailPoint";
import { viewerCameraPose } from "../_features/viewerCameraPose";

type OrbitTarget = { target: Vector3; update: () => void };
type CameraRigProps = {
  view: CameraView;
  request: number;
  frame: ViewerFrame;
  garment: DrapedGarment | null;
  isExploded: boolean;
  controls: React.RefObject<OrbitTarget | null>;
};

/** Glide the camera, its lens and its orbit centre to a garment view or a fabric surface close-up. */
export default function CameraRig({ view, request, frame, garment, isExploded, controls }: CameraRigProps) {
  const aspect = useThree((state) => state.size.width / state.size.height);
  const goal = useRef<ReturnType<typeof viewerCameraPose> | null>(null);

  // Only the close-up follows the cloth; the other views stay put when a new garment arrives.
  const closeUp = view === "detail" && !isExploded ? garment : null;
  useEffect(() => {
    goal.current = viewerCameraPose(view, frame, isExploded, detailPoint(closeUp, frame.detailY), aspect);
  }, [view, request, frame, isExploded, closeUp, aspect]);

  useFrame((state, delta) => {
    const destination = goal.current;
    if (!destination || !controls.current) return;
    const camera = state.camera as PerspectiveCamera;
    const step = 1 - Math.exp(-delta * 7);
    camera.position.lerp(destination.position, step);
    controls.current.target.lerp(destination.target, step);
    camera.fov += (destination.fov - camera.fov) * step;
    camera.updateProjectionMatrix();
    controls.current.update();
    if (camera.position.distanceTo(destination.position) < 0.0002 && controls.current.target.distanceTo(destination.target) < 0.0002) goal.current = null;
  });
  return null;
}
