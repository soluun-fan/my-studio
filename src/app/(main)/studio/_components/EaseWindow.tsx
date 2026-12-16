"use client";

import { useMemo, useState } from "react";
import { easeTable } from "@/lib/fit/easeTable";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { DrapedGarment } from "@/types/drape";
import type { MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { easeRows } from "../_features/easeRows";
import { useAvatarMeasures } from "../_features/useAvatarMeasures";
import { useRegisterCommands } from "../_features/useRegisterCommands";
import EaseTable from "./EaseTable";

/** `garment` on `body`: the finished drape (none while live cloth runs), taped at the avatar's bust, waist and hip. */
type EaseWindowProps = { spec: GarmentSpec; mannequin: MannequinSettings; garment: DrapedGarment | null; body: MannequinMesh | null };

/** Offers 3D Garment ▸ Ease table to the menus and shows it while it is open, for the garment on the avatar as built. */
export default function EaseWindow({ spec, mannequin, garment, body }: EaseWindowProps) {
  const [isOpen, setIsOpen] = useState(false);
  useRegisterCommands({ "garment.ease": { run: () => setIsOpen(true), isEnabled: true } });
  const { measures } = useAvatarMeasures(spec, mannequin);
  const rows = useMemo(() => (measures ? easeRows(spec, draftPattern(spec), measures) : null), [spec, measures]);
  const draped = useMemo(() => (isOpen && garment && body ? Object.fromEntries(easeTable(garment.parts, body).map(({ level, easeCm }) => [level, easeCm])) : {}), [isOpen, garment, body]);
  return isOpen ? <EaseTable rows={rows} draped={draped} onClose={() => setIsOpen(false)} /> : null;
}
