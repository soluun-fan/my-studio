"use client";

import { type Dispatch, type SetStateAction, useState } from "react";
import { withPartChanged, type PartChange } from "@/lib/pattern/withPartChanged";
import { withoutAddedPart } from "@/lib/pattern/withoutAddedPart";
import { withDescribedParts } from "@/lib/parts/withDescribedParts";
import type { AddedPartId, PartPlace } from "@/types/addedPart";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import type { PartRecipe, ShapeKey, ShapeTarget } from "@/types/shaping";
import { shapeRange } from "./shapeRange";
import { useEscape } from "./useEscape";
import { withPartMoved } from "./withPartMoved";
import { withPartSwapped } from "./withPartSwapped";
import { withRecipe } from "./withRecipe";
import { withShape } from "./withShape";

/** How much one press of Longer or Fuller does (cm, ratio): enough to see, small enough to stop where you like. */
const PRESS = { long: 2, wide: 2, full: 0.2, count: 1 } as const;

type DescribedPart = NonNullable<TeePhotoReading["parts"]>[number];
const sameShape = (a: GarmentSpec, b: GarmentSpec) => JSON.stringify([a.measurements, a.addedParts, a.pointMoves]) === JSON.stringify([b.measurements, b.addedParts, b.pointMoves]);

/**
 * Shaping by hand: what is taken hold of (a generated part, the garment's length, its sleeves) and everything that can be done to
 * it. A drag only changes `draft`, which the 3D window previews; letting go puts it into the studio's own spec once, so one drag
 * is one undo step and one drape. Undoing a part away lets go of it.
 */
export function useShapeStudio(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>, isGuided: boolean) {
  const [picked, select] = useState<ShapeTarget | null>(null);
  const [draft, setDraft] = useState<GarmentSpec | null>(null);
  const isThere = picked && (picked.kind === "part" ? spec.addedParts?.some(({ id }) => id === picked.id) : shapeRange(spec, picked, "long"));
  const target = isThere ? picked : null;
  useEscape(target !== null, () => select(null));

  return {
    spec, target, draft, select, isGuided,
    /** A drag in progress: the garment as it would be, shown but not yet draped. */
    preview: (key: ShapeKey, value: number) => { if (target) setDraft(withShape(spec, target, key, value)); },
    previewPart: (id: AddedPartId, change: PartChange) => setDraft(withPartChanged(spec, id, change)),
    /** A clay drag on the garment itself (D-69): the whole spec as it would be. */
    previewSpec: (next: GarmentSpec) => setDraft(next),
    /** Lets go of a clay drag: its size and corners go into the garment, unless they are as they are now. */
    keep: (next: GarmentSpec) => {
      setSpec((now) => (sameShape(now, next) ? now : { ...now, measurements: next.measurements, ...(next.pointMoves ? { pointMoves: next.pointMoves } : {}) }));
      setDraft(null);
    },
    /** Lets go of a drag: `isKept` puts it in the garment, else it springs back. */
    drop: (isKept: boolean) => {
      if (isKept && draft && !sameShape(draft, spec)) setSpec((now) => ({ ...now, measurements: draft.measurements, ...(draft.addedParts ? { addedParts: draft.addedParts } : {}), ...(draft.pointMoves ? { pointMoves: draft.pointMoves } : {}) }));
      setDraft(null);
    },
    press: (key: ShapeKey, way: 1 | -1) => {
      const range = target && shapeRange(spec, target, key);
      if (range) setSpec((now) => withShape(now, target, key, range.value + way * Math.min(PRESS[key], (range.max - range.min) / 5)));
    },
    setValue: (key: ShapeKey, value: number) => { if (target) setSpec((now) => withShape(now, target, key, value)); },
    changePart: (id: AddedPartId, change: PartChange) => setSpec((now) => withPartChanged(now, id, change)),
    add: (recipe: PartRecipe, name: string) => {
      const next = withRecipe(spec, recipe, name), made = next.addedParts?.at(-1);
      if (next === spec || !made) return;
      setSpec((now) => withRecipe(now, recipe, name));
      select({ kind: "part", id: made.id });
    },
    /** Sews on the parts described in words (D-67), picks the first, and says how many went on. */
    addDescribed: (read: DescribedPart[]) => {
      const next = withDescribedParts(spec, read), made = next.addedParts?.[spec.addedParts?.length ?? 0];
      if (next === spec || !made) return 0;
      setSpec((now) => withDescribedParts(now, read));
      select({ kind: "part", id: made.id });
      return (next.addedParts?.length ?? 0) - (spec.addedParts?.length ?? 0);
    },
    swap: (id: AddedPartId, recipe: PartRecipe, name: string) => setSpec((now) => withPartSwapped(now, id, recipe, name)),
    move: (id: AddedPartId, to: PartPlace) => setSpec((now) => withPartMoved(now, id, to)),
    remove: (id: AddedPartId) => setSpec((now) => withoutAddedPart(now, id)),
  };
}

export type ShapeStudio = ReturnType<typeof useShapeStudio>;
