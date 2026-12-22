import { brocadeFigureHex } from "@/lib/prints/brocadeFigureHex";
import type { GarmentSpec } from "@/types/pattern";
import type { BeltKind, BeltTie, SashPattern } from "@/types/style";

/** A sash's own surface and what is worn at the waist: absent leaves it as it is; `kind` null takes it back to a tied sash. */
export type SashLook = { pattern?: SashPattern; kind?: BeltKind | null; tie?: BeltTie; accentHex?: string | null };

/** An embroidered sash's figure when the photo gave no second colour: gold thread, as on most festive deels' sashes. */
const GOLD = "#c9a245";

/** The second colour a striped sash takes when the photo gave none: its own colour, much lighter or darker. */
function shadeOf(hex: string): string {
  const channels = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), isLight = channels[0] + channels[1] + channels[2] > 380;
  return `#${channels.map((c) => Math.round(isLight ? c * 0.55 : c + (255 - c) * 0.5).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * The design with its sash's own surface (D-77) as its piece's print (D-72, cutting and display only, never draped): stripes along
 * it in the photo's two colours, the brocade figure in its own colour, an embroidered figure as ороолт scrolls in the second colour
 * (else gold), хээ as the алхан meander along it (D-87, the same); plain takes the print away. And what is worn at the waist (`style.beltKind`) and where it is tied (`style.beltTie`, D-87), display only.
 */
export function withSashLook(spec: GarmentSpec, { pattern, kind, tie, accentHex }: SashLook): GarmentSpec {
  const style = { ...spec.style, ...(kind !== undefined && { beltKind: kind ?? undefined }), ...(tie && { beltTie: tie }) };
  if (kind === null) delete style.beltKind;
  // The wearer's left is where a sash is tied without a choice (D-87).
  if (tie === "left") delete style.beltTie;
  if (!pattern) return { ...spec, style };
  const own = spec.prints?.pieces?.sash, ground = own?.hex ?? null;
  const print = pattern === "striped" ? { print: "stripes" as const, printHex: accentHex ?? shadeOf(ground ?? "#7a7a7a") }
    : pattern === "brocade" ? { print: "brocade" as const, ...(ground && { printHex: brocadeFigureHex(ground) }) }
    : pattern === "embroidered" ? { print: "oroolt" as const, printHex: accentHex ?? GOLD }
    : pattern === "khee" ? { print: "meander" as const, printHex: accentHex ?? GOLD } : { print: "plain" as const };
  const sash = { ...(own?.hex && { hex: own.hex }), ...print };
  return { ...spec, style, prints: { ...spec.prints, pieces: { ...spec.prints?.pieces, sash } } };
}
