import type { StyleOptions } from "@/types/pattern";
import type { SashChoice } from "./sashChoices";

/** The belt a style has, as one choice. */
export const sashChoiceOf = ({ hasSash, sashWidth }: StyleOptions): SashChoice => (hasSash ? (sashWidth ?? "narrow") : "none");
