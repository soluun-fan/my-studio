"use client";

import { useMemo, type Dispatch, type SetStateAction } from "react";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * Sewing ▸ Side-seam pockets (D-64, HJA p.439): a pocket cut in one with each skirt panel at its side seam, on or off. Greyed on
 * garments other than the skirt and on a skirt too short for the bag (it would reach past the side seam).
 */
export function usePocketCommands(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const isOn = Boolean(spec.style.sidePockets);
  const fits = useMemo(() => garmentKind(spec) === "skirt"
    && draftPattern({ ...spec, style: { ...spec.style, sidePockets: true } }).pieces.some(({ outline }) => outline.some(({ edge }) => edge === "pocket")), [spec]);
  const toggle = () => setSpec((prev) => ({ ...prev, style: { ...prev.style, sidePockets: isOn ? undefined : true } }));
  useRegisterCommands({ "sew.sidePockets": { run: toggle, isEnabled: fits || isOn, isChecked: isOn } });
}
