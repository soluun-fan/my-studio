export type DressView = "pattern" | "block";

/** `?view=block` shows the bare block; anything else shows the pattern. */
export function parseViewParam(value: string | string[] | undefined): DressView {
  return value === "block" ? "block" : "pattern";
}
