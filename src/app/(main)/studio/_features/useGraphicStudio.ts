"use client";

import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import type { GarmentSpec } from "@/types/pattern";
import type { GraphicRefusal, GraphicStudio, PieceGraphic } from "@/types/pieceGraphic";

/** None placed yet. */
const NONE: PieceGraphic[] = [];

const nextId = (list: PieceGraphic[]): PieceGraphic["id"] => `graphic-${Math.max(0, ...list.map(({ id }) => Number(id.slice(8)))) + 1}`;

/**
 * The design's graphics and logos (F4, `spec.graphics`): each add, move, resize, turn or removal is one change of the spec, so one
 * undo step, and it is saved with the design. The one picked on the 2D sheet and why an upload was refused are kept here too.
 */
export function useGraphicStudio(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>): GraphicStudio {
  const [selected, select] = useState<PieceGraphic["id"] | null>(null);
  const [refusal, refuse] = useState<GraphicRefusal | null>(null);
  const graphics = spec.graphics ?? NONE;
  // A refusal is shown for a while, then goes.
  useEffect(() => { if (!refusal) return; const timer = window.setTimeout(() => refuse(null), 8000); return () => window.clearTimeout(timer); }, [refusal]);
  const edit = (change: (list: PieceGraphic[]) => PieceGraphic[]) =>
    setSpec((current) => {
      const list = change(current.graphics ?? NONE);
      return { ...current, graphics: list.length ? list : undefined };
    });
  const add: GraphicStudio["add"] = (graphic) => {
    const id = nextId(graphics);
    edit((list) => [...list, { ...graphic, id }]);
    select(id);
    refuse(null);
  };
  const change: GraphicStudio["change"] = (id, patch) => edit((list) => list.map((each) => (each.id === id ? { ...each, ...patch } : each)));
  const remove: GraphicStudio["remove"] = (id) => {
    edit((list) => list.filter((each) => each.id !== id));
    if (selected === id) select(null);
  };
  return { graphics, selected: graphics.some(({ id }) => id === selected) ? selected : null, select, add, change, remove, refusal, refuse };
}
