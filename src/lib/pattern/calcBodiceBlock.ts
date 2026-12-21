import { FIT_EASE } from "@/lib/constants";
import type { BodiceBlock, GarmentSpec, Neckline } from "@/types/pattern";
import { garmentKind } from "./garmentKind";
import { sleeveStyleOf } from "./sleeveStyleOf";

const ARMHOLE_EXTRA = { slim: 0, regular: 1, oversized: 3.5 };
const DROP_SHOULDER = { slim: 0, regular: 0, oversized: 4 };
/**
 * A dropped-shoulder sleeve (E1): the shoulder runs at least this far (cm) past the shoulder tip, the armhole this much deeper,
 * and the chest reaches to this far inside the shoulder's end. TODO(pattern-maker): our numbers, not from a drafting book.
 */
const DROPPED = { shoulder: 7, armhole: 2.5, underTip: 1 };
/**
 * Open necklines, ALD adaptations §3 defaults (cm): front depth below the block's neck, width along the shoulder from the
 * neck point, back depth below the block's back neck. TODO(pattern-maker): the source marks these defaults as ours to check.
 * Off-the-shoulder keeps the block's neck: its bodice has no neck or shoulder (D-37). On our knit bodice: D-40.
 */
const OPEN_NECK: Partial<Record<Neckline, { front: number; width: number; back: number }>> = {
  scoop: { front: 8, width: 3, back: 2 }, square: { front: 10, width: 3, back: 2 }, boat: { front: 2, width: 5, back: 2 },
};
/** A hooded tee's neck (D-58), ALD p.154 ref. 3 (track suit top / hoodie): widened 1 cm along the shoulder, its front lowered 1. */
const HOOD_NECK = { front: 1, width: 1, back: 0 };

/** Core drafting numbers (cm) for a quarter-body knit bodice block. */
export function calcBodiceBlock(spec: GarmentSpec): BodiceBlock {
  const { measurements: m, style } = spec;
  const ease = FIT_EASE[style.fit];
  const isDropped = sleeveStyleOf(spec) === "dropShoulder";
  const dropShoulder = isDropped ? Math.max(DROP_SHOULDER[style.fit], DROPPED.shoulder) : DROP_SHOULDER[style.fit];
  const neckWidth = m.chest / 20 + 2.5, open = garmentKind(spec) === "tee" && style.collar === "hood" ? HOOD_NECK : OPEN_NECK[style.neckline];
  const shoulderLength = m.chest / 8 + 1 + dropShoulder, shoulderDrop = style.fit === "oversized" || isDropped ? 3 : 4.5;
  // A dropped shoulder's body is boxy: its chest reaches out under the shoulder's end, so the armhole falls straight from it.
  const tipX = neckWidth + Math.sqrt(shoulderLength ** 2 - shoulderDrop ** 2);
  const chestHalf = isDropped ? Math.max((m.chest + ease) / 4, tipX - DROPPED.underTip) : (m.chest + ease) / 4;
  const waistQuarter = (m.waist + ease) / 4;
  const hipQuarter = (m.hip + ease) / 4;

  const waistHalfByFit = {
    slim: Math.min(waistQuarter, chestHalf),
    regular: Math.min(Math.max(waistQuarter, chestHalf - 1.5), chestHalf + 2),
    oversized: Math.max(chestHalf, waistQuarter),
  };
  const hemHalfByFit = {
    slim: hipQuarter,
    regular: Math.max(hipQuarter, chestHalf - 1),
    oversized: Math.max(hipQuarter, chestHalf),
  };

  const armholeDepth = m.chest / 6 + 5 + ARMHOLE_EXTRA[style.fit] + (isDropped ? DROPPED.armhole : 0);
  const length = Math.max(m.length, armholeDepth + 12);

  return {
    chestHalf,
    waistHalf: waistHalfByFit[style.fit],
    hemHalf: hemHalfByFit[style.fit],
    neckWidth,
    shoulderLength,
    shoulderDrop,
    armholeDepth,
    waistLevel: Math.min(armholeDepth + m.chest * 0.2, length - 6),
    length,
    frontNeckDepth: style.neckline === "vneck" ? m.chest * 0.13 + 6 : neckWidth + 1 + (open?.front ?? 0),
    backNeckDepth: 2 + (open?.back ?? 0),
    dropShoulder,
    neckOpen: open?.width ?? 0,
  };
}
