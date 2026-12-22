import type { PatchLook } from "@/types/addedPart";

/** Every shaped patch (D-73), in the order the Parts tray shows them. */
export const PATCH_LOOKS = ["bow", "ribbonTie", "circle", "diamond"] as const satisfies readonly PatchLook[];
