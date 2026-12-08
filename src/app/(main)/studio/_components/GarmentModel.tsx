import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { DrapedGarment } from "@/types/drape";
import type { FabricTextures } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";
import { useGarmentParts } from "../_features/useGarmentParts";
import ExplodablePart from "./ExplodablePart";
import GarmentPartMesh from "./GarmentPartMesh";

type GarmentModelProps = {
  garment: DrapedGarment;
  cloth: FabricTextures;
  rib: FabricTextures;
  isInspecting: boolean;
  isTightnessShown: boolean;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
};

/** The draped garment in its fabric, with the neckband in rib. */
export default function GarmentModel({ garment, cloth, rib, isInspecting, isTightnessShown, isExploded, selectedPiece, onPick }: GarmentModelProps) {
  const parts = useGarmentParts(garment);
  // Sheen and gloss belong to the weave on screen, which follows the chosen material as soon as it is drawn.
  const fabric = Object.values(FABRIC_PRESETS).find((preset) => preset.weave === cloth.weave) ?? FABRIC_PRESETS.jersey;

  return (
    <group>
      {parts.map((part) => (
        <ExplodablePart key={part.key} offset={part.offset} isExploded={isExploded}>
          <GarmentPartMesh fabric={fabric} part={part} textures={part.finish === "band" ? rib : cloth} isInspecting={isInspecting} isTightnessShown={isTightnessShown} isSelected={part.pieceId === selectedPiece} onPick={onPick} />
        </ExplodablePart>
      ))}
    </group>
  );
}
