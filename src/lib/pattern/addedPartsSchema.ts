import { z } from "zod";
import type { AddedPart, AddedPartId } from "@/types/addedPart";
import { KEPT_LOOKS } from "@/lib/parts/keptLooks";
import { PATCH_LOOKS } from "@/lib/ornaments/patchLooks";
import { ADDED_PART_LIMITS } from "./addedPartLimits";
import { partLimitsOf } from "./partLimitsOf";

const { edge, patch, binding, knots, most } = ADDED_PART_LIMITS;
const within = ({ min, max }: { min: number; max: number }) => z.number().min(min).max(max);
const id = z.custom<AddedPartId>((value) => typeof value === "string" && /^part-[1-9]\d{0,2}$/.test(value));
const base = { id, name: z.string().max(40).optional(), source: z.enum(["photo", "user"]) };
const isWithin = (value: number, { min, max }: { min: number; max: number }) => value >= min && value <= max;
const share = z.number().min(0).max(1);

const part: z.ZodType<AddedPart> = z.discriminatedUnion("kind", [
  z.object({ ...base, kind: z.literal("edge"), on: z.union([z.enum(["neckline", "armhole", "sleeveHem", "waist", "hem"]), id]), depth: within(edge.depth), gather: within(edge.gather), flare: within(edge.flare),
    look: z.enum(KEPT_LOOKS).optional() }),
  z.object({ ...base, kind: z.literal("patch"), on: z.enum(["front", "back"]), at: z.object({ x: share, y: share }), width: within(patch.width), depth: within(patch.depth),
    look: z.enum(PATCH_LOOKS).optional() }),
  // D-71: a binding round an edge, knot buttons down an opening.
  z.object({ ...base, kind: z.literal("binding"), on: z.enum(["opening", "collarEdge", "sleeveHem", "hem"]), width: within(binding.width) }),
  z.object({ ...base, kind: z.literal("knots"), on: z.literal("opening"), count: z.number().int().min(knots.count.min).max(knots.count.max) }),
]);

/** Generated parts (`GarmentSpec.addedParts`), checked wherever a spec comes in: ids unique, a part on a part comes after the edge part it hangs from. */
export const addedPartsSchema = z.array(part).max(most)
  .refine((parts) => new Set(parts.map((one) => one.id)).size === parts.length)
  .refine((parts) => parts.every((one, index) => one.kind !== "edge" || !one.on.startsWith("part-") || parts.slice(0, index).some((before) => before.id === one.on && before.kind === "edge")))
  .refine((parts) => parts.every((one) => {
    if (one.kind !== "edge") return true;
    const limits = partLimitsOf(one, parts);
    return isWithin(one.depth, limits.depth) && isWithin(one.gather, limits.gather) && isWithin(one.flare, limits.flare);
  }));
