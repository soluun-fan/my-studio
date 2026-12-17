import type { ClothPieceId } from "@/types/freePiece";
import type { PieceFlags } from "@/types/pieceFlags";
import type { DrapedGarment } from "@/types/drape";
import type { FabricLooks, FabricTextures } from "@/types/fabric";
import type { FitMap, FitReading } from "@/types/garment3d";
import type { PieceId } from "@/types/pattern";
import { fabricLookOf } from "../_features/fabricLookOf";
import { useGarmentParts } from "../_features/useGarmentParts";
import ExplodablePart from "./ExplodablePart";
import GarmentPartMesh from "./GarmentPartMesh";
import SeamThreads3D from "./SeamThreads3D";
import PieceGraphics from "./PieceGraphics";
import TopstitchThreads from "./TopstitchThreads";
import ButtonsOnCloth from "./ButtonsOnCloth";
import { isFreePieceId } from "@/lib/pattern/isFreePieceId";

type GarmentModelProps = {
  garment: DrapedGarment;
  cloth: FabricTextures;
  rib: FabricTextures;
  /** Pieces cut from another fabric than the garment's. */
  pieceTextures: Partial<Record<PieceId, FabricTextures>>;
  /** Each fabric's look set by hand (render only). */
  looks: FabricLooks;
  isInspecting: boolean;
  fitMap: FitMap | null;
  isExploded: boolean;
  selectedPieces: ClothPieceId[];
  onPick: (piece: ClothPieceId, isAdding: boolean) => void;
  onRead: (reading: FitReading) => void;
  /** Pieces hidden in the Object Browser: still simulated, not drawn. */
  flags?: PieceFlags;
  /** The studio's topstitches are drawn on it (G3): the edited garment only, not one worn under it. */
  hasTopstitch?: boolean;
  /** The seams drawn as threads between the pieces laid apart, and the one picked (C3): the edited garment only. */
  seamPick?: { picked: string | null; onPick: (seam: string | null) => void };
};

/** The draped garment in its fabric, with the neckband in rib and some pieces, maybe, in fabrics of their own. */
export default function GarmentModel({ garment, cloth, rib, pieceTextures, looks, isInspecting, fitMap, isExploded, selectedPieces, onPick, onRead, flags, hasTopstitch, seamPick }: GarmentModelProps) {
  const parts = useGarmentParts(garment);

  return (
    <group>
      {parts.filter((part) => !flags?.[part.pieceId]?.hidden).map((part) => (
        <ExplodablePart key={part.key} offset={part.offset} isExploded={isExploded}>
          <GarmentPartMesh {...fabricLookOf((isFreePieceId(part.pieceId) ? undefined : pieceTextures[part.pieceId]) ?? (part.finish === "band" ? rib : cloth), looks)} part={part} isInspecting={isInspecting} fitMap={fitMap} isSelected={selectedPieces.includes(part.pieceId)} onPick={onPick} onRead={onRead} />
          {hasTopstitch && <TopstitchThreads geometry={part.geometry} pieceId={part.pieceId} finish={part.finish} />}
          {hasTopstitch && <PieceGraphics geometry={part.geometry} pieceId={part.pieceId} finish={part.finish} />}
          {hasTopstitch && <ButtonsOnCloth part={part} />}
        </ExplodablePart>
      ))}
      {seamPick && <SeamThreads3D garment={garment} isExploded={isExploded} picked={seamPick.picked} onPick={seamPick.onPick} flags={flags} />}
    </group>
  );
}
