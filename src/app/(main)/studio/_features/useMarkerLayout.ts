"use client";

import { useMemo, useState } from "react";
import { FABRIC_WIDTH_CM } from "@/lib/constants";
import { layMarker } from "@/lib/marker/layMarker";
import { withoutRibBands } from "@/lib/pattern/withoutRibBands";
import type { FabricId } from "@/types/fabric";
import type { PatternPiece } from "@/types/pattern";

/** Fabrics with a pile that looks different each way: their pieces must all point one way on the marker. */
const NAPPED_FABRICS: readonly FabricId[] = ["velvet", "corduroy", "suede"];

/** What the marker window lets the user set: fabric width (cm), shrinkage along and across (%), and nap. */
export type MarkerSettings = { widthCm: number; shrinkLengthPct: number; shrinkWidthPct: number; hasNap: boolean };

/**
 * The cutting marker (plan I5) of the studio's pieces, without the rib bands (cut apart, as `estimateYardage` leaves
 * them out), laid again whenever a setting or the pattern changes. Nap starts on for velvet, corduroy and suede.
 */
export function useMarkerLayout(pieces: PatternPiece[], material: FabricId) {
  const [settings, setSettings] = useState<MarkerSettings>(() => ({
    widthCm: FABRIC_WIDTH_CM, shrinkLengthPct: 0, shrinkWidthPct: 0, hasNap: NAPPED_FABRICS.includes(material),
  }));
  const marker = useMemo(() => layMarker(withoutRibBands(pieces), {
    widthCm: settings.widthCm,
    shrinkLength: settings.shrinkLengthPct / 100,
    shrinkWidth: settings.shrinkWidthPct / 100,
    hasNap: settings.hasNap,
  }), [pieces, settings]);
  const change = (patch: Partial<MarkerSettings>) => setSettings((current) => ({ ...current, ...patch }));
  return { settings, change, marker };
}
