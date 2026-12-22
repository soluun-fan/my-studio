import type { Dispatch, SetStateAction } from "react";
import type { FabricDye, FabricId, FabricPrint } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import type { ReviewField } from "@/types/photo";
import type { DressSkirt, DressSleeve, Fit, Neckline } from "@/types/style";
import type { SashChoice } from "./sashChoices";
import { withSashLook } from "@/lib/pattern/withSashLook";
import { withTrimDyes } from "@/lib/pattern/withTrimDyes";
import { withChosenMotif } from "@/lib/prints/withChosenMotif";
import type { PlacedMotif } from "@/types/prints";
import type { BeltKind, SashPattern } from "@/types/style";
import { contrastingHex } from "./contrastingHex";
import { sashStyleOf } from "./sashStyleOf";

type PhotoChoiceTargets = {
  setSpec: Dispatch<SetStateAction<GarmentSpec>>;
  setMaterial: (material: FabricId) => void;
  changeDye: (change: Partial<FabricDye>) => void;
  /** The garment's colour: a contrast edging chosen by hand, with none measured, takes one that stands out on it. */
  dyeHex: string;
};

/** Applies a choice picked on the photo review card to the studio, through the same setters as its own controls (so it undoes). */
export function photoChoice({ setSpec, setMaterial, changeDye, dyeHex }: PhotoChoiceTargets) {
  return (field: ReviewField, value: string) => {
    if (field === "fabric") return setMaterial(value as FabricId);
    if (field === "print") return changeDye({ print: value as FabricPrint });
    if (field === "trim") return setSpec((spec) => withTrimDyes(spec, { trimHex: value === "contrast" ? (spec.prints?.pieces?.deelCollarEdging?.hex ?? contrastingHex(dyeHex)) : null }));
    if (field === "cuff") return setSpec((spec) => withTrimDyes(spec, { cuffHex: value === "contrast" ? (spec.prints?.pieces?.deelSleeveFacing?.hex ?? spec.prints?.pieces?.deelCuff?.hex ?? contrastingHex(dyeHex)) : null }));
    if (field === "motif") return setSpec((spec) => withChosenMotif(spec, value as PlacedMotif));
    if (field === "buttons") return setSpec((spec) => ({ ...spec, style: { ...spec.style, deelButtons: value === "none" ? "none" : undefined } }));
    if (field === "trimWidth") return setSpec((spec) => ({ ...spec, style: { ...spec.style, deelTrimWidth: value === "band" || value === "double" ? value : undefined } }));
    if (field === "beltKind") return setSpec((spec) => withSashLook(spec, { kind: value === "sash" ? null : (value as BeltKind) }));
    if (field === "sashPattern") return setSpec((spec) => withSashLook(spec, { pattern: value as SashPattern }));
    if (field === "belt") return setSpec((spec) => ({ ...spec, style: { ...spec.style, ...sashStyleOf(value as SashChoice) } }));
    const style = field === "fit" ? { fit: value as Fit } : field === "neckline" ? { neckline: value as Neckline } : field === "skirt" ? { skirt: value as DressSkirt }
      : field === "sleeve" ? { dressSleeve: value as DressSleeve } : null;
    if (!style) return;
    setSpec((spec) => ({ ...spec, style: { ...spec.style, ...style } }));
  };
}
