import { z } from "zod";
import type { FabricId } from "@/types/fabric";
import { FABRIC_PRESETS } from "./fabricPresets";

/** A fabric the studio has a preset for. */
export const fabricIdSchema = z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]);
