import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import type { ShapeTarget } from "@/types/shaping";

/** What a shapeable thing is called: a part by its name with where it is sewn, else the garment's length or its sleeves. */
export function shapeName(spec: GarmentSpec, target: ShapeTarget, t: Dictionary["shaping"]): { name: string; place: string } {
  if (target.kind !== "part") return { name: t.targets[target.kind], place: "" };
  const parts = spec.addedParts ?? [], part = parts.find(({ id }) => id === target.id);
  if (!part) return { name: "", place: "" };
  const on = part.on, above = parts.find(({ id }) => id === on);
  const place = above ? t.under.replace("{name}", above.name ?? t.part) : t.places[on as keyof typeof t.places];
  return { name: part.name ?? t.part, place };
}
