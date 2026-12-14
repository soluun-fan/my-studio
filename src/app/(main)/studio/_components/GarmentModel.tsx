import type { DrapedGarment } from "@/types/drape";
import type { FabricTextures } from "@/types/fabric";
import type { FitMap, FitReading } from "@/types/garment3d";
import type { PieceId } from "@/types/pattern";
import { fabricLookOf } from "../_features/fabricLookOf";
import { useGarmentParts } from "../_features/useGarmentParts";
import ExplodablePart from "./ExplodablePart";
import GarmentPartMesh from "./GarmentPartMesh";

type GarmentModelProps = {
  garment: DrapedGarment;
  cloth: FabricTextures;
  rib: FabricTextures;
  /** Pieces cut from another fabric than the garment's. */
  pieceTextures: Partial<Record<PieceId, FabricTextures>>;
  isInspecting: boolean;
  fitMap: FitMap | null;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
  onRead: (reading: FitReading) => void;
};

/** The draped garment in its fabric, with the neckband in rib and some pieces, maybe, in fabrics of their own. */
export default function GarmentModel({ garment, cloth, rib, pieceTextures, isInspecting, fitMap, isExploded, selectedPiece, onPick, onRead }: GarmentModelProps) {
  const parts = useGarmentParts(garment);

  return (
    <group>
      {parts.map((part) => (
        <ExplodablePart key={part.key} offset={part.offset} isExploded={isExploded}>
          <GarmentPartMesh {...fabricLookOf(pieceTextures[part.pieceId] ?? (part.finish === "band" ? rib : cloth))} part={part} isInspecting={isInspecting} fitMap={fitMap} isSelected={part.pieceId === selectedPiece} onPick={onPick} onRead={onRead} />
        </ExplodablePart>
      ))}
    </group>
  );
}
