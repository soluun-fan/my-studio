"use client";

import { useCallback, useState } from "react";
import { seamSideOfClicks } from "@/lib/sewing/seamSideOfClicks";
import { TOPSTITCH } from "@/lib/trims/topstitchSettings";
import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern } from "@/types/pattern";
import type { OutlineAt } from "@/types/sewing";
import type { Topstitch, TopstitchMode, TopstitchStyle } from "@/types/trims";

/** Two clicks closer than this share of a segment are one place. */
const SAME_AT = 1e-3;

/**
 * The 2D topstitch tool (G3), as the sewing tools: edge mode topstitches the whole segment clicked; free mode the span between
 * two clicks on one piece, the shorter way round. A new topstitch takes the style set in the panel and is picked at once, so the
 * panel then changes it.
 */
export function useTopstitchTool(pattern: DraftedPattern, add: (stitch: Omit<Topstitch, "id">) => Topstitch["id"] | null) {
  const [mode, setMode] = useState<TopstitchMode>("edge");
  const [style, setStyle] = useState<TopstitchStyle>({ ...TOPSTITCH.defaults });
  const [pending, setPending] = useState<{ piece: ClothPieceId; at: OutlineAt } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const pick = (piece: ClothPieceId, at: OutlineAt) => {
    const shape = pattern.pieces.find(({ id }) => id === piece);
    if (!shape) return;
    if (mode === "edge") {
      setSelected(add({ ...style, piece, from: { segment: at.segment, at: 0 }, to: { segment: at.segment, at: 1 } }));
      return;
    }
    // Both ends are on one piece: a click on another piece starts again there.
    if (!pending || pending.piece !== piece) return setPending({ piece, at });
    setPending(null);
    if (pending.at.segment === at.segment && Math.abs(pending.at.at - at.at) < SAME_AT) return;
    const side = seamSideOfClicks(piece, shape, pending.at, at);
    setSelected(add({ ...style, piece, from: side.from, to: side.to, ...(side.isBackwards ? { isBackwards: true } : {}) }));
  };
  const changeMode = (next: TopstitchMode) => { setMode(next); setPending(null); };
  // Stable, so the panel drops a half-made topstitch only when it closes (another tool picked), not on every render.
  const clear = useCallback(() => setPending(null), []);
  return { mode, setMode: changeMode, style, setStyle, pending, selected, select: setSelected, pick, clear };
}
