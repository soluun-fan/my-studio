import type { SleeveStyle } from "@/types/pattern";

/** Every tee sleeve the studio drafts, in the order the Style panel offers them. */
export const SLEEVE_STYLES = ["setIn", "dropShoulder", "puff", "bell", "bishop", "raglan"] as const satisfies readonly SleeveStyle[];
