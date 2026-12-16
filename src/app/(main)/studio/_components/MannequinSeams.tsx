import { Line } from "@react-three/drei";
import { useMemo } from "react";
import type { MannequinMesh } from "@/types/mannequin";
import { mannequinSeams } from "../_features/mannequinSeams";

/** A faint grey, as the joins of a white display mannequin show. */
const SEAM = "#b8b4ad";

/** The lines where a display mannequin's arms and legs come apart: shoulders, elbows, wrists and hips. */
export default function MannequinSeams({ mesh }: { mesh: MannequinMesh }) {
  const seams = useMemo(() => mannequinSeams(mesh), [mesh]);
  return <>{seams.map((points, k) => <Line key={k} points={points} color={SEAM} lineWidth={1.1} />)}</>;
}
