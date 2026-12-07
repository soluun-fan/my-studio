import type { FabricId } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";
import type { ArmRig, TorsoProfile } from "@/types/garment3d";
import { useDrapeSimulation } from "../_features/useDrapeSimulation";
import type { useTeeDrape } from "../_features/useTeeDrape";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { useFabricTextures } from "../_features/useFabricTextures";
import ExplodablePart from "./ExplodablePart";
import GarmentPartMesh from "./GarmentPartMesh";

type GarmentModelProps = {
  garment: ReturnType<typeof useTeeDrape>;
  body: TorsoProfile;
  arms: ArmRig[];
  plates: ArmRig[];
  fabricHex: string;
  material: FabricId;
  isInspecting: boolean;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
};

export default function GarmentModel({ garment, body, arms, plates, fabricHex, material, isInspecting, isExploded, selectedPiece, onPick }: GarmentModelProps) {
  const cloth = useFabricTextures(FABRIC_PRESETS[material].weave, fabricHex);
  const rib = useFabricTextures("rib", fabricHex);
  const simulation = useDrapeSimulation(garment, body, arms, plates, material, isExploded);

  return (
    <group>
      {garment.parts.map((part) => (
        <ExplodablePart key={part.key} offset={part.offset} isExploded={isExploded}>
          <GarmentPartMesh material={material} part={part} fabricHex={fabricHex} textures={part.finish === "band" ? rib : cloth} simulation={simulation} isInspecting={isInspecting} isSelected={part.pieceId === selectedPiece} onPick={onPick} />
        </ExplodablePart>
      ))}
    </group>
  );
}
