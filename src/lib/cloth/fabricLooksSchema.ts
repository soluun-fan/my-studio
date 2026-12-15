import { z } from "zod";
import type { FabricLook } from "@/types/fabric";
import { fabricIdSchema } from "./fabricIdSchema";
import { FABRIC_LOOK_RANGES } from "./fabricLookRanges";

const keys = Object.keys(FABRIC_LOOK_RANGES) as (keyof FabricLook)[];
const look = z.object(Object.fromEntries(keys.map((key) => [key, z.number().min(FABRIC_LOOK_RANGES[key].min).max(FABRIC_LOOK_RANGES[key].max).optional()]))).strict();

/** Each fabric's look settings (`FabricLooks`), every one within its slider's range. */
export const fabricLooksSchema = z.partialRecord(fabricIdSchema, look);
