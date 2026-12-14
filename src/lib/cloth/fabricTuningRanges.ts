import type { FabricPhysics } from "@/types/fabric";

/**
 * How far each physical property may be set (the drape service refuses values outside), and the slider step. Weight covers
 * chiffon to coating, bending length gauze to canvas, stiffness (N/m) the knits to the stiffest wovens (`fabricPresets` explains
 * the units); stiffness and weight are set on a log scale, as a sixfold change matters as much at the light end as at the heavy.
 */
export const FABRIC_TUNING_RANGES: Record<keyof FabricPhysics, { min: number; max: number; isLog: boolean; digits: number }> = {
  gsm: { min: 30, max: 600, isLog: true, digits: 0 },
  bendingLengthCm: { min: 0.4, max: 5, isLog: true, digits: 1 },
  weftStiffness: { min: 20, max: 20000, isLog: true, digits: 0 },
  warpStiffness: { min: 20, max: 20000, isLog: true, digits: 0 },
  shearStiffness: { min: 10, max: 2000, isLog: true, digits: 0 },
  damping: { min: 1, max: 20, isLog: false, digits: 1 },
};
