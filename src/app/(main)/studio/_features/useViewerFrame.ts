"use client";

import { useMemo } from "react";
import type { MannequinKind, ViewerFrame } from "@/types/garment3d";
import type { ArmJoints } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { armReach } from "./armReach";
import { framedWithArms } from "./framedWithArms";
import { garmentFrame } from "./garmentFrame";
import { hemDrop } from "./hemDrop";
import { useShape } from "./useShape";

/** Room (m) under a part at the hem for the grip that pulls it longer. */
const GRIP_ROOM = 0.05;

/**
 * What the viewer's camera frames: the garment (and one worn under it, framed together) on this mannequin, grown to take in
 * parts hanging below the hem as soon as they are added, and arms posed by hand (`posedArms`, null when the arms keep their preset pose).
 */
export function useViewerFrame(spec: GarmentSpec, below: GarmentSpec | undefined, kind: MannequinKind, posedArms: ArmJoints[] | null): ViewerFrame {
  const reach = posedArms ? armReach(posedArms) : null;
  const [halfWidth, topY] = reach ? [reach.halfWidth, reach.topY] : [0, -Infinity];
  const hangs = hemDrop(useShape()?.spec.addedParts ?? spec.addedParts), drop = hangs > 0 ? hangs + GRIP_ROOM : 0;
  return useMemo(() => {
    const bare = garmentFrame(spec, kind), own = { ...bare, bottomY: bare.bottomY - drop };
    const under = below ? garmentFrame(below, kind) : null;
    const both = under ? { ...own, bottomY: Math.min(own.bottomY, under.bottomY), width: Math.max(own.width, under.width) } : own;
    return framedWithArms(both, { halfWidth, topY });
  }, [spec, below, kind, drop, halfWidth, topY]);
}
