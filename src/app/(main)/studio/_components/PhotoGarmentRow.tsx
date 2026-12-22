"use client";

import type { Dispatch, SetStateAction } from "react";
import { GARMENT_KINDS } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import type { DressSleeve } from "@/types/style";
import ReviewChoice from "./ReviewChoice";

const DRESS_SLEEVES = ["none", "short", "long"] as const satisfies readonly DressSleeve[];

/** `hasSleeveRow`: the review below already offers the sleeves (it read them), so they are not offered twice. */
type PhotoGarmentRowProps = { spec: GarmentSpec; setSpec: Dispatch<SetStateAction<GarmentSpec>>; hasSleeveRow: boolean };

/**
 * The photo card's first rows: the garment the photo was read as, to correct a wrong reading in place (a tank top read as a tee,
 * a shirt as a jacket), and a dress's sleeves, sleeveless among them. Each pick is one change of the design (it undoes).
 */
export default function PhotoGarmentRow({ spec, setSpec, hasSleeveRow }: PhotoGarmentRowProps) {
  const dictionary = useDictionary(), t = dictionary.partColours, kinds = dictionary.studio.customize.kinds, sleeves = dictionary.studio.customize.dressSleeves;
  const kind = garmentKind(spec), sleeve = spec.style.dressSleeve ?? "none";
  const row = "flex items-start gap-1.5 rounded px-1 py-px";
  return (
    <div className="border-t border-line px-2.5 py-1.5 text-[11px] leading-snug" data-photo-garment="true">
      <div className={row}>
        <span className="w-3" aria-hidden />
        <span className="w-14 shrink-0 text-ink-2">{t.garment}</span>
        <ReviewChoice label={t.garment} value={kind} choices={GARMENT_KINDS} nameOf={(value) => kinds[value as GarmentKind]} onPick={(value) => setSpec((current) => applyGarmentKind(current, value as GarmentKind))} />
      </div>
      {kind === "dress" && !hasSleeveRow && (
        <div className={row}>
          <span className="w-3" aria-hidden />
          <span className="w-14 shrink-0 text-ink-2">{t.sleeves}</span>
          <ReviewChoice label={t.sleeves} value={sleeve} choices={DRESS_SLEEVES} nameOf={(value) => sleeves[value as DressSleeve]}
            onPick={(value) => setSpec((current) => ({ ...current, style: { ...current.style, dressSleeve: value === "none" ? undefined : (value as DressSleeve) } }))} />
        </div>
      )}
    </div>
  );
}
