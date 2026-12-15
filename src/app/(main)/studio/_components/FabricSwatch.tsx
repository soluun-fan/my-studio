import type { FabricDye, FabricWeave } from "@/types/fabric";
import { useFabricSwatch } from "../_features/useFabricSwatch";

type FabricSwatchProps = { weave: FabricWeave; dye: FabricDye; size?: "small" | "large" };

/** A fabric's swatch (its weave in its colours); its plain colour until drawn. */
export default function FabricSwatch({ weave, dye, size = "small" }: FabricSwatchProps) {
  const url = useFabricSwatch(weave, dye);
  const box = size === "small" ? "size-5 rounded-sm" : "aspect-square w-full rounded-md";
  return <span aria-hidden className={`block shrink-0 border border-line-strong bg-cover ${box}`} style={{ backgroundColor: dye.hex, backgroundImage: url ? `url(${url})` : undefined }} />;
}
