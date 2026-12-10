"use client";

import { OrbitControls } from "@react-three/drei";
import DeelWornModel from "@/components/deel/DeelWornModel";
import PlainMeshObject from "@/components/deel/PlainMeshObject";
import type { DeelWornMesh, PlainMesh } from "@/types/deelFitting";
import type { DeelColours } from "@/types/deelPattern";
import CameraRig from "./CameraRig";
import type { FittingView } from "./CameraRig";

type DeelFittingSceneProps = { mannequin: PlainMesh[]; worn: DeelWornMesh | null; colours: DeelColours; view: FittingView; turn: number };

/** Lights, the mannequin, the deel on it (body, sleeves, collar, band cuffs, энгэр line) and the orbit camera. */
export default function DeelFittingScene({ mannequin, worn, colours, view, turn }: DeelFittingSceneProps) {
  return (
    <>
      <color attach="background" args={["#f4f1eb"]} />
      <hemisphereLight args={["#ffffff", "#b9ad98", 1.1]} />
      <directionalLight position={[2.2, 3, 3]} intensity={1.7} />
      <directionalLight position={[-3, 2, -2.5]} intensity={0.7} />
      {mannequin.map((mesh, i) => (
        <PlainMeshObject key={i} mesh={mesh} color="#dedad3" roughness={0.85} />
      ))}
      {worn && <DeelWornModel worn={worn} colours={colours} />}
      <OrbitControls makeDefault target={[0, 0.95, 0]} minDistance={1.2} maxDistance={5} enablePan={false} />
      <CameraRig view={view} turn={turn} />
    </>
  );
}
