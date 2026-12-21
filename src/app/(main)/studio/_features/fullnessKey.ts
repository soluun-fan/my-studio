import type { EdgePart } from "@/types/addedPart";

/** What "fuller" means for a part: more gathers for one that is gathered or plain, more flare for one cut on a curve. */
export function fullnessKey({ gather, flare }: Pick<EdgePart, "gather" | "flare">): "gather" | "flare" {
  return flare > gather ? "flare" : "gather";
}
