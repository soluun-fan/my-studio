import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { UNDER_GARMENTS } from "@/lib/garment/underGarments";
import type { DrapedPart, UnderKind } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";
import { useMemo } from "react";
import { useFabricTextures } from "../_features/useFabricTextures";
import GarmentModel from "./GarmentModel";

type UnderGarmentModelProps = { parts: DrapedPart[]; spec: GarmentSpec; isInspecting: boolean };

const ignore = () => undefined;

/** The garment worn underneath, in its own cloth and colour; it is not picked or taken apart with the garment over it. */
/** The garment underneath is one fabric throughout, in its preset's look. */
const NO_PIECE_TEXTURES = {}, PRESET_LOOKS = {};

export default function UnderGarmentModel({ parts, spec, isInspecting }: UnderGarmentModelProps) {
  const { fabric, hex } = UNDER_GARMENTS[garmentKind(spec) as UnderKind] ?? UNDER_GARMENTS.pants;
  const cloth = useFabricTextures(FABRIC_PRESETS[fabric].weave, { hex, print: "plain", printHex: hex }, fabric);
  const rib = useFabricTextures("rib", { hex, print: "plain", printHex: hex });
  const garment = useMemo(() => ({ parts }), [parts]);
  if (!cloth || !rib) return null;
  return <GarmentModel garment={garment} cloth={cloth} rib={rib} pieceTextures={NO_PIECE_TEXTURES} looks={PRESET_LOOKS} isInspecting={isInspecting} fitMap={null} isExploded={false} selectedPiece={null} onPick={ignore} onRead={ignore} />;
}
