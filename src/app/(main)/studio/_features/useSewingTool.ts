"use client";

import { useEffect, useState } from "react";
import { seamSideOfClicks } from "@/lib/sewing/seamSideOfClicks";
import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern } from "@/types/pattern";
import type { OutlineAt, Seam, SeamSide } from "@/types/sewing";

export type SewingMode = "segment" | "free";
/** A side being clicked: its piece and the places clicked on it so far. */
type Clicks = { piece: ClothPieceId; at: OutlineAt[] };

/**
 * The 2D sewing tools (CLO's Segment Sewing and Free Sewing, C1). Segment: click an edge near the end that starts the seam, then
 * the edge it is sewn to near its matching end. Free: click where the seam starts and ends on one piece, then on the other.
 * The second side done, the seam is added (`onSew`). Esc, or another tool, drops a seam half made.
 */
/** The picked seam lives in the studio's selection (`usePieceSelection.pickedSeam`), so other windows can read it. */
type SeamPick = { selected: string | null; select: (id: string | null) => void };

export function useSewingTool(mode: SewingMode | null, pattern: DraftedPattern, onSew: (seam: Omit<Seam, "id" | "from">) => void, { selected, select: setSelected }: SeamPick) {
  const [first, setFirst] = useState<SeamSide | null>(null);
  const [clicks, setClicks] = useState<Clicks | null>(null);
  const clear = () => { setFirst(null); setClicks(null); setSelected(null); };
  const [lastMode, setLastMode] = useState(mode);
  if (mode !== lastMode) { setLastMode(mode); clear(); }
  useEffect(() => {
    if (!mode) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setFirst(null); setClicks(null); setSelected(null); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, setSelected]);

  const pick = (piece: ClothPieceId, at: OutlineAt) => {
    const shape = pattern.pieces.find(({ id }) => id === piece);
    if (!mode || !shape) return;
    setSelected(null);
    const needed = mode === "segment" ? 1 : 2;
    // Both ends of a side are on one piece: a click on another piece starts the side again there.
    const so = clicks && clicks.piece === piece ? [...clicks.at, at] : [at];
    if (so.length < needed) return setClicks({ piece, at: so });
    setClicks(null);
    const side = seamSideOfClicks(piece, shape, so[0], so[1]);
    if (!first) return setFirst(side);
    setFirst(null);
    onSew({ a: [first], b: [side] });
  };
  return { first, clicks, pick, clear, selected, select: setSelected };
}
