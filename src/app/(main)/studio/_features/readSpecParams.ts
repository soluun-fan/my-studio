import { z } from "zod";
import { DEFAULT_SPEC, GARMENT_KINDS } from "@/lib/constants";
import { addedPartsSchema } from "@/lib/pattern/addedPartsSchema";
import { styleSchema } from "@/lib/pattern/styleSchema";
import { withSashLook } from "@/lib/pattern/withSashLook";
import { withTrimDyes } from "@/lib/pattern/withTrimDyes";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import { hasSleeveLength } from "@/lib/pattern/hasSleeveLength";
import { printPlanSchema } from "@/lib/prints/printPlanSchema";
import type { GarmentSpec, MeasurementKey } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";

const colour = z.string().regex(/^#[0-9a-f]{6}$/i).transform((hex) => hex.toLowerCase());
const specParamsSchema = z.object({
  garment: z.enum(GARMENT_KINDS).default("tee"),
  fit: z.enum(["slim", "regular", "oversized"]),
  neckline: styleSchema.shape.neckline,
  skirt: styleSchema.shape.skirt,
  sash: z.enum(["1", "narrow", "medium", "wide"]).optional(),
  deelCuff: z.literal("pointed").optional(),
  knots: styleSchema.shape.deelButtons,
  trimWidth: styleSchema.shape.deelTrimWidth.catch(undefined),
  belt: styleSchema.shape.beltKind.catch(undefined),
  tie: styleSchema.shape.beltTie.catch(undefined),
  sashFit: styleSchema.shape.sashFit.catch(undefined),
  beltPrint: z.enum(["plain", "brocade", "embroidered", "striped", "khee"]).optional().catch(undefined),
  beltAccent: colour.optional().catch(undefined),
  beltHex: colour.optional().catch(undefined),
  trimHex: colour.optional().catch(undefined),
  cuffHex: colour.optional().catch(undefined),
  dressSleeve: styleSchema.shape.dressSleeve,
  sleeveStyle: styleSchema.shape.sleeveStyle,
  collar: styleSchema.shape.collar,
  closure: styleSchema.shape.closure,
  hem: styleSchema.shape.hem,
  slits: z.literal("1").optional(),
  cut: styleSchema.shape.jacketCut.catch(undefined),
  pocket: z.literal("1").optional(),
  cuffs: z.literal("1").optional(),
  leg: styleSchema.shape.legShape,
  /** Left out of a link for a garment without a sleeve length (D-105). */
  sleeve: z.coerce.number().optional(),
  length: z.coerce.number(),
  parts: z.string().max(4000).optional(),
  ornaments: z.string().max(600).optional(),
});

/** An ornament placed on the garment in a link (`&ornaments=`, D-79: a roundel, a hem border, sleeve bands); none when it does not read. */
function ornamentsOf(text: string | undefined): Pick<GarmentSpec, "prints"> {
  try {
    const parsed = printPlanSchema.safeParse(JSON.parse(text ?? "{}"));
    if (!parsed.success) return {};
    const { motif, border, sleeveBands } = parsed.data;
    const plan: PrintPlan = { ...(motif && { motif }), ...(border && { border }), ...(sleeveBands && { sleeveBands }) };
    return Object.keys(plan).length ? { prints: plan } : {};
  } catch {
    return {};
  }
}

/** The generated parts in a link (`&parts=`, JSON); none when they do not read, so the garment still opens. */
function partsOf(text: string | undefined): Pick<GarmentSpec, "addedParts"> {
  try {
    const parsed = addedPartsSchema.safeParse(JSON.parse(text ?? "[]"));
    return parsed.success && parsed.data.length ? { addedParts: parsed.data } : {};
  } catch {
    return {};
  }
}

/**
 * The garment from a `?garment=&fit=&neckline=&sleeve=&length=` link (a dress or a skirt `&skirt=`, a dress also `&sash=wide&sashFit=loose&dressSleeve=&beltHex=`, a deel `&sash=wide&deelCuff=pointed&knots=none&beltHex=&trimHex=&cuffHex=&trimWidth=band`, either `&belt=leather&tie=right&beltPrint=striped&beltAccent=`, a jacket `&collar=&closure=&pocket=1&cuffs=1&cut=blazer`, a tee `&sleeveStyle=&collar=&closure=&hem=&slits=1&pocket=1&cuffs=1`, trousers `&leg=`, any `&parts=`) (made by `studioSpecHref`, e.g. after a photo
 * reading), on top of the default measurements. A link without `garment` is a tee. Undefined when any value is
 * missing or outside the range its garment allows.
 */
export function readSpecParams(params: Record<string, string | string[] | undefined>): GarmentSpec | undefined {
  const parsed = specParamsSchema.safeParse(params);
  if (!parsed.success) return undefined;
  const { garment, fit, neckline, skirt, sash, sashFit, dressSleeve, deelCuff, knots, trimWidth, belt, tie, beltPrint, beltAccent, beltHex, trimHex, cuffHex, sleeveStyle, collar, closure, hem, slits, cut, pocket, cuffs, leg, sleeve, length, parts, ornaments } = parsed.data;
  const isInRange = (key: MeasurementKey, value: number) => {
    const field = KIND_MEASUREMENT_FIELDS[garment].find((candidate) => candidate.key === key);
    return !field || (value >= field.min && value <= field.max);
  };
  // A tee, a deel and a jacket take their sleeve from the link; the other garments have none (D-105), and ignore one given.
  const hasSleeve = hasSleeveLength(garment), isTop = garment === "tee" || garment === "jacket";
  if (!isInRange("length", length) || (hasSleeve && sleeve !== undefined && !isInRange("sleeve", sleeve))) return undefined;
  const spec: GarmentSpec = {
    kind: garment,
    style: {
      ...DEFAULT_SPEC.style, fit, neckline,
      ...((garment === "dress" || (garment === "skirt" && skirt !== "straight" && skirt !== "circle")) && skirt && { skirt }),
      ...((garment === "dress" || garment === "deel") && sash && { hasSash: true, ...(sash !== "1" && { sashWidth: sash }), ...(tie && tie !== "left" && { beltTie: tie }), ...(sashFit && { sashFit }) }),
      ...(garment === "deel" && deelCuff && { deelCuff }),
      ...(garment === "deel" && knots && { deelButtons: knots }),
      ...(garment === "deel" && trimHex && trimWidth && { deelTrimWidth: trimWidth }),
      ...(garment === "dress" && dressSleeve && dressSleeve !== "none" && { dressSleeve }),
      ...(garment === "tee" && sleeveStyle && { sleeveStyle }),
      ...(isTop && collar && { collar }),
      ...(isTop && closure && (collar || garment === "jacket") && { closure }),
      ...(garment === "tee" && hem && hem !== "straight" && { hem }),
      ...(garment === "tee" && slits && { hasSideSlits: true }),
      ...(garment === "jacket" && cut === "blazer" && { jacketCut: cut }),
      ...(isTop && pocket && { hasPocket: true }),
      ...(isTop && cuffs && { hasCuffs: true }),
      ...(garment === "pants" && leg && leg !== "straight" && { legShape: leg }),
    },
    measurements: { ...DEFAULT_SPEC.measurements, sleeve: hasSleeve && sleeve !== undefined ? sleeve : DEFAULT_SPEC.measurements.sleeve, length },
    ...partsOf(parts),
    ...ornamentsOf(ornaments),
  };
  // The sash, a deel's edgings and its cuffs in the colours a photo showed (`&beltHex=&trimHex=&cuffHex=`).
  const dyed = beltHex || trimHex || cuffHex ? withTrimDyes(spec, { ...(spec.style.hasSash && beltHex && { beltHex }), ...(trimHex && { trimHex }), ...(cuffHex && { cuffHex }) }) : spec;
  // The sash's own surface and what is worn at the waist (`&beltPrint=&beltAccent=&belt=`, D-77).
  return dyed.style.hasSash && (belt || beltPrint) ? withSashLook(dyed, { ...(beltPrint && { pattern: beltPrint }), ...(belt && { kind: belt }), accentHex: beltAccent ?? null }) : dyed;
}
