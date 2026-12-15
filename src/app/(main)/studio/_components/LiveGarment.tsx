import type { FabricTextures } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { fabricLookOf } from "../_features/fabricLookOf";
import { useClothHand } from "../_features/useClothHand";
import LivePartMesh from "./LivePartMesh";
import LivePins from "./LivePins";
import LiveThreadLines from "./LiveThreadLines";

/** `pieceTextures`: pieces cut from another fabric than the garment's. */
type LiveGarmentProps = { link: LiveClothLink; cloth: FabricTextures; rib: FabricTextures; pieceTextures: Partial<Record<PieceId, FabricTextures>>; isTightnessShown: boolean; isPinning: boolean };



/** The garment while it is simulated: its pieces, the threads that sew them, and a hand to pull the cloth with, and its pins. */
export default function LiveGarment({ link, cloth, rib, pieceTextures, isTightnessShown, isPinning }: LiveGarmentProps) {
  const grab = useClothHand(link, isPinning);
  return (
    <group>
      {link.parts.map((part) => <LivePartMesh key={part.key} link={link} part={part} {...fabricLookOf(pieceTextures[part.pieceId] ?? (part.finish === "band" ? rib : cloth))} isTightnessShown={isTightnessShown} onGrab={grab} />)}
      <LivePins link={link} />
      {link.threads && <LiveThreadLines link={link} threads={link.threads} />}
    </group>
  );
}
