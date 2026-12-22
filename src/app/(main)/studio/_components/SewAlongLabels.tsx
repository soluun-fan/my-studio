"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useMemo, useRef, useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { SewAction, SewRig } from "@/types/sewAlong";
import type { SewNow } from "../_features/sewNow";
import { sewPositions } from "../_features/sewPositions";

/** The parts named on the first step, by key, and the name each gets. */
const NAMED = { deelBack: "back", deelOuterFront: "outerFront", deelInnerFront: "innerFront", deelSleeveOuter: "sleeve", deelCollar: "collar" } as const;

/**
 * Where on each part its name sits (m, before anything is sewn): spread over the figure so no two names cover each other: the
 * outer front on the wearer's right chest, the inner front low in the opening, the back at the hem where it shows at the side.
 */
const SPOTS: Record<keyof typeof NAMED, [number, number, number]> = {
  deelOuterFront: [-0.13, 1.08, 0.3], deelInnerFront: [0.07, 0.62, 0.3], deelBack: [0.3, 0.42, -0.2], deelSleeveOuter: [0.6, 1.2, 0], deelCollar: [0, 1.5, 0.3],
};

/** Each named part's point nearest its spot, where it floats before anything is sewn, pulled a little towards the viewer. */
function anchors(rig: SewRig, order: SewAction[]): { key: keyof typeof NAMED; at: [number, number, number] }[] {
  return rig.parts.filter((part) => part.key in NAMED).map((part) => {
    const key = part.key as keyof typeof NAMED, spot = SPOTS[key];
    const shown = sewPositions(part, order, { step: 0, needle: 0 }, new Float32Array(part.final.length));
    let best = 0, gap = Infinity;
    for (let v = 0; v < shown.length; v += 3) {
      const d = (shown[v] - spot[0]) ** 2 + (shown[v + 1] - spot[1]) ** 2 + (shown[v + 2] - spot[2]) ** 2;
      if (d < gap) { gap = d; best = v; }
    }
    return { key, at: [shown[best], shown[best + 1], shown[best + 2] + 0.03] as [number, number, number] };
  });
}

/** The pieces' names, shown on the first step only, large enough to read across a room. */
export default function SewAlongLabels({ rig, order, now }: { rig: SewRig; order: SewAction[]; now: RefObject<SewNow> }) {
  const names = useDictionary().sewAlong.pieces;
  const placed = useMemo(() => anchors(rig, order), [rig, order]);
  const [isShown, setIsShown] = useState(false);
  const shown = useRef(false);
  useFrame(() => {
    const { state, camera } = now.current;
    const next = order[state.step] === "pieces" && camera >= 1;
    if (next !== shown.current) { shown.current = next; setIsShown(next); }
  });
  if (!isShown) return null;
  return placed.map(({ key, at }) => (
    <Html key={key} position={at} center zIndexRange={[20, 0]}>
      <span className="pointer-events-none whitespace-nowrap rounded-full bg-black/60 px-3.5 py-1.5 text-[20px] font-semibold text-white shadow-lg backdrop-blur-sm">{names[NAMED[key]]}</span>
    </Html>
  ));
}
