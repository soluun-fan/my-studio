import type { ArrangementPointId } from "@/types/arrangement";

const TRUNK = (["front", "back", "left", "right"] as const).flatMap((side) => (["chest", "waist", "hip"] as const).map((level) => `trunk.${side}.${level}` as const));
const ARMS = (["armLeft", "armRight"] as const).flatMap((arm) =>
  (["outside", "front", "back"] as const).flatMap((side) => (["upper", "lower"] as const).map((level) => `${arm}.${side}.${level}` as const)));

/** Every arrangement point (C6), in the order they are listed and drawn: the trunk, the neck, then each arm. */
export const ARRANGEMENT_POINTS: readonly ArrangementPointId[] = [...TRUNK, "neck.front", "neck.back", ...ARMS];
