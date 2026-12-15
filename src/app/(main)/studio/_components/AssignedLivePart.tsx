import type { ComponentProps } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { PieceLooks } from "@/types/pieceFabric";
import { useFabricTextures } from "../_features/useFabricTextures";
import LivePartMesh from "./LivePartMesh";
export default function AssignedLivePart({ look, ...props }: ComponentProps<typeof LivePartMesh> & { look: NonNullable<PieceLooks[keyof PieceLooks]> }) {
  const fabric = FABRIC_PRESETS[look.fabric];
  const textures = useFabricTextures(fabric.weave, look.dye);
  return <LivePartMesh {...props} fabric={fabric} textures={textures ?? props.textures} />;
}
