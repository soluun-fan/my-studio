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
 * What the viewer's camera frames: the garment (and one worn with it, framed together) on this mannequin, grown to take in
 * parts hanging below the hem as soon as they are added, and arms posed by hand (`posedArms`, null when the arms keep their preset pose).
 */
export function useViewerFrame(spec: GarmentSpec, below: GarmentSpec | undefined, kind: MannequinKind, posedArms: ArmJoints[] | null): ViewerFrame {
  const reach = posedArms ? armReach(posedArms) : null;
  const [halfWidth, topY] = reach ? [reach.halfWidth, reach.topY] : [0, -Infinity];
  const hangs = hemDrop(useShape()?.spec.addedParts ?? spec.addedParts), drop = hangs > 0 ? hangs + GRIP_ROOM : 0;
  return useMemo(() => {
    const bare = garmentFrame(spec, kind), own = { ...bare, bottomY: bare.bottomY - drop };
    const under = below ? garmentFrame(below, kind) : null;
    // A garment worn with it may reach higher too (a tee with the trousers being edited, D-65): from the higher one's top.
    const top = under && under.topY > own.topY ? under : own;
    const both = under ? { ...own, topY: top.topY, headroom: top.headroom, bottomY: Math.min(own.bottomY, under.bottomY), width: Math.max(own.width, under.width) } : own;
    return framedWithArms(both, { halfWidth, topY });
  }, [spec, below, kind, drop, halfWidth, topY]);
}
