import type { ComponentProps } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { PieceLooks } from "@/types/pieceFabric";
import { useFabricTextures } from "../_features/useFabricTextures";
import GarmentPartMesh from "./GarmentPartMesh";
export default function AssignedGarmentPart({ look, ...props }: ComponentProps<typeof GarmentPartMesh> & { look: NonNullable<PieceLooks[keyof PieceLooks]> }) {
  const fabric = FABRIC_PRESETS[look.fabric];
  const textures = useFabricTextures(fabric.weave, look.dye);
  return <GarmentPartMesh {...props} fabric={fabric} textures={textures ?? props.textures} />;
}
