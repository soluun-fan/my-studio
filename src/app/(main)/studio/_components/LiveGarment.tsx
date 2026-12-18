import type { FabricLooks, FabricTextures } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { fabricLookOf } from "../_features/fabricLookOf";
import LivePartMesh from "./LivePartMesh";
import LiveThreadLines from "./LiveThreadLines";
import { isFreePieceId } from "@/lib/pattern/isFreePieceId";

/** `pieceTextures`: pieces cut from another fabric than the garment's; `looks`: each fabric's look set by hand. */
type LiveGarmentProps = { link: LiveClothLink; cloth: FabricTextures; rib: FabricTextures; pieceTextures: Partial<Record<PieceId, FabricTextures>>; looks: FabricLooks; isTightnessShown: boolean };

/** The garment while it is simulated: its pieces and the threads that sew them. */
export default function LiveGarment({ link, cloth, rib, pieceTextures, looks, isTightnessShown }: LiveGarmentProps) {
  return (
    <group>
      {link.parts.map((part) => <LivePartMesh key={part.key} link={link} part={part} {...fabricLookOf((isFreePieceId(part.pieceId) ? undefined : pieceTextures[part.pieceId]) ?? (part.finish === "band" ? rib : cloth), looks)} isTightnessShown={isTightnessShown} />)}
      {link.threads && <LiveThreadLines link={link} threads={link.threads} />}
    </group>
  );
}
