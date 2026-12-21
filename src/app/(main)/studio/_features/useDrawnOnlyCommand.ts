"use client";

import type { Dispatch, SetStateAction } from "react";
import { withDrawnOnly } from "@/lib/pattern/withDrawnOnly";
import type { GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * 2D Pattern ▸ Start from nothing (video step 2): the drafted garment goes, so pieces drawn by hand make the whole garment;
 * chosen again (or a garment picked in the Library), the kind's draft comes back. Ticked while on.
 */
export function useDrawnOnlyCommand(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const isOn = Boolean(spec.isDrawnOnly);
  useRegisterCommands({ "pattern.drawnOnly": { run: () => setSpec((prev) => withDrawnOnly(prev, !prev.isDrawnOnly)), isEnabled: true, isChecked: isOn } });
}
