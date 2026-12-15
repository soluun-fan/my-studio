import type { PieceLooks } from "@/types/pieceFabric";
import AssignedLivePart from "./AssignedLivePart";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricTextures } from "@/types/fabric";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useClothHand } from "../_features/useClothHand";
import LivePartMesh from "./LivePartMesh";
import LivePins from "./LivePins";
import LiveThreadLines from "./LiveThreadLines";

type LiveGarmentProps = { pieceLooks?: PieceLooks; onPick: (piece: import("@/types/pattern").PieceId) => void; link: LiveClothLink; cloth: FabricTextures; rib: FabricTextures; isTightnessShown: boolean; isPinning: boolean };

/** The garment while it is simulated: its pieces, the threads that sew them, and a hand to pull the cloth with, and its pins. */
export default function LiveGarment({ link, cloth, rib, isTightnessShown, isPinning, onPick, pieceLooks }: LiveGarmentProps) {
  const grab = useClothHand(link, isPinning);
  const fabric = Object.values(FABRIC_PRESETS).find((preset) => preset.weave === cloth.weave) ?? FABRIC_PRESETS.jersey;
  return (
    <group>
      {link.parts.map((part) => pieceLooks?.[part.pieceId] ? <AssignedLivePart look={pieceLooks[part.pieceId]!} key={part.key} link={link} part={part} fabric={fabric} textures={cloth} isTightnessShown={isTightnessShown} onGrab={(event, first) => { onPick(part.pieceId); grab(event, first); }} /> : <LivePartMesh key={part.key} link={link} part={part} fabric={fabric} textures={part.finish === "band" ? rib : cloth} isTightnessShown={isTightnessShown} onGrab={(event, first) => { onPick(part.pieceId); grab(event, first); }} />)}
      <LivePins link={link} />
      {link.threads && <LiveThreadLines link={link} threads={link.threads} />}
    </group>
  );
}
