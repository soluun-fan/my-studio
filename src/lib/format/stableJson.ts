/** The same value always gives the same text, whatever order its keys were written in (undefined fields are left out). */
export function stableJson(value: unknown): string {
  return JSON.stringify(value, (_, part: unknown) => (part && typeof part === "object" && !Array.isArray(part)
    ? Object.fromEntries(Object.entries(part).sort(([a], [b]) => a.localeCompare(b)))
    : part));
}
