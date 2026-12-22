"use client";

import { useMemo } from "react";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { printTileSvg } from "@/lib/prints/printTileSvg";
import { svgDataUrl } from "@/lib/prints/svgDataUrl";
import type { FabricDye, FabricPrint } from "@/types/fabric";

/** A picture of one repeat of every print in the chosen colours (vector, drawn as the 2D sheet draws it). */
export function usePrintSwatches({ hex, printHex }: Pick<FabricDye, "hex" | "printHex">): Record<FabricPrint, string> {
  return useMemo(
    () => Object.fromEntries(FABRIC_PRINTS.map((print) => [print, svgDataUrl(printTileSvg({ hex, print, printHex }))])) as Record<FabricPrint, string>,
    [hex, printHex],
  );
}
