import type { PhotoPart } from "@/types/photoParts";

/** One part as a line of a reader's prompt: what it is about, each value with how it looks, and the answer when it does not apply. */
export function photoPartLine({ field, about, choices, otherwise }: PhotoPart): string {
  const values = choices.map(({ value, look }) => (look ? `"${value}" (${look})` : `"${value}"`)).join(", ");
  const fallback = otherwise ? ` Otherwise answer "${otherwise}" with source "guessed".` : "";
  return `- ${field}: ${about ? `${about} ` : ""}${values}.${fallback}`;
}
