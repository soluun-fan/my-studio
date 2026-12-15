"use client";

import { useState } from "react";
import type { FabricId } from "@/types/fabric";
import type { PatternPiece } from "@/types/pattern";
import { useRegisterCommands } from "../_features/useRegisterCommands";
import MarkerDialog from "./MarkerDialog";

type MarkerWindowProps = { pieces: PatternPiece[]; material: FabricId };

/** Offers 2D Pattern ▸ Marker to the menus and shows the marker window while it is open. */
export default function MarkerWindow({ pieces, material }: MarkerWindowProps) {
  const [isOpen, setIsOpen] = useState(false);
  useRegisterCommands({ "pattern.marker": { run: () => setIsOpen(true), isEnabled: pieces.length > 0 } });
  return isOpen ? <MarkerDialog pieces={pieces} material={material} onClose={() => setIsOpen(false)} /> : null;
}
