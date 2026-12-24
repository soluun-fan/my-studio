"use client";

import { type Dispatch, type SetStateAction, useState } from "react";
import { withHeadOpening } from "@/lib/pattern/withHeadOpening";
import type { FabricId } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import { withSeamsFollowed } from "./withSeamsFollowed";

/** The pattern's hand edits (D-103): outline points moved or added, parts bent, pieces scaled. All undefined: none. */
const handEditsOf = (spec: GarmentSpec) => [spec.pointMoves, spec.outlineEdits, spec.pieceScales];

/**
 * A size or fabric change redrafts the pattern (D-103). Hand edits are offsets from the draft, so after a redraft they sit on
 * the new draft where the old one had them, which may no longer be where they were meant: before such a change, while the
 * pattern has hand edits, the person is asked first: keep the edits, redraft without them, or leave the size as it was. Asked once
 * for a set of edits: the next change asks again only after a new hand edit. A fabric change asks only when it redrafts (a woven
 * tee or dress whose neck is smaller than the head gains or loses its back zip, `withHeadOpening`).
 */
export function useRedraftGuard(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [acceptedEdits, setAcceptedEdits] = useState<unknown[] | null>(null);
  const edits = handEditsOf(spec);
  const hasEdits = edits.some(Boolean);
  const isAccepted = acceptedEdits !== null && acceptedEdits.every((each, k) => each === edits[k]);

  const guard = (change: () => void) => {
    if (!hasEdits || isAccepted) return change();
    setPending(() => change);
  };
  return {
    isAsking: pending !== null,
    guard,
    guardFabric: (fabric: FabricId, change: () => void) =>
      withHeadOpening(spec, fabric).style.backZip === spec.style.backZip ? change() : guard(change),
    keepEdits: () => { pending?.(); setAcceptedEdits(edits); setPending(null); },
    dropEdits: () => {
      pending?.();
      setSpec((now) => withSeamsFollowed(now, { ...now, pointMoves: undefined, outlineEdits: undefined, pieceScales: undefined }));
      setPending(null);
    },
    cancel: () => setPending(null),
  };
}

export type RedraftGuard = ReturnType<typeof useRedraftGuard>;
