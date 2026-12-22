import { garmentKind } from "@/lib/pattern/garmentKind";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { AvatarMeasures } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import type { ClayControl, ClayRange } from "@/types/shaping";
import { clayCorners } from "./clayCorners";
import { shapeRange } from "./shapeRange";

/** A tape is read in half centimetres. */
const STEP = 0.5;
/** How far a hem may come in (cm all round: it must still go over the hips and walk) and go out (a flare that still lies flat). */
const HEM = { min: -8, max: 48 };
/** A sleeve end: at most this much wider (cm); never narrower than a hand passes (a long sleeve) or the upper arm with room to move. */
const SLEEVE = { max: 20, hand: 22, armRoom: 3, shortBelow: 35 };
const BODY_GIRTH = { chest: "bust", waist: "waist", hip: "hip" } as const;

/**
 * Where a clay control is (D-69) and how far it may go: lengths and girths within the size chart's range (a girth never below the
 * avatar's own, so the garment keeps at least its fit's ease over the body); a hem's or sleeve's width as cm added all round,
 * from the draft. A limit the garment is already past is not forced on it: it can only stay or come back. Null when the garment
 * has no such control.
 */
export function clayRange(spec: GarmentSpec, control: ClayControl, body: AvatarMeasures | null): ClayRange | null {
  if (control.kind === "length" || control.kind === "sleeve") {
    const range = shapeRange(spec, { kind: control.kind }, "long");
    return range && { ...range, floor: "range" };
  }
  if (control.kind === "girth") {
    const field = KIND_MEASUREMENT_FIELDS[garmentKind(spec)].find(({ key }) => key === control.key);
    if (!field) return null;
    const value = spec.measurements[control.key], own = body?.[BODY_GIRTH[control.key]] ?? 0;
    const isBody = own > field.min;
    return { value, min: isBody ? Math.min(value, own) : field.min, max: field.max, step: STEP, floor: isBody ? "body" : "range" };
  }
  const corners = clayCorners(spec, control);
  if (corners.length === 0) return null;
  if (control.kind === "hemWidth") {
    const value = corners[0].moved * 4;
    return { value, min: Math.min(value, HEM.min), max: Math.max(value, HEM.max), step: STEP, floor: "range" };
  }
  const value = corners[0].moved * 2, drafted = Math.abs(corners[0].at.x - corners[1].at.x);
  const isShort = Math.max(corners[0].at.y, corners[1].at.y) < SLEEVE.shortBelow;
  const least = isShort && body ? body.upperArm + SLEEVE.armRoom : SLEEVE.hand;
  return { value, min: Math.min(value, least - drafted), max: Math.max(value, SLEEVE.max), step: STEP, floor: "body" };
}
