"use client";

import { useEffect, useState } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { PieceFabrics } from "@/types/drape";
import type { FabricDye, FabricId, FabricTextures } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import { fabricTexture } from "./fabricTexture";
import { requestFabric } from "./requestFabric";

type Drawn = { pieceFabrics?: PieceFabrics; byFabric: Partial<Record<FabricId, FabricTextures>> };

/**
 * The textures of pieces cut from another fabric than the garment's (`pieceFabrics`), in that fabric's colour (`colours`, else the
 * garment's, which also gives the print): one set per fabric,
 * shared by its pieces. A piece whose set is not drawn yet is absent, and is drawn in the garment's fabric meanwhile.
 */
export function usePieceTextures(pieceFabrics: PieceFabrics | undefined, { hex, print, printHex }: FabricDye, colours: Partial<Record<FabricId, string>>): Partial<Record<ClothPieceId, FabricTextures>> {
  const [drawn, setDrawn] = useState<Drawn>({ byFabric: {} });
  useEffect(() => {
    let isCurrent = true;
    const ids = [...new Set(Object.values(pieceFabrics ?? {}))].filter((id): id is FabricId => id !== undefined);
    void Promise.all(ids.map(async (id) => {
      const weave = FABRIC_PRESETS[id].weave, own = colours[id] ?? hex, maps = await requestFabric(weave, { hex: own, print, printHex });
      return [id, { weave, hex: own, fabric: id, color: fabricTexture(maps.color, true), height: fabricTexture(maps.height, false), roughness: fabricTexture(maps.roughness, false) }] as const;
    })).then((sets) => { if (isCurrent) setDrawn({ pieceFabrics, byFabric: Object.fromEntries(sets) }); });
    return () => { isCurrent = false; };
  }, [pieceFabrics, hex, print, printHex, colours]);
  useEffect(() => () => Object.values(drawn.byFabric).forEach((set) => { set.color.dispose(); set.height.dispose(); set.roughness.dispose(); }), [drawn]);
  const byPiece: Partial<Record<ClothPieceId, FabricTextures>> = {};
  for (const [piece, id] of Object.entries(pieceFabrics ?? {}) as [ClothPieceId, FabricId][]) {
    const set = drawn.byFabric[id];
    if (set) byPiece[piece] = set;
  }
  return byPiece;
}
