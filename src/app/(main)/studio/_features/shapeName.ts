import { partLookOf } from "@/lib/parts/partLookOf";
import type { AddedPart } from "@/types/addedPart";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import type { ShapeTarget } from "@/types/shaping";

const nameOf = (part: AddedPart, t: Dictionary["shaping"]) => part.name || t.recipes[partLookOf(part)];

/** What a shapeable thing is called: a part by its name (or what it looks like) with where it is sewn, else the garment's length or its sleeves. */
export function shapeName(spec: GarmentSpec, target: ShapeTarget, t: Dictionary["shaping"]): { name: string; place: string } {
  if (target.kind !== "part") return { name: t.targets[target.kind], place: "" };
  const parts = spec.addedParts ?? [], part = parts.find(({ id }) => id === target.id);
  if (!part) return { name: "", place: "" };
  const on = part.on, above = parts.find(({ id }) => id === on);
  const place = above ? t.under.replace("{name}", nameOf(above, t)) : t.places[on as keyof typeof t.places];
  return { name: nameOf(part, t), place };
}
