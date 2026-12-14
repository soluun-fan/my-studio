"use client";

import { Line } from "@react-three/drei";
import type { DeelWornMesh } from "@/types/deelFitting";
import type { DeelColours } from "@/types/deelPattern";
import PlainMeshObject from "./PlainMeshObject";

/** The parametric worn deel (body, sleeves, collar, band cuffs and the энгэр line) in its fabric colours; collar and cuffs in the trim colour. */
export default function DeelWornModel({ worn, colours }: { worn: DeelWornMesh; colours: DeelColours }) {
  const trim = colours.accent ?? colours.main;
  return (
    <group>
      <PlainMeshObject mesh={worn.body} color={colours.main} roughness={0.5} />
      {worn.sleeves.map((sleeve, i) => (
        <PlainMeshObject key={i} mesh={sleeve} color={colours.main} roughness={0.5} />
      ))}
      {worn.collar && <PlainMeshObject mesh={worn.collar} color={trim} roughness={0.45} />}
      {worn.cuffs.map((cuff, i) => (
        <PlainMeshObject key={i} mesh={cuff} color={trim} roughness={0.45} />
      ))}
      <Line points={worn.enger} color={colours.accent ?? "#1c1917"} lineWidth={2.5} />
    </group>
  );
}
