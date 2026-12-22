"use client";

import { sashNotions } from "@/lib/trims/sashNotions";
import { useMemo, useState } from "react";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { useDrawnOnlyCommand } from "./useDrawnOnlyCommand";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import type { GarmentKind, GarmentSpec, MeasurementKey, StyleOptions } from "@/types/pattern";
import { buildSewingSteps } from "./buildSewingSteps";
import { useFreePieces } from "./useFreePieces";
import { useOutlineEdits } from "./useOutlineEdits";
import { useSeams } from "./useSeams";
import { useGraphicStudio } from "./useGraphicStudio";
import { useInternalLineStudio } from "./useInternalLineStudio";
import { withSeamsFollowed } from "./withSeamsFollowed";
import { estimateFabrics } from "@/lib/colourParts/estimateFabrics";
import { trimNotions } from "@/lib/trims/trimNotions";
import { trimSteps } from "@/lib/trims/trimSteps";
import { withoutBoughtTrims } from "@/lib/trims/withoutBoughtTrims";
import { withHeadOpening } from "@/lib/pattern/withHeadOpening";
import type { FabricId, FabricPrint } from "@/types/fabric";
import { withPrintRepeat } from "@/lib/prints/withPrintRepeat";

/**
 * Garment spec plus everything derived from it (pattern, steps, yardage), recalculated live. The spec given out is the one that
 * can be sewn in `material`: a woven neck smaller than the head gets its back zip here (P2.2), so the 2D, the 3D, the export
 * and the photo path all see it, and choosing a knit takes it away again.
 */
export function useStudioState(initialSpec: GarmentSpec, stepText: Dictionary["sewing"], material: FabricId, print: FabricPrint = "plain") {
  const [edited, setSpec] = useState<GarmentSpec>(initialSpec);
  const spec = useMemo(() => withHeadOpening(edited, material), [edited, material]);

  const pattern = useMemo(() => draftPattern(spec), [spec]);
  // Trims (D-64): bought belts leave the fabric needed and are listed beside it; every trim gets its own sewing step. Pieces cut
  // in another colour (D-80) are counted in their own cloth (D-90).
  const notions = useMemo(() => trimNotions(spec, pattern), [spec, pattern]);
  const yardage = useMemo(() => {
    // A leather or silver-plated belt worn over a sash is bought too (D-91).
    const bought = [...notions.filter((notion) => notion.kind === "zipper" || notion.isBought), ...sashNotions(spec, stepText.trims.boughtBelts)];
    return { ...withPrintRepeat(estimateFabrics(withoutBoughtTrims(pattern, spec), spec.prints?.pieces), pattern, print, spec.prints), ...(bought.length ? { alsoNeeded: bought } : {}) };
  }, [pattern, spec, notions, print, stepText.trims.boughtBelts]);
  const steps = useMemo(() => [...buildSewingSteps(spec, stepText, yardage.layout), ...trimSteps(notions, stepText.trims)], [spec, stepText, yardage.layout, notions]);

  const setMeasurement = (key: MeasurementKey, value: number) =>
    setSpec((prev) => ({ ...prev, measurements: { ...prev.measurements, [key]: value } }));

  const setKind = (kind: GarmentKind) => setSpec((prev) => applyGarmentKind(prev, kind));
  useDrawnOnlyCommand(spec, setSpec);

  const setStyle = <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) =>
    setSpec((prev) => ({ ...prev, style: { ...prev.style, [key]: value } }));

  /** Outline points dragged, added and parts bent in the 2D pattern, and every one of those put back. */
  const outline = useOutlineEdits(setSpec);
  const freePieces = useFreePieces(spec, setSpec), seams = useSeams(setSpec), internalLines = useInternalLineStudio(spec, setSpec), graphics = useGraphicStudio(spec, setSpec);
  const resetPoints = () => setSpec((prev) => withSeamsFollowed(prev, { ...prev, pointMoves: undefined, outlineEdits: undefined }));

  return { spec, pattern, steps, yardage, setSpec, setKind, setMeasurement, setStyle, ...outline, resetPoints, freePieces, seams, internalLines, graphics };
}
