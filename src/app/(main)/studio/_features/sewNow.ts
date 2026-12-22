import type { SewState } from "@/types/sewAlong";

/**
 * The sew-along's moment, worked out once a frame by the scene and read by every part, thread and the camera: the step and the
 * needle's progress, how far the camera has moved to the step, the parts in focus, whether a step is under way (not done) and
 * the seconds since the end began.
 */
export type SewNow = { state: SewState; camera: number; focus: string[]; isMoving: boolean; isDone: boolean; doneFor: number };

/** The moment before anything is played. */
export const SEW_START: SewNow = { state: { step: 0, needle: 0 }, camera: 0, focus: [], isMoving: false, isDone: false, doneFor: 0 };
