"use client";

import { useMemo, useState } from "react";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { easeRows } from "../_features/easeRows";
import { useAvatarMeasures } from "../_features/useAvatarMeasures";
import { useRegisterCommands } from "../_features/useRegisterCommands";
import EaseTable from "./EaseTable";

type EaseWindowProps = { spec: GarmentSpec; mannequin: MannequinSettings };

/** Offers 3D Garment ▸ Ease table to the menus and shows it while it is open, for the garment on the avatar as built. */
export default function EaseWindow({ spec, mannequin }: EaseWindowProps) {
  const [isOpen, setIsOpen] = useState(false);
  useRegisterCommands({ "garment.ease": { run: () => setIsOpen(true), isEnabled: true } });
  const { measures } = useAvatarMeasures(spec, mannequin);
  const rows = useMemo(() => (measures ? easeRows(spec, draftPattern(spec), measures) : null), [spec, measures]);
  return isOpen ? <EaseTable rows={rows} onClose={() => setIsOpen(false)} /> : null;
}
