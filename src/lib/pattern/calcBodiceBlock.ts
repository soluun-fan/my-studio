import { FIT_EASE } from "@/lib/constants";
import type { BodiceBlock, GarmentSpec, Neckline } from "@/types/pattern";

const ARMHOLE_EXTRA = { slim: 0, regular: 1, oversized: 3.5 };
const DROP_SHOULDER = { slim: 0, regular: 0, oversized: 4 };
/**
 * Open necklines, ALD adaptations §3 defaults (cm): front depth below the block's neck, width along the shoulder from the
 * neck point, back depth below the block's back neck. TODO(pattern-maker): the source marks these defaults as ours to check.
 * Off-the-shoulder keeps the block's neck: its bodice has no neck or shoulder (D-37). On our knit bodice: D-40.
 */
const OPEN_NECK: Partial<Record<Neckline, { front: number; width: number; back: number }>> = {
  scoop: { front: 8, width: 3, back: 2 }, square: { front: 10, width: 3, back: 2 }, boat: { front: 2, width: 5, back: 2 },
};

/** Core drafting numbers (cm) for a quarter-body knit bodice block. */
export function calcBodiceBlock({ measurements: m, style }: GarmentSpec): BodiceBlock {
  const ease = FIT_EASE[style.fit];
  const chestHalf = (m.chest + ease) / 4;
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

  const neckWidth = m.chest / 20 + 2.5, open = OPEN_NECK[style.neckline];
  const dropShoulder = DROP_SHOULDER[style.fit];
  const armholeDepth = m.chest / 6 + 5 + ARMHOLE_EXTRA[style.fit];
  const length = Math.max(m.length, armholeDepth + 12);

  return {
    chestHalf,
    waistHalf: waistHalfByFit[style.fit],
    hemHalf: hemHalfByFit[style.fit],
    neckWidth,
    shoulderLength: m.chest / 8 + 1 + dropShoulder,
    shoulderDrop: style.fit === "oversized" ? 3 : 4.5,
    armholeDepth,
    waistLevel: Math.min(armholeDepth + m.chest * 0.2, length - 6),
    length,
    frontNeckDepth: style.neckline === "vneck" ? m.chest * 0.13 + 6 : neckWidth + 1 + (open?.front ?? 0),
    backNeckDepth: 2 + (open?.back ?? 0),
    dropShoulder,
    neckOpen: open?.width ?? 0,
  };
}
