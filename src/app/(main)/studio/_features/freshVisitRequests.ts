import { DEFAULT_SPEC, GARMENT_KINDS, STYLE_PRESETS } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { withHeadOpening } from "@/lib/pattern/withHeadOpening";
import type { DrapeRequest } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import { drapeKeyOf } from "./drapeKeyOf";
import { drapeRequestSchema } from "./drapeRequestSchema";
import { START_MANNEQUIN } from "./startMannequin";
import { studioTrimsOf } from "./studioTrimsOf";

/** A first visit's fabric (`useFabricChoice`, nothing saved). */
const FIRST_FABRIC: FabricId = "jersey";

/**
 * What the studio asks the server for when `design` is on a first visit's mannequin and fabric, as the server reads it: the spec as
 * sewable in the fabric (`useStudioState`), without graphics or prints (`useClothSpec`), its zippers (`useStudioDrape`), normal
 * quality and no other settings, sent as JSON and checked by `drapeRequestSchema` (the route).
 */
function firstRequestOf(design: GarmentSpec): DrapeRequest | null {
  const spec: GarmentSpec = JSON.parse(JSON.stringify({ ...withHeadOpening(design, FIRST_FABRIC), graphics: undefined, prints: undefined }));
  const trims = studioTrimsOf(spec.zippers);
  const parsed = drapeRequestSchema.safeParse(JSON.parse(JSON.stringify({ spec, fabric: FIRST_FABRIC, mannequin: START_MANNEQUIN, ...(trims ? { trims } : {}) })));
  return parsed.success ? parsed.data : null;
}

/**
 * The garments a fresh visit asks for, in the order it is likely to: the studio's first garment (`DEFAULT_SPEC`), then the
 * Library's garments (`setKind` on it) and its preset models, each once. What the server warms up (`warmDrapes`).
 */
export function freshVisitRequests(): DrapeRequest[] {
  const designs = [DEFAULT_SPEC, ...GARMENT_KINDS.map((kind) => applyGarmentKind(DEFAULT_SPEC, kind)), ...STYLE_PRESETS.map((preset) => preset.spec)];
  const byKey = new Map<string, DrapeRequest>();
  for (const request of designs.map(firstRequestOf)) if (request && !byKey.has(drapeKeyOf(request))) byKey.set(drapeKeyOf(request), request);
  return [...byKey.values()];
}
