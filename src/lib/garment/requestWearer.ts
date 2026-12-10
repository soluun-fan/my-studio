import type { DrapeRequest } from "@/types/drape";
import type { MannequinRequest } from "@/types/mannequin";
import { wearerOf } from "./wearerOf";

/** The mannequin a request's garment goes on: with a garment worn underneath, the one that garment needs (trousers need legs), so both share a body. */
export function requestWearer({ spec, mannequin, under }: DrapeRequest): MannequinRequest {
  return wearerOf(spec, under ? wearerOf(under.spec, mannequin).mannequin : mannequin);
}
