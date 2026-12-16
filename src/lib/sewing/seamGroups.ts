import type { SeamGroup } from "@/types/seamList";
import type { SeamLength } from "@/types/sewing";
import { seamNameOf } from "./seamNameOf";

/**
 * The seam list's rows (C4): drafted seam parts that make one seam (a sleeve cap's four parts, a band's four quarters) as one row,
 * in the garment's own order. Lengths add up; the fit is the first part's; `off` is the part furthest from what the draft meant.
 */
export function seamGroups(rows: readonly SeamLength[]): SeamGroup[] {
  const groups = new Map<string, SeamGroup>();
  for (const row of rows) {
    const { name, place } = seamNameOf(row.id);
    const key = name === "other" ? row.id : `${name}/${place.side}/${place.part}/${place.band}`;
    const group = groups.get(key);
    if (!group) {
      groups.set(key, { key, name, place, ids: [row.id], a: row.a, b: row.b, fit: row.kind, off: row.off });
      continue;
    }
    group.ids.push(row.id);
    group.a += row.a;
    group.b += row.b;
    if (Math.abs(row.off) > Math.abs(group.off)) group.off = row.off;
  }
  return [...groups.values()];
}
