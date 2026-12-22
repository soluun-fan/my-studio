"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import type { DrapedGarment } from "@/types/drape";
import type { LiveFrame } from "@/types/live";
import type { GarmentSpec } from "@/types/pattern";
import type { ShownPiece } from "@/types/shaping";
import type { LiveClothLink } from "./LiveClothLink";

/** Live cloth moves every frame; guides on it need to follow only this often (s). */
const EVERY = 0.4;

/**
 * The pieces of cloth on screen and the garment they were cut from: the finished drape, or the live cloth as it hangs (once sewn),
 * read now and then. While `isHeld` (a grip is pulled) they stay as they were, so nothing slips from under the finger.
 */
export function useShownPieces(spec: GarmentSpec, garment: DrapedGarment | null, live: LiveClothLink | null, isHeld: boolean): { spec: GarmentSpec; pieces: ShownPiece[] } | null {
  const [read, setRead] = useState<{ link: LiveClothLink; pieces: ShownPiece[] } | null>(null);
  const last = useRef<{ at: number; frame: LiveFrame | null }>({ at: 0, frame: null });
  useFrame(({ clock }) => {
    const frame = live?.frame;
    if (!live || !frame || isHeld || frame.phase === "sewing" || frame === last.current.frame || (read?.link === live && clock.elapsedTime - last.current.at < EVERY)) return;
    last.current = { at: clock.elapsedTime, frame };
    setRead({ link: live, pieces: live.parts.map(({ key, pieceId, uv, index, first, count }) => ({ key, pieceId, uv, index, position: frame.positions.slice(first * 3, (first + count) * 3) })) });
  });
  const still = useMemo(() => garment?.parts.map(({ key, pieceId, uv, index, position }): ShownPiece => ({ key, pieceId, uv, index, position })) ?? null, [garment]);
  if (live) return read?.link === live ? { spec: live.request.spec, pieces: read.pieces } : null;
  return still && { spec, pieces: still };
}
