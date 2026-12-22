import type { BeltKind } from "@/types/style";

const READ_KINDS: Record<string, BeltKind> = { leather_buckle: "leather", cord_tassels: "cord", corset: "corset" };

/** A belt colour that reads as silver: light and nearly without hue (each channel within 30 of the others, their mean 150–235). */
function isSilver(hex: string | null | undefined): boolean {
  if (!hex) return false;
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), mean = (r + g + b) / 3;
  return Math.max(r, g, b) - Math.min(r, g, b) <= 30 && mean >= 150 && mean <= 235;
}

/**
 * What is worn at the waist, from the reader's word and the belt's pixels (D-87): its sash, leather buckle, cord and corset as
 * D-77 named them; on a deel a buckled belt whose own or second colour is silver is the silver-plated мөнгөн бүс, which the reader
 * has no word for (its plates read as a buckle). Undefined: the wound sash. `isSilverMain`: the silver is the belt's own colour,
 * so the strap under the plates is left its leather colour rather than dyed silver.
 */
export function beltKindOfPhoto(read: string | undefined, isDeel: boolean, beltHex: string | null | undefined, accentHex: string | null | undefined): { kind?: BeltKind; isSilverMain: boolean } {
  const kind = READ_KINDS[read ?? "sash"];
  if (kind === "leather" && isDeel && (isSilver(beltHex) || isSilver(accentHex))) return { kind: "plates", isSilverMain: isSilver(beltHex) };
  return { ...(kind && { kind }), isSilverMain: false };
}
