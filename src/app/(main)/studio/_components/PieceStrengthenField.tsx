import { useDictionary } from "@/lib/i18n/useDictionary";
import { usePieceStrengthenCommand } from "../_features/usePieceStrengthenCommand";
import PropertyRangeField from "./PropertyRangeField";

type PieceStrengthenFieldProps = { factor?: number; onChange: (factor: number | undefined) => void };

/** As `pieceContactsSchema` allows. */
const MOST = 20;

/**
 * The selected piece's Strengthen (plan D2, CLO's Strengthen) in the Property Editor: how many times harder it bends (1–20 ×), and
 * the 3D Garment menu's Strengthen tick for the same piece. 1 × sends nothing.
 */
export default function PieceStrengthenField({ factor, onChange }: PieceStrengthenFieldProps) {
  const p = useDictionary().properties;
  const value = factor ?? 1;
  usePieceStrengthenCommand(factor, onChange);
  return (
    <PropertyRangeField label={p.strengthen} hint={p.strengthenHint} value={value} min={1} max={MOST} step={0.5} unit="×" isEdited={value > 1}
      onChange={(next) => onChange(next > 1 ? next : undefined)} />
  );
}
