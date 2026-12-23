import type { ClothPieceId } from "@/types/freePiece";
import type { PieceFlags } from "@/types/pieceFlags";
import type { DrapedGarment } from "@/types/drape";
import type { FabricLooks, FabricTextures } from "@/types/fabric";
import type { FitMap, FitReading } from "@/types/garment3d";
import { isShownSelected } from "@/lib/colourParts/isShownSelected";
import { fabricLookOf } from "../_features/fabricLookOf";
import { useGarmentParts } from "../_features/useGarmentParts";
import GarmentPartMesh from "./GarmentPartMesh";
import SeamThreads3D from "./SeamThreads3D";

type GarmentModelProps = {
  garment: DrapedGarment;
  cloth: FabricTextures;
  rib: FabricTextures;
  /** Pieces cut from another fabric than the garment's. */
  pieceTextures: Partial<Record<ClothPieceId, FabricTextures>>;
  /** Each fabric's look set by hand (render only). */
  looks: FabricLooks;
  fitMap: FitMap | null;
  selectedPieces: ClothPieceId[];
  onPick: (piece: ClothPieceId, isAdding: boolean) => void;
  onRead: (reading: FitReading) => void;
  /** Pieces hidden in the Object Browser: still simulated, not drawn. */
  flags?: PieceFlags;
  /** The seams drawn as threads between the pieces, and the one picked (C3): the edited garment only. */
  seamPick?: { picked: string | null; onPick: (seam: string | null) => void };
};

/** The draped garment in its fabric, with the neckband in rib and some pieces, maybe, in fabrics of their own. */
export default function GarmentModel({ garment, cloth, rib, pieceTextures, looks, fitMap, selectedPieces, onPick, onRead, flags, seamPick }: GarmentModelProps) {
  const parts = useGarmentParts(garment);

  return (
    <group>
      {parts.filter((part) => !flags?.[part.pieceId]?.hidden).map((part) => (
        <group key={part.key}>
          <GarmentPartMesh {...fabricLookOf(pieceTextures[part.pieceId] ?? (part.finish === "band" ? rib : cloth), looks)} part={part} fitMap={fitMap} isSelected={isShownSelected(part.pieceId, selectedPieces)} onPick={onPick} onRead={onRead} />
        </group>
      ))}
      {seamPick && <SeamThreads3D garment={garment} isExploded={false} picked={seamPick.picked} onPick={seamPick.onPick} flags={flags} />}
    </group>
  );
}
