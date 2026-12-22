import type { PhotoLower } from "@/types/photoLower";

/** A studio link with what the photo showed worn below the top (`lower`, `lowerFit`, `lowerLength`, `lowerHex`), read back by `readLowerParams`. */
export function withLowerHref(href: string, lower: PhotoLower | null): string {
  if (!lower) return href;
  const params = new URLSearchParams({ lower: lower.kind, lowerFit: lower.fit, lowerLength: lower.length, ...(lower.hex && { lowerHex: lower.hex }) });
  return `${href}${href.includes("?") ? "&" : "?"}${params.toString()}`;
}
