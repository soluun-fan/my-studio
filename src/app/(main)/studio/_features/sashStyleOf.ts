import type { StyleOptions } from "@/types/pattern";
import type { SashChoice } from "./sashChoices";

/** The style fields of a belt choice; the narrow sash is the one a style without a width has. */
export const sashStyleOf = (choice: SashChoice): Pick<StyleOptions, "hasSash" | "sashWidth"> =>
  ({ hasSash: choice !== "none", sashWidth: choice === "none" || choice === "narrow" ? undefined : choice });
