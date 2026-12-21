import type { FabricLooks, FabricTextures } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceFlags } from "@/types/pieceFlags";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { fabricLookOf } from "../_features/fabricLookOf";
import LivePartMesh from "./LivePartMesh";
import LiveThreadLines from "./LiveThreadLines";

/** `pieceTextures`: pieces cut from another fabric than the garment's; `looks`: each fabric's look set by hand. */
type LiveGarmentProps = { link: LiveClothLink; cloth: FabricTextures; rib: FabricTextures; pieceTextures: Partial<Record<ClothPieceId, FabricTextures>>; looks: FabricLooks; /** A tap (not a turn of the camera) on a piece. */ onTap?: (piece: ClothPieceId, isAdding: boolean) => void; isTightnessShown: boolean; /** Pieces hidden (Object Browser): still simulated, not drawn. */ flags?: PieceFlags };

/** A press that moves less than this (px) is a tap. */
const TAP_PX = 5;

/** The garment while it is simulated: its pieces and the threads that sew them. */
export default function LiveGarment({ link, cloth, rib, pieceTextures, looks, onTap, isTightnessShown, flags }: LiveGarmentProps) {
  return (
    <group>
      {link.parts.filter((part) => !flags?.[part.pieceId]?.hidden).map((part) => <LivePartMesh key={part.key} link={link} part={part} {...fabricLookOf(pieceTextures[part.pieceId] ?? (part.finish === "band" ? rib : cloth), looks)} isTightnessShown={isTightnessShown} onTap={onTap && ((event) => { if (event.delta < TAP_PX) { event.stopPropagation(); onTap(part.pieceId, event.nativeEvent.shiftKey); } })} />)}
      {link.threads && <LiveThreadLines link={link} threads={link.threads} />}
    </group>
  );
}
