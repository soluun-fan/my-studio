import { useContext } from "react";
import { colourRegionsOf } from "@/lib/colourParts/colourRegionsOf";
import { cutPieceOf } from "@/lib/colourParts/cutPieceOf";
import { regionOfPiece } from "@/lib/colourParts/regionOfPiece";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { FabricDye } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import { ClothLookContext } from "../_features/ClothLookContext";
import PartColoursList from "./PartColoursList";
import PiecePrintSection from "./PiecePrintSection";

/** `selected`: the shared piece selection (3D, 2D, Object Browser); `onSelect` replaces it, the last piece being the one panels show. */
type PartColoursPanelProps = { selected: readonly ClothPieceId[]; onSelect: (pieces: ClothPieceId[]) => void; garment: FabricDye };

/**
 * Parts & colours, the same in the guided Fabric step and Pro mode's Property Editor: the garment's parts with their colours,
 * and the selected part's own colour, print and embroidery. A part picked on the 3D garment (a deel's back is cut in one with its
 * body) is coloured as the pattern piece it is cut from, so the pattern, the cutting and the 3D garment agree.
 */
export default function PartColoursPanel({ selected, onSelect, garment }: PartColoursPanelProps) {
  const dictionary = useDictionary(), look = useContext(ClothLookContext);
  if (!look) return null;
  const { spec, setSpec, pattern } = look;
  const drafted = pattern.pieces.map(({ id }) => id), rows = colourRegionsOf(drafted);
  const current = selected.at(-1) ?? null, active = regionOfPiece(rows, current);
  const piece = active ? active.cut[0] : current && cutPieceOf(current, new Set(drafted));
  const name = active ? dictionary.partColours.regions[active.region] : piece ? pieceLabel(pattern.pieces.find(({ id }) => id === piece) ?? { id: piece }, dictionary.pattern.pieces) : "";
  // The pattern piece last, so the panels that show one piece show the one that is cut.
  const pick = ({ cut, shown }: (typeof rows)[number]) => onSelect([...shown.filter((id) => id !== cut[0]), cut[0]]);
  return (
    <>
      <PartColoursList rows={rows} plan={spec.prints} garment={garment} active={active?.region ?? null} onPick={pick} />
      <PiecePrintSection spec={spec} setSpec={setSpec} piece={piece} also={active?.cut} name={name} garment={garment} />
    </>
  );
}
