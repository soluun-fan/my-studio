import type { DressDesign } from "@/types/dressPattern";
import type { SheetScale } from "./parseScaleParam";
import type { DressView } from "./parseViewParam";

/** URL of the dress page for a design and view (the page state lives in the URL). */
export function dressHref(design: DressDesign, view: DressView, scale: SheetScale = "fit"): string {
  const params = new URLSearchParams({ ...design, view, scale });
  return `/dress?${params.toString()}`;
}
