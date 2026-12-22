"use client";

import { useGLTF } from "@react-three/drei";

/** The owner's finished хантааз model with its dress form and stand (D-77), as it was made. */
export default function ReadyModel() {
  const { scene } = useGLTF("/models/khantaaz.glb");
  return <primitive object={scene} />;
}
