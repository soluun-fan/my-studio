import { GARMENT_KINDS } from "@/lib/constants";
import type { GarmentKind } from "@/types/pattern";

/** The garment a bare `?garment=<kind>` link names (Library and shared links): undefined when absent or not a kind we draft. */
export function readGarmentParam(value: string | string[] | undefined): GarmentKind | undefined {
  return GARMENT_KINDS.find((kind) => kind === value);
}
