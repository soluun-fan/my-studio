import type { PieceLooks } from "@/types/pieceFabric";
import AssignedGarmentPart from "./AssignedGarmentPart";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { DrapedGarment } from "@/types/drape";
import type { FabricTextures } from "@/types/fabric";
import type { FitMap, FitReading } from "@/types/garment3d";
import type { PieceId } from "@/types/pattern";
import { useGarmentParts } from "../_features/useGarmentParts";
import ExplodablePart from "./ExplodablePart";
import GarmentPartMesh from "./GarmentPartMesh";

type GarmentModelProps = {
  pieceLooks?: PieceLooks;
  garment: DrapedGarment;
  cloth: FabricTextures;
  rib: FabricTextures;
  isInspecting: boolean;
  fitMap: FitMap | null;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
  onRead: (reading: FitReading) => void;
};

/** The draped garment in its fabric, with the neckband in rib. */
export default function GarmentModel({ garment, pieceLooks, cloth, rib, isInspecting, fitMap, isExploded, selectedPiece, onPick, onRead }: GarmentModelProps) {
  const parts = useGarmentParts(garment);
  // Sheen and gloss belong to the weave on screen, which follows the chosen material as soon as it is drawn.
  const fabric = Object.values(FABRIC_PRESETS).find((preset) => preset.weave === cloth.weave) ?? FABRIC_PRESETS.jersey;

  return (
    <group>
      {parts.map((part) => (
        <ExplodablePart key={part.key} offset={part.offset} isExploded={isExploded}>
          {pieceLooks?.[part.pieceId] ? <AssignedGarmentPart look={pieceLooks[part.pieceId]!} fabric={fabric} part={part} textures={part.finish === "band" ? rib : cloth} isInspecting={isInspecting} fitMap={fitMap} isSelected={part.pieceId === selectedPiece} onPick={onPick} onRead={onRead} /> : <GarmentPartMesh fabric={fabric} part={part} textures={part.finish === "band" ? rib : cloth} isInspecting={isInspecting} fitMap={fitMap} isSelected={part.pieceId === selectedPiece} onPick={onPick} onRead={onRead} />}
        </ExplodablePart>
      ))}
    </group>
  );
}
