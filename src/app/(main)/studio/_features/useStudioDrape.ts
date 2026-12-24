"use client";

import { useMemo } from "react";
import { DEEL_DRAPE_FABRICS } from "@/lib/deel/deelDrapeFabrics";
import type { DrapeRequest, PieceFabrics } from "@/types/drape";
import type { FabricId, FabricTuning } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { PieceContacts } from "@/types/layers";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentSpec } from "@/types/pattern";
import { studioTrimsOf } from "./studioTrimsOf";
import { liveGarmentOf } from "./liveGarmentOf";
import { useDrapedGarment } from "./useDrapedGarment";
import { useLiveCloth } from "./useLiveCloth";
import { useStudioSettings } from "./useStudioSettings";

type Drape = { spec: GarmentSpec; fabric: FabricId; mannequin: MannequinSettings; construction?: "ruffle"; under?: DrapeRequest["under"]; tuning?: FabricTuning; pieceFabrics?: PieceFabrics; pieceContacts?: PieceContacts; outfit?: OutfitGarment[]; /** Size and Try sewing: changes are worked out out of sight (`useLiveCloth`). */ isQuiet?: boolean };

/**
 * The 3D window's garment: the server's drape and the live cloth in this browser, which shows every change at once. Garments
 * underneath are not simulated live, so a layered look waits for the server, and Simulate over an outfit sews this garment over
 * the outfit's finished cloth once the server has it.
 *
 * Free mode (plan P4, Settings): wherever the live cloth can run, it is the final garment and the server drapes nothing until
 * `free.askFine` (Fine drape). `saved` is the garment the Save menu writes: the server's, or in free mode the live cloth once still.
 */
export function useStudioDrape({ spec, fabric, mannequin, construction, under, tuning, pieceFabrics, pieceContacts, outfit, isQuiet }: Drape) {
  // Started from nothing with no piece drawn yet: nothing to drape, so no live preview.
  // A deel in a cloth it does not yet drape in (P1, `DEEL_DRAPE_FABRICS`) is not draped at all: shown on the bare mannequin, and said.
  const isDeelClothOut = spec.kind === "deel" && [fabric, ...Object.values(pieceFabrics ?? {})].some((each) => each && !DEEL_DRAPE_FABRICS.includes(each));
  const isLiveAllowed = !under && !outfit?.length && !(spec.isDrawnOnly && !spec.freePieces?.length) && !isDeelClothOut;
  const { freeMode, quality } = useStudioSettings(), isFree = (freeMode && isLiveAllowed) || isDeelClothOut;
  // Normal quality is left out of both requests, so every drape at normal is asked and kept exactly as before (D1).
  const asked = quality === "normal" ? undefined : quality;
  // Zippers zipped up (G2) hold the cloth; kept the same object until they change.
  const zipped = JSON.stringify(studioTrimsOf(spec.zippers) ?? null);
  const trims = useMemo(() => JSON.parse(zipped) ?? undefined, [zipped]) as DrapeRequest["trims"];
  const drape = useDrapedGarment(spec, fabric, mannequin, construction, under, tuning, pieceFabrics, pieceContacts, outfit, isFree, asked, trims);
  const { scene } = drape;
  // Live cloth is sewn over the outfit only when every garment of it is underneath: one worn over would stand in its way (D-65).
  const isUnder = !outfit?.some((garment) => garment.isOver);
  const worn = useMemo(() => (isUnder && outfit?.length && scene.outfit === outfit && scene.garment?.outfit ? { outfit, parts: scene.garment.outfit } : undefined), [isUnder, outfit, scene]);
  const isFinal = isFree && !drape.isServer;
  // The server could not drape it: the live cloth stays on screen as the garment, for as long as the person likes (owner, 2026-12-23),
  // instead of handing back to nothing. Try again hands it to the server's garment once that is ready.
  const isKept = isFinal || drape.hasFailed;
  const live = useLiveCloth(spec, fabric, mannequin, construction, { isFitting: drape.isFitting, isAllowed: isLiveAllowed, isFinal: isKept, isQuiet }, tuning, pieceFabrics, pieceContacts, worn, asked, trims);
  const liveSaved = useMemo(() => (isFinal && live.phase === "still" && live.link ? liveGarmentOf(live.link) : null), [isFinal, live.phase, live.link]);
  const garment = live.isOn ? liveSaved : scene.garment;
  return { ...drape, worn, live, saved: garment, free: { isFinal, askFine: drape.askFine }, isDeelClothOut };
}
