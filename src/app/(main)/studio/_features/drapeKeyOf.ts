import { DRAPE_CACHE_VERSION } from "@/lib/constants";
import { stableJson } from "@/lib/format/stableJson";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { DrapeRequest } from "@/types/drape";

/**
 * The key a finished drape is kept under: the whole request, so a field added to the spec or the request can never be left
 * out (2026-12-20: the sleeve style and the hem were, and one garment was served another's drape), with keys sorted and the
 * drape code's version (`DRAPE_CACHE_VERSION`). Left out on purpose: a dress form drapes the same with its body shown or
 * hidden, graphics are display only, and lines drawn inside pieces count only when they fold.
 */
export function drapeKeyOf({ spec, mannequin, quality, ...rest }: DrapeRequest): string {
  const display = mannequin.kind === "form" && mannequin.display === "none" ? "shoulders" : mannequin.display;
  const internalLines = spec.internalLines?.filter((line) => line.use === "fold");
  const garment = { ...spec, kind: garmentKind(spec), graphics: undefined, prints: undefined, internalLines: internalLines?.length ? internalLines : undefined };
  return stableJson({ ...rest, spec: garment, mannequin: { ...mannequin, display }, quality: quality ?? "normal", drapeCodeVersion: DRAPE_CACHE_VERSION });
}
