import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { PerspectiveCamera, Vector3 } from "three";
import type { CameraView, ViewerFrame } from "@/types/garment3d";
import { viewerCameraPose } from "../_features/viewerCameraPose";

type OrbitTarget = { target: Vector3; update: () => void };
type CameraRigProps = {
  view: CameraView;
  request: number;
  frame: ViewerFrame;
  controls: React.RefObject<OrbitTarget | null>;
};

/** Glide the camera, its lens and its orbit centre to a garment view. */
export default function CameraRig({ view, request, frame, controls }: CameraRigProps) {
  const aspect = useThree((state) => state.size.width / state.size.height);
  const goal = useRef<ReturnType<typeof viewerCameraPose> | null>(null);
  const get = useThree((state) => state.get);
  const asked = useRef<string | null>(null);

  // The view stays put when a new garment arrives.
  useEffect(() => {
    const pose = viewerCameraPose(view, frame, aspect);
    // A garment made longer while the user looks at it from their own side keeps that side: only the distance and height change.
    const ask = JSON.stringify([view, request]), isSameView = asked.current === ask;
    asked.current = ask;
    if (isSameView && controls.current) {
      const away = get().camera.position.clone().sub(controls.current.target);
      if (away.length() > 0.01) pose.position.copy(away.setLength(pose.position.distanceTo(pose.target)).add(pose.target));
    }
    goal.current = pose;
  }, [view, request, frame, aspect, controls, get]);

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
