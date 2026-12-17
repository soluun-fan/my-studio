import { useMemo } from "react";
import type { DrapedGarment } from "@/types/drape";
import type { DrapedThread } from "@/types/drapedThread";
import type { PieceFlags } from "@/types/pieceFlags";
import SeamThreadLine from "./SeamThreadLine";

type SeamThreads3DProps = {
  garment: DrapedGarment;
  isExploded: boolean;
  /** The seam picked in the studio's selection (`Seam.id` / `draftSeamId`), shared with the 2D sewing tools. */
  picked: string | null;
  onPick: (seam: string | null) => void;
  /** Pieces hidden in the Object Browser: their threads are not drawn. */
  flags?: PieceFlags;
};

/** Seams told apart by colour, as the 2D sheet pairs them; the picked one is drawn in the selection pink. */
const COLOURS = ["#4f8fd6", "#3fae8a", "#d9a03f", "#9b7fd4", "#d1685a", "#4fb3c4"];
const PICKED = "#dc7584";

/**
 * The garment's seams as sewing threads between its pieces in 3D (C3), seen while the pieces are laid apart: each seam a set of
 * lines from point to point. Clicking a seam picks it (again: lets it go), and the 2D pattern and the panels show the same seam.
 */
export default function SeamThreads3D({ garment, isExploded, picked, onPick, flags }: SeamThreads3DProps) {
  const seams = useMemo(() => {
    const isHidden = ([part]: DrapedThread["a"]) => Boolean(flags?.[garment.parts[part]?.pieceId]?.hidden);
    const bySeam = new Map<string, DrapedThread[]>();
    for (const thread of garment.threads ?? []) {
      if (!garment.parts[thread.a[0]] || !garment.parts[thread.b[0]] || isHidden(thread.a) || isHidden(thread.b)) continue;
      bySeam.set(thread.seam, [...(bySeam.get(thread.seam) ?? []), thread]);
    }
    return [...bySeam];
  }, [garment, flags]);
  if (!seams.length) return null;
  return (
    <group>
      {seams.map(([seam, threads], k) => (
        <SeamThreadLine key={seam} parts={garment.parts} threads={threads} colour={seam === picked ? PICKED : COLOURS[k % COLOURS.length]}
          isPicked={seam === picked} isExploded={isExploded} onPick={(id) => onPick(id === picked ? null : id)} />
      ))}
    </group>
  );
}
