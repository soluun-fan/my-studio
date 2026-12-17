"use client";

import type { Dispatch, SetStateAction } from "react";
import type { GarmentSpec } from "@/types/pattern";
import type { Seam } from "@/types/sewing";

/** The next free id for a seam sewn by hand: `user-1`, `user-2` … never reused while the seam list holds it. */
const nextSeamId = (seams: readonly Seam[]) => {
  const taken = new Set(seams.map(({ id }) => id));
  let n = 1;
  while (taken.has(`user-${n}`)) n++;
  return `user-${n}`;
};

/** A seam with its type and fold replaced; absent values are left out, so a plain seam stays as it was saved. */
const withType = (seam: Seam, { kind, fold }: Pick<Seam, "kind" | "fold">): Seam => {
  const next: Seam = { ...seam, kind, fold };
  if (!kind) delete next.kind;
  if (!fold) delete next.fold;
  return next;
};

/**
 * Seams sewn by hand (`GarmentSpec.seams`, C1): add one, turn one over (`flip`: side b sewn the other way), or unpick one; and
 * drafted seams unpicked or sewn again (C5); a seam's type and fold (D4). Each is one spec change, so one undo step, saved with
 * the design and the project file, and the drape sews it.
 */
export function useSeams(setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const add = (seam: Omit<Seam, "id" | "from">) => setSpec((prev) => {
    const added = prev.seams?.added ?? [];
    return { ...prev, seams: { added: [...added, { ...seam, id: nextSeamId(added), from: "user" }], removed: prev.seams?.removed ?? [] } };
  });
  const remove = (id: string) => setSpec((prev) => {
    if (!prev.seams) return prev;
    const added = prev.seams.added.filter((seam) => seam.id !== id);
    return { ...prev, seams: added.length || prev.seams.removed.length ? { ...prev.seams, added } : undefined };
  });
  const flip = (id: string) => setSpec((prev) => !prev.seams ? prev
    : { ...prev, seams: { ...prev.seams, added: prev.seams.added.map((seam) => (seam.id === id ? { ...seam, flip: !seam.flip || undefined } : seam)) } });
  // The seam's type and fold (D4): Turned (no kind) or a fold angle; the fold is kept while Turned, so switching back restores it.
  const setType = (id: string, change: Pick<Seam, "kind" | "fold">) => setSpec((prev) => !prev.seams ? prev
    : { ...prev, seams: { ...prev.seams, added: prev.seams.added.map((seam) => (seam.id === id ? withType(seam, change) : seam)) } });
  // Drafted seams (C5) by `draftSeamId`: unpicked, their edges come apart and are free for seams sewn by hand; restored, sewn again.
  const setRemoved = (change: (removed: string[]) => string[]) => setSpec((prev) => {
    const added = prev.seams?.added ?? [], removed = change(prev.seams?.removed ?? []);
    return { ...prev, seams: added.length || removed.length ? { added, removed } : undefined };
  });
  const unpickDrafted = (ids: string[]) => setRemoved((removed) => [...new Set([...removed, ...ids])]);
  const restoreDrafted = (ids: string[]) => setRemoved((removed) => removed.filter((id) => !ids.includes(id)));
  return { add, flip, remove, setType, unpickDrafted, restoreDrafted };
}
