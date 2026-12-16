"use client";

import { useEffect, useState } from "react";
import { seamSideOfClicks } from "@/lib/sewing/seamSideOfClicks";
import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern } from "@/types/pattern";
import type { OutlineAt, Seam, SeamSide } from "@/types/sewing";

export type SewingMode = "segment" | "free";
/** A side being clicked: its piece and the places clicked on it so far. */
type Clicks = { piece: ClothPieceId; at: OutlineAt[] };
/** The picked seam lives in the studio's selection (`usePieceSelection.pickedSeam`), so other windows can read it. */
type SeamPick = { selected: string | null; select: (id: string | null) => void };

/**
 * The 2D sewing tools (CLO's Segment Sewing and Free Sewing, C1–C2). Segment: click an edge near the end that starts the seam, then
 * the edge it is sewn to near its matching end. Free: click where the seam starts and ends on one piece, then on the other.
 * M:N (C2): Shift + click adds the edge to the side being made and keeps it open; a plain click (or Enter) ends that side, so one
 * edge can be sewn to several, or several to several, the longer side gathering into the shorter. The second side ended, the seam
 * is added (`onSew`). Esc, or another tool, drops a seam half made.
 */
export function useSewingTool(mode: SewingMode | null, pattern: DraftedPattern, onSew: (seam: Omit<Seam, "id" | "from">) => void, { selected, select: setSelected }: SeamPick) {
  const [first, setFirst] = useState<SeamSide[] | null>(null);
  const [current, setCurrent] = useState<SeamSide[]>([]);
  const [clicks, setClicks] = useState<Clicks | null>(null);
  const drop = () => { setFirst(null); setCurrent([]); setClicks(null); };
  const [lastMode, setLastMode] = useState(mode);
  if (mode !== lastMode) { setLastMode(mode); drop(); setSelected(null); }
  // One side ended: the first is kept, the second sews the seam.
  const endSide = (side: SeamSide[]) => {
    setCurrent([]);
    if (!first) return setFirst(side);
    setFirst(null);
    onSew({ a: first, b: side });
  };
  useEffect(() => {
    if (!mode) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { drop(); setSelected(null); }
      else if (event.key === "Enter" && current.length && !clicks) { event.preventDefault(); endSide(current); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const pick = (piece: ClothPieceId, at: OutlineAt, isAdding = false) => {
    const shape = pattern.pieces.find(({ id }) => id === piece);
    if (!mode || !shape) return;
    setSelected(null);
    const needed = mode === "segment" ? 1 : 2;
    // Both ends of a side are on one piece: a click on another piece starts the side again there.
    const so = clicks && clicks.piece === piece ? [...clicks.at, at] : [at];
    if (so.length < needed) return setClicks({ piece, at: so });
    setClicks(null);
    const side = [...current, seamSideOfClicks(piece, shape, so[0], so[1])];
    if (isAdding) return setCurrent(side);
    endSide(side);
  };
  const pending = [...(first ?? []), ...current];
  /** The side being made (1 or 2) and its edges so far, while a seam is half made. */
  const making = first || current.length ? { side: first ? 2 : 1, edges: current.length } : null;
  return { pending, making, clicks, pick, clear: () => { drop(); setSelected(null); }, selected, select: setSelected };
}
