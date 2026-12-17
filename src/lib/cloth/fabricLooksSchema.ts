import { z } from "zod";
import type { FabricLook } from "@/types/fabric";
import { fabricIdSchema } from "./fabricIdSchema";
import { FABRIC_LOOK_RANGES } from "./fabricLookRanges";
import { fabricUploadSchema } from "./fabricUploadSchema";

const keys = Object.keys(FABRIC_LOOK_RANGES) as (keyof FabricLook)[];
const ranged = Object.fromEntries(keys.map((key) => [key, z.number().min(FABRIC_LOOK_RANGES[key].min).max(FABRIC_LOOK_RANGES[key].max).optional()])) as Record<keyof FabricLook, z.ZodOptional<z.ZodNumber>>;
const look = z.object({ ...ranged, upload: fabricUploadSchema.optional() }).strict();

/** Each fabric's look settings (`FabricLooks`), every one within its slider's range, with its uploaded picture. */
export const fabricLooksSchema = z.partialRecord(fabricIdSchema, look);
