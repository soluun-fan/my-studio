"use client";

import { useEffect, useState } from "react";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { AvatarMeasures, MannequinSettings } from "@/types/garment3d";
import type { MannequinRequest } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { fetchMannequin } from "./fetchMannequin";

/** Wait (ms) for a dragged slider to rest; the mannequin is the one the drape asks for, so it is usually made already. */
const PAUSE = 180;

/**
 * What a tape reads on the avatar as it is now built, for the editor to show the measurements left at usual. The last reading stays
 * while the next avatar is made; `isCurrent` says whether it is this avatar's.
 */
export function useAvatarMeasures(spec: GarmentSpec, mannequin: MannequinSettings) {
  const key = JSON.stringify(wearerOf(spec, mannequin));
  const [reading, setReading] = useState<{ key: string; measures: AvatarMeasures } | null>(null);

  useEffect(() => {
    let isLive = true;
    const timer = window.setTimeout(() => {
      fetchMannequin(JSON.parse(key) as MannequinRequest)
        .then((mesh) => { if (isLive) setReading({ key, measures: mesh.measures }); })
        .catch(() => undefined);
    }, PAUSE);
    return () => { isLive = false; window.clearTimeout(timer); };
  }, [key]);

  return { measures: reading?.measures ?? null, isCurrent: reading?.key === key };
}
