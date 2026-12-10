import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricTextures } from "@/types/fabric";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useClothHand } from "../_features/useClothHand";
import LivePartMesh from "./LivePartMesh";
import LiveThreadLines from "./LiveThreadLines";

type LiveGarmentProps = { link: LiveClothLink; cloth: FabricTextures; rib: FabricTextures; isTightnessShown: boolean };

/** The garment while it is simulated: its pieces, the threads that sew them, and a hand to pull the cloth with. */
export default function LiveGarment({ link, cloth, rib, isTightnessShown }: LiveGarmentProps) {
  const grab = useClothHand(link);
  const fabric = Object.values(FABRIC_PRESETS).find((preset) => preset.weave === cloth.weave) ?? FABRIC_PRESETS.jersey;
  return (
    <group>
      {link.parts.map((part) => <LivePartMesh key={part.key} link={link} part={part} fabric={fabric} textures={part.finish === "band" ? rib : cloth} isTightnessShown={isTightnessShown} onGrab={grab} />)}
      {link.threads && <LiveThreadLines link={link} threads={link.threads} />}
    </group>
  );
}
