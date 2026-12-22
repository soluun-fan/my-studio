import { useMemo } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DrapedGarment } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";
import { edgeRings } from "../_features/edgeRings";
import { freeEdgeLines } from "../_features/freeEdgeLines";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { patchPanelsOf } from "../_features/patchPanelsOf";
import { shapeGhosts } from "../_features/shapeGhosts";
import { shapeName } from "../_features/shapeName";
import { useShape } from "../_features/useShape";
import { useShownPieces } from "../_features/useShownPieces";
import EdgeGrips from "./EdgeGrips";
import PatchGrips from "./PatchGrips";
import ShapeGhost from "./ShapeGhost";

type ShapeLayer3DProps = { spec: GarmentSpec; garment: DrapedGarment | null; live: LiveClothLink | null; /** The body's waist (m): where a dress cut in one takes a part. */ waistY: number };

/**
 * Shaping on the 3D garment: what the cloth on screen still lacks is previewed at once (`shapeGhosts`), and what is picked has a
 * few grips to pull. The garment itself is draped again only when a grip is let go.
 */
export default function ShapeLayer3D({ spec, garment, live, waistY }: ShapeLayer3DProps) {
  const shape = useShape(), t = useDictionary().shaping;
  const shown = useShownPieces(spec, garment, live, Boolean(shape?.draft));
  const edges = useMemo(() => (shown ? edgeRings(shown.pieces, shown.spec.addedParts ?? [], waistY) : null), [shown, waistY]);
  const now = shape?.draft ?? shape?.spec;
  const ghosts = useMemo(() => (shown && edges && now ? shapeGhosts(now, shown.spec, shown.pieces, edges) : null), [now, shown, edges]);
  const target = shape?.target, on = target?.kind === "part" ? target.id : target?.kind === "length" ? "hem" : target ? "sleeveHem" : null;
  // The draped edge itself is outlined where the cloth hangs as designed; elsewhere the preview's.
  const lines = useMemo(() => (on && shown && edges?.[on] && ghosts?.rings[on] === edges[on] ? freeEdgeLines(on, shown.pieces, shown.spec.addedParts ?? [], edges[on]) : []), [on, shown, edges, ghosts]);
  if (!shape || !now || !shown || !ghosts) return null;

  const name = target ? shapeName(now, target, t).name : "";
  const part = target?.kind === "part" ? now.addedParts?.find(({ id }) => id === target.id) : undefined;
  const panels = part?.kind === "patch" ? patchPanelsOf(part.on, shown.pieces) : [];
  const pickedId = target?.kind === "part" ? target.id : target?.kind;
  const rings = on ? ghosts.rings[on] : undefined;
  return (
    <group>
      {ghosts.sheets.map(({ key, id, sheet }) => <ShapeGhost key={key} sheet={sheet} isPicked={id === pickedId} />)}
      {part?.kind === "patch" && panels.length > 0 && <PatchGrips key={part.id} patch={part} panels={panels} name={name} shape={shape} t={t} />}
      {target && part?.kind !== "patch" && rings && rings.length > 0 && <EdgeGrips key={pickedId} rings={rings} lines={lines} target={target} now={now} name={name} shape={shape} t={t} />}
    </group>
  );
}
