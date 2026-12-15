import type { FabricTestResults } from "@/types/fabricKit";

/** The tests a custom fabric's form can hold, in the order it shows them. */
export type FabricTestKey = keyof FabricTestResults;

/**
 * The test results typed into the form: a blank box is left out (the starting fabric's value stays), a number above zero is
 * kept, anything else is listed in `invalid` so the box can be marked.
 */
export function fabricTestsOf(typed: Partial<Record<FabricTestKey, string>>): { tests: FabricTestResults; invalid: FabricTestKey[] } {
  const tests: FabricTestResults = {};
  const invalid: FabricTestKey[] = [];
  for (const [key, text] of Object.entries(typed) as [FabricTestKey, string | undefined][]) {
    const trimmed = text?.trim().replace(",", ".") ?? "";
    if (trimmed === "") continue;
    const value = Number(trimmed);
    if (Number.isFinite(value) && value > 0) tests[key] = value;
    else invalid.push(key);
  }
  return { tests, invalid };
}
