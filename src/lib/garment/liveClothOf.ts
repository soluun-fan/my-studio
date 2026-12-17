import type { LiveRequest } from "@/types/live";
import { dressedLastSplit } from "./dressedLastSplit";
import { LiveCloth } from "./LiveCloth";
import { LiveDressedCloth } from "./LiveDressedCloth";

/** The live cloth for a request: a garment with pieces dressed last puts them on over the rest once it rests, as the server does. */
export function liveClothOf(request: LiveRequest): LiveCloth | LiveDressedCloth {
  const split = dressedLastSplit(request.spec);
  return split ? new LiveDressedCloth(request, split) : new LiveCloth(request);
}
