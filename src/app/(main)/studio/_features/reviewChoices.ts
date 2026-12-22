import type { FabricId, FabricPrint } from "@/types/fabric";
import type { GarmentKind } from "@/types/pattern";
import type { ReviewField } from "@/types/photo";
import type { PlacedMotif } from "@/types/prints";
import type { DressSkirt, DressSleeve, Fit, Neckline } from "@/types/style";
import { SASH_CHOICES } from "./sashChoices";

/** Fabrics offered by feel (photo plan, review card 2): a photo rarely shows the cloth, so the user picks how it feels. */
const FEELS = ["jersey", "poplin", "denim", "chiffon", "wool"] as const satisfies readonly FabricId[];
const FITS = ["slim", "regular", "oversized"] as const satisfies readonly Fit[];
const SKIRTS = ["straight", "flared", "circle", "gathered"] as const satisfies readonly DressSkirt[];
// A separate skirt cut as a full circle still pushes cloth through cloth in the drape (221–291 crossings, tests/garment/garmentStyles): offered on a dress only.
const SKIRT_SHAPES = ["straight", "flared", "gathered"] as const satisfies readonly DressSkirt[];
const DRESS_SLEEVES = ["none", "short", "threeQuarter", "long"] as const satisfies readonly DressSleeve[];
const PRINTS = ["plain", "stripes", "pinstripe", "gingham", "tartan", "dots", "brocade", "floral", "paisley", "roundel", "cloud"] as const satisfies readonly FabricPrint[];
/** One ornament placed on it (D-79); a badge comes only from the photo, so it is offered only when it is the current one. */
const MOTIFS = ["none", "chest_roundel", "back_roundel", "hem_border", "sleeve_bands"] as const satisfies readonly PlacedMotif[];
const TEE_NECKS = ["crew", "vneck"] as const satisfies readonly Neckline[];
/** A deel's edging and its knot buttons (the drafted set, or none). */
const TRIMS = ["none", "contrast"] as const, KNOTS = ["knots", "none"] as const, CUFFS = ["plain", "contrast"] as const;
/** How the edging shows, what is worn at the waist and the sash's own surface (D-77). */
const TRIM_WIDTHS = ["line", "band", "double"] as const, BELT_KINDS = ["sash", "leather", "plates", "cord", "corset"] as const, SASH_PATTERNS = ["plain", "brocade", "embroidered", "striped", "khee"] as const;
const DRESS_NECKS = ["crew", "vneck", "scoop", "square", "boat", "offShoulder"] as const satisfies readonly Neckline[];

/**
 * What the photo review lets the user pick in place for one of its fields, for this kind of garment; null for the lengths,
 * which are numbers (they change in the Size step); a dress's sleeve is a choice (D-57). A current value outside the list stays offered, first.
 */
export function reviewChoices(field: ReviewField, kind: GarmentKind, current: string | number): readonly string[] | null {
  const choices = field === "fit" ? FITS : field === "skirt" ? (kind === "skirt" ? SKIRT_SHAPES : SKIRTS) : field === "print" ? PRINTS : field === "fabric" ? FEELS : field === "belt" ? SASH_CHOICES
    : field === "motif" ? MOTIFS : field === "trim" ? TRIMS : field === "buttons" ? KNOTS : field === "cuff" ? CUFFS
    : field === "trimWidth" ? TRIM_WIDTHS : field === "beltKind" ? BELT_KINDS : field === "sashPattern" ? SASH_PATTERNS
    : field === "sleeve" && kind === "dress" ? DRESS_SLEEVES
    : field === "neckline" ? (kind === "dress" ? DRESS_NECKS : TEE_NECKS) : null;
  if (!choices || typeof current !== "string") return choices;
  return (choices as readonly string[]).includes(current) ? choices : [current, ...choices];
}
