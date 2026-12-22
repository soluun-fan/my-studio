import { withAddedPart } from "@/lib/pattern/withAddedPart";
import type { TeePhotoReading } from "@/types/ai";
import type { AddedPartId } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { readingToParts } from "./readingToParts";

type ReadPart = NonNullable<TeePhotoReading["parts"]>[number];

/**
 * The spec with the parts someone described in words (D-67) sewn on after its own, sized as a photo's are (`readingToParts`,
 * `READ_PART_SIZES`), made by the user and as free to shape. An edge that already has a part keeps it: what was described for it is
 * left out, with its tiers. The same spec when nothing could be added.
 */
export function withDescribedParts(spec: GarmentSpec, read: readonly ReadPart[]): GarmentSpec {
  const made = readingToParts(read, { ...spec, addedParts: [] }), given = new Map<string, AddedPartId>();
  let next = spec;
  for (const { id, ...part } of made) {
    const before = next;
    if (part.kind === "patch") next = withAddedPart(next, { ...part, source: "user" });
    else {
      const on = part.on.startsWith("part-") ? given.get(part.on) : part.on;
      if (!on || (on === part.on && (next.addedParts ?? []).some((one) => one.on === on))) continue;
      next = withAddedPart(next, { ...part, on, source: "user" });
    }
    if (next === before) break;
    given.set(id, next.addedParts!.at(-1)!.id);
  }
  return next;
}
