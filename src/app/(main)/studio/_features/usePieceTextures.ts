"use client";

import { useEffect, useMemo, useState } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { PieceFabrics } from "@/types/drape";
import type { FabricDye, FabricId, FabricTextures } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceDye } from "@/types/prints";
import { fabricTexture } from "./fabricTexture";
import { imageFabricTextures } from "./imageFabricTextures";
import { requestFabric } from "./requestFabric";

type Cloth = { fabric: FabricId; dye: FabricDye };
type Drawn = { byKey: Partial<Record<string, FabricTextures>> };
const keyOf = ({ fabric, dye }: Cloth) => `${fabric}|${dye.hex}|${dye.print}|${dye.printHex}`;

/**
 * The textures of pieces cut from other cloth than the garment's: another fabric (`pieceFabrics`, in that fabric's colour from
 * `colours`, else the garment's) or another colour and print (`pieceDyes`, D-72). One set per cloth, shared by its pieces. A piece
 * whose set is not drawn yet is absent, and is drawn in the garment's cloth meanwhile.
 */
export function usePieceTextures(pieceFabrics: PieceFabrics | undefined, garment: { material: FabricId; dye: FabricDye }, colours: Partial<Record<FabricId, string>>, pieceDyes?: Partial<Record<ClothPieceId, PieceDye>>): Partial<Record<ClothPieceId, FabricTextures>> {
  const { material, dye } = garment;
  const { hex, print, printHex } = dye;
  const cloths = useMemo(() => {
    const pieces = new Set([...Object.keys(pieceFabrics ?? {}), ...Object.keys(pieceDyes ?? {})] as ClothPieceId[]);
    return [...pieces].map((piece): [ClothPieceId, Cloth] => {
      const fabric = pieceFabrics?.[piece] ?? material, own = pieceDyes?.[piece];
      const ground = own?.hex ?? (pieceFabrics?.[piece] ? colours[fabric] : undefined) ?? hex;
      return [piece, { fabric, dye: { hex: ground, print: own?.print ?? print, printHex: own?.printHex ?? printHex } }];
    });
  }, [pieceFabrics, pieceDyes, material, colours, hex, print, printHex]);
  const [drawn, setDrawn] = useState<Drawn>({ byKey: {} });
  useEffect(() => {
    let isCurrent = true;
    const unique = [...new Map(cloths.map(([, cloth]) => [keyOf(cloth), cloth])).values()];
    void Promise.all(unique.map(async (cloth) => {
      const weave = FABRIC_PRESETS[cloth.fabric].weave, pictured = await imageFabricTextures(cloth.fabric, weave, cloth.dye).catch(() => null);
      if (pictured) return [keyOf(cloth), pictured] as const;
      const maps = await requestFabric(weave, cloth.dye);
      return [keyOf(cloth), { weave, hex: cloth.dye.hex, fabric: cloth.fabric, color: fabricTexture(maps.color, true), height: fabricTexture(maps.height, false), roughness: fabricTexture(maps.roughness, false) }] as const;
    })).then((sets) => { if (isCurrent) setDrawn({ byKey: Object.fromEntries(sets) }); });
    return () => { isCurrent = false; };
  }, [cloths]);
  useEffect(() => () => Object.values(drawn.byKey).forEach((set) => { if (set?.normal) return; set?.color.dispose(); set?.height.dispose(); set?.roughness.dispose(); }), [drawn]);
  const byPiece: Partial<Record<ClothPieceId, FabricTextures>> = {};
  for (const [piece, cloth] of cloths) {
    const set = drawn.byKey[keyOf(cloth)];
    if (set) byPiece[piece] = set;
  }
  return byPiece;
}
