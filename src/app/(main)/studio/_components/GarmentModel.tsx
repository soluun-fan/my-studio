import type { FabricId } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";
import type { ArmRig, TorsoProfile } from "@/types/garment3d";
import { useClothSimulation } from "../_features/useClothSimulation";
import type { useGarmentGeometry } from "../_features/useGarmentGeometry";
import { useKnitTexture } from "../_features/useKnitTexture";
import ExplodablePart from "./ExplodablePart";
import GarmentPartMesh from "./GarmentPartMesh";

type GarmentModelProps = {
  garment: ReturnType<typeof useGarmentGeometry>;
  body: TorsoProfile;
  arms: ArmRig[];
  fabricHex: string;
  material: FabricId;
  isInspecting: boolean;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
};

export default function GarmentModel({ garment, body, arms, fabricHex, material, isInspecting, isExploded, selectedPiece, onPick }: GarmentModelProps) {
  const knit = useKnitTexture(material);
  const rib = useKnitTexture("jersey", true);
  const simulation = useClothSimulation(garment, body, arms, material, isExploded);

  return (
    <group>
      {garment.parts.map((part) => (
        <ExplodablePart key={part.key} offset={part.offset} isExploded={isExploded}>
          <GarmentPartMesh material={material} part={part} fabricHex={fabricHex} knit={part.finish === "band" ? rib : knit} simulation={simulation} isInspecting={isInspecting} isSelected={part.pieceId === selectedPiece} onPick={onPick} />
        </ExplodablePart>
      ))}
    </group>
  );
}
