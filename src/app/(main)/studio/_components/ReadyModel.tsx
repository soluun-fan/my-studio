"use client";

import { VEST_MODEL_URL } from "../_features/vestModelUrl";
import { useGLTF } from "@react-three/drei";

/** The owner's finished хантааз model with its dress form and stand (D-77), as it was made. */
export default function ReadyModel() {
  const { scene } = useGLTF(VEST_MODEL_URL);
  return <primitive object={scene} />;
}
