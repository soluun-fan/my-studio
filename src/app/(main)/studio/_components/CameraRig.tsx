import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Vector3 } from "three";
import type { CameraView, TorsoProfile } from "@/types/garment3d";
import { viewerCameraPose } from "../_features/viewerCameraPose";

type OrbitTarget = { target: Vector3; update: () => void };
type CameraRigProps = {
  view: CameraView;
  request: number;
  profile: TorsoProfile;
  isExploded: boolean;
  controls: React.RefObject<OrbitTarget | null>;
};

/** Glide both the camera and its orbit centre to a garment view or a fabric surface close-up. */
export default function CameraRig({ view, request, profile, isExploded, controls }: CameraRigProps) {
  const camera = useThree((state) => state.camera);
  const goal = useRef<ReturnType<typeof viewerCameraPose> | null>(null);

  useEffect(() => {
    goal.current = viewerCameraPose(view, profile, isExploded);
  }, [view, request, profile, isExploded]);

  useFrame((_, delta) => {
    const destination = goal.current;
    if (!destination || !controls.current) return;
    const step = 1 - Math.exp(-delta * 7);
    camera.position.lerp(destination.position, step);
    controls.current.target.lerp(destination.target, step);
    controls.current.update();
    if (camera.position.distanceTo(destination.position) < 0.0002 && controls.current.target.distanceTo(destination.target) < 0.0002) goal.current = null;
  });
  return null;
}
