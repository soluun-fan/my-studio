import type { LadderRung } from "@/types/photo";

/** The ladder's rungs from the top down: the same joints are found in a photo and on the studio's figure. */
export const LADDER_RUNGS = ["shoulder", "hipJoint", "knee", "ankle"] as const satisfies readonly LadderRung[];
