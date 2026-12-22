"use client";

import { useDictionary } from "@/lib/i18n/useDictionary";
import { garmentTypeMakeOf } from "@/lib/pattern/garmentTypeMakeOf";
import type { GarmentType } from "@/types/garmentType";
import type { GarmentKind } from "@/types/pattern";

type PhotoTypeLineProps = { type: GarmentType; kind: GarmentKind };

/**
 * What the photo's garment was read as in everyday words and what the studio made it as (D-88): "Read as a hoodie: made as a T-shirt
 * with a hood." Once the garment is changed on the card to another kind, only what it was read as.
 */
export default function PhotoTypeLine({ type, kind }: PhotoTypeLineProps) {
  const t = useDictionary().garmentTypes, make = garmentTypeMakeOf(type);
  const name = t.names[type], isMadeSo = make ? make.kind === kind : type === "other_clothing";
  const text = isMadeSo ? t.line.replace("{type}", name).replace("{how}", t.madeAs[type]) : t.readOnly.replace("{type}", name);
  return (
    <p className="border-t border-line px-2.5 py-1.5 text-[11px] leading-snug text-ink" data-photo-type={type}>
      {text}
    </p>
  );
}
