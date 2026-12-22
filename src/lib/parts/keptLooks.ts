import type { KeptLook } from "@/types/addedPart";

/** The parts whose numbers alone cannot tell them from another (D-67): what they were made as is kept with them (`EdgePart.look`). */
export const KEPT_LOOKS = ["frill", "peterPanCollar", "sailorCollar"] as const satisfies readonly KeptLook[];
