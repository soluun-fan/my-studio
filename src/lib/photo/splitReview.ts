import { sashPatternOf } from "@/lib/pattern/sashPatternOf";
import type { PhotoLook } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoReview, ReviewField } from "@/types/photo";

/** What the studio opens with from one reading: the spec its style comes from and its fabric and print. */
export type ReadingChoices = { spec: GarmentSpec; look: Pick<PhotoLook, "fabric" | "print"> };

/** Two sleeve lengths closer than this (cm) are the same answer: a question about 1.5 cm would only waste the person's time. */
const SAME_CM = 5;

/** A review field's value as the studio shows it (as `PhotoReference`'s `current`), for the fields worth a question. */
function valueOf(field: ReviewField, { spec, look }: ReadingChoices): string | number | null {
  if (field === "fabric") return look.fabric;
  if (field === "print") return look.print;
  if (field === "fit") return spec.style.fit;
  if (field === "neckline") return spec.style.neckline;
  if (field === "skirt") return spec.style.skirt ?? "straight";
  if (field === "trim") return spec.prints?.pieces?.deelCollarEdging ? "contrast" : "none";
  if (field === "cuff") return spec.prints?.pieces?.deelSleeveFacing || spec.prints?.pieces?.deelCuff ? "contrast" : "plain";
  if (field === "buttons") return spec.style.deelButtons ?? "knots";
  if (field === "trimWidth") return spec.style.deelTrimWidth ?? "line";
  if (field === "beltKind") return spec.style.beltKind ?? "sash";
  if (field === "sashPattern") return sashPatternOf(spec);
  if (field === "sleeve") return spec.kind === "dress" ? (spec.style.dressSleeve ?? "none") : spec.measurements.sleeve;
  return null;
}

/**
 * The photo was read twice; where the two readings chose differently a review item is not trusted to either: it is marked split,
 * with the second reading's answer as `other`, so the studio asks "this or that?" instead of guessing. Measured items stay (the
 * pixels settled them), and so do the lengths and the belt, which are dragged or chosen on the card anyway.
 */
export function splitReview(review: PhotoReview, first: ReadingChoices, second: ReadingChoices | null): PhotoReview {
  if (!second) return review;
  const items = review.items.map((item) => {
    if (item.note === "measured") return item;
    const mine = valueOf(item.field, first), theirs = valueOf(item.field, second);
    const isSame = mine === theirs || (typeof mine === "number" && typeof theirs === "number" && Math.abs(mine - theirs) < SAME_CM);
    if (mine === null || theirs === null || isSame) return item;
    return { ...item, confidence: "low" as const, note: "split" as const, other: theirs };
  });
  return { ...review, items };
}
