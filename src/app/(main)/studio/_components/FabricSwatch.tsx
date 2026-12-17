import type { FabricDye, FabricWeave } from "@/types/fabric";
import { useFabricSwatch } from "../_features/useFabricSwatch";
import { useSurfaceTilt } from "../_features/useSurfaceTilt";

type FabricSwatchProps = { weave: FabricWeave; dye: FabricDye; size?: "small" | "large" };

/** A fabric's swatch (its weave in its colours); its plain colour, gently pulsing, until drawn. The large one tilts and catches light under the cursor. */
export default function FabricSwatch({ weave, dye, size = "small" }: FabricSwatchProps) {
  const url = useFabricSwatch(weave, dye);
  const { ref, style } = useSurfaceTilt();
  const picture = { backgroundColor: dye.hex, backgroundImage: url ? `url(${url})` : undefined };
  if (size === "small") return <span aria-hidden className="block size-5 shrink-0 rounded-sm border border-line-strong bg-cover" style={picture} />;
  return (
    <span aria-hidden ref={ref} style={style} className="relative block aspect-square w-full shrink-0">
      <span data-tilt="shadow" className="absolute inset-0 rounded-md opacity-0 shadow-[0_6px_14px_rgba(0,0,0,0.9)]" />
      <span data-tilt="surface" className={`relative block h-full w-full overflow-hidden rounded-md border border-line-strong bg-cover ${url ? "" : "animate-pulse"}`} style={picture}>
        <span data-tilt="sheen" className="pointer-events-none absolute -inset-1/2 bg-[radial-gradient(circle,rgba(255,255,255,0.9),transparent_35%)] opacity-0" />
      </span>
    </span>
  );
}
