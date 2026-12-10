"use client";

import { useMemo } from "react";
import DeelWornModel from "@/components/deel/DeelWornModel";
import { draftDeel } from "@/lib/deel/draftDeel";
import { deelWornMesh } from "@/lib/deel/fitting/deelWornMesh";
import type { DeelInput } from "@/types/deel";
import type { MannequinMesh } from "@/types/mannequin";

const DESIGN = { hemFlare: null, cuffBand: false, collar: true };

/**
 * The deel shown at once, at the draft's own widths on this mannequin, while the server drapes the cloth (about 90 s);
 * the draped garment replaces it. Not a drape: see `deelWornMesh`.
 */
export default function DeelPreviewModel({ deel, body, colour }: { deel: DeelInput; body: MannequinMesh; colour: string }) {
  const worn = useMemo(() => deelWornMesh(draftDeel(deel), body, DESIGN, deel.measurements.sleeve, deel.measurements.neck), [deel, body]);
  return <DeelWornModel worn={worn} colours={{ main: colour, accent: null }} />;
}
