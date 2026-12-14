"use client";

import { useMemo } from "react";
import DeelWornModel from "@/components/deel/DeelWornModel";
import { draftDeel } from "@/lib/deel/draftDeel";
import { deelWornMesh } from "@/lib/deel/fitting/deelWornMesh";
import type { DeelInput } from "@/types/deel";
import type { DeelStyle } from "@/types/deelPattern";
import type { MannequinMesh } from "@/types/mannequin";
import DeelSash from "./DeelSash";

type DeelPreviewModelProps = { deel: DeelInput; body: MannequinMesh; colour: string; style: DeelStyle | null };

/**
 * The deel shown at once, at the draft's own widths on this mannequin, while the server drapes the cloth (about 90 s);
 * the draped garment replaces it. With a photo's style: its band cuffs, collar, trim colour and sash. Not a drape: see `deelWornMesh`.
 */
export default function DeelPreviewModel({ deel, body, colour, style }: DeelPreviewModelProps) {
  const design = useMemo(() => ({ hemFlare: null, cuffBand: style?.cuffBand ?? false, collar: style?.collar ?? true }), [style]);
  const worn = useMemo(() => deelWornMesh(draftDeel(deel), body, design, deel.measurements.sleeve, deel.measurements.neck), [deel, body, design]);
  const clouds = useMemo(() => [worn.body.positions], [worn]);
  return (
    <group>
      <DeelWornModel worn={worn} colours={{ main: colour, accent: style?.trimHex ?? null }} />
      {style?.sash && <DeelSash clouds={clouds} waistY={body.landmarks.waistY} colour={style.trimHex} />}
    </group>
  );
}
