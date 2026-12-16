"use client";

import { useEffect, useState } from "react";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { mannequinOfMesh } from "@/lib/mannequin/mannequinOfMesh";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { ClothPieceId } from "@/types/freePiece";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { fetchMannequin } from "./fetchMannequin";

/**
 * The edges of a piece as the 3D garment names them (`sideLeft`, `armholeTop`, `hem`, a drawn piece's `s1` …): the names an
 * elastic edge (D5) is kept under. Built in the browser from the garment's own design on its mannequin (the same one the drape
 * asks for, kept by `fetchMannequin`), so they are always the solver's. Null until known, or with no piece.
 */
export function usePieceEdgeNames(spec: GarmentSpec, mannequin: MannequinSettings, piece: ClothPieceId | null): string[] | null {
  const [known, setKnown] = useState<{ spec: GarmentSpec; piece: ClothPieceId; names: string[] } | null>(null);
  useEffect(() => {
    if (!piece) return;
    let isGone = false;
    fetchMannequin(wearerOf(spec, mannequin))
      .then((mesh) => {
        if (isGone) return;
        const design = designGarment(spec, draftPattern(spec), mannequinOfMesh(mesh));
        const names = [...new Set(design.pieces.filter(({ pieceId }) => pieceId === piece).flatMap(({ edges }) => edges.map(({ name }) => name)))];
        setKnown({ spec, piece, names });
      })
      .catch(() => undefined);
    return () => { isGone = true; };
  }, [spec, mannequin, piece]);
  return known && known.spec === spec && known.piece === piece ? known.names : null;
}
