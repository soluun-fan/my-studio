import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { DrapedPart } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import { useMemo } from "react";
import { useFabricTextures } from "../_features/useFabricTextures";
import GarmentModel from "./GarmentModel";

type UnderGarmentModelProps = { parts: DrapedPart[]; fabric: FabricId; hex: string };

const ignore = () => undefined;
/** A garment underneath is one fabric throughout, in its preset's look. */
const NO_PIECE_TEXTURES = {}, PRESET_LOOKS = {};

/** A garment worn underneath (the old "Underneath" pick, or one of an outfit), plain in its own cloth and colour; it is not picked. */
export default function UnderGarmentModel({ parts, fabric, hex }: UnderGarmentModelProps) {
  const cloth = useFabricTextures(FABRIC_PRESETS[fabric].weave, { hex, print: "plain", printHex: hex }, fabric);
  const rib = useFabricTextures("rib", { hex, print: "plain", printHex: hex });
  const garment = useMemo(() => ({ parts }), [parts]);
  if (!cloth || !rib) return null;
  return <GarmentModel garment={garment} cloth={cloth} rib={rib} pieceTextures={NO_PIECE_TEXTURES} looks={PRESET_LOOKS} fitMap={null} selectedPieces={[]} onPick={ignore} onRead={ignore} />;
}
