import type { FabricLooks, FabricTextures } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceFlags } from "@/types/pieceFlags";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { fabricLookOf } from "../_features/fabricLookOf";
import { useClothHand } from "../_features/useClothHand";
import LivePartMesh from "./LivePartMesh";
import LivePins from "./LivePins";
import LiveThreadLines from "./LiveThreadLines";

/** `pieceTextures`: pieces cut from another fabric than the garment's; `looks`: each fabric's look set by hand. */
type LiveGarmentProps = { link: LiveClothLink; cloth: FabricTextures; rib: FabricTextures; pieceTextures: Partial<Record<ClothPieceId, FabricTextures>>; looks: FabricLooks; /** A tap (not a pull) on a piece. */ onTap?: (piece: ClothPieceId, isAdding: boolean) => void; isTightnessShown: boolean; isPinning: boolean; /** Pieces hidden (3D Garment › Hide, Object Browser): still simulated, not drawn. */ flags?: PieceFlags };

/** A press that moves less than this (px) is a tap. */
const TAP_PX = 5;

/** The garment while it is simulated: its pieces, the threads that sew them, and a hand to pull the cloth with, and its pins. */
export default function LiveGarment({ link, cloth, rib, pieceTextures, looks, onTap, isTightnessShown, isPinning, flags }: LiveGarmentProps) {
  const grab = useClothHand(link, isPinning);
  return (
    <group>
      {link.parts.filter((part) => !flags?.[part.pieceId]?.hidden).map((part) => <LivePartMesh key={part.key} link={link} part={part} {...fabricLookOf(pieceTextures[part.pieceId] ?? (part.finish === "band" ? rib : cloth), looks)} isTightnessShown={isTightnessShown} onGrab={grab} onTap={onTap && ((event) => { if (event.delta < TAP_PX) { event.stopPropagation(); onTap(part.pieceId, event.nativeEvent.shiftKey); } })} />)}
      <LivePins link={link} />
      {link.threads && <LiveThreadLines link={link} threads={link.threads} />}
    </group>
  );
}
