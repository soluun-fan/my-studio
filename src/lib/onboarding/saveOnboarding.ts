"use server";

import { getDatabase } from "@/lib/db/getDatabase";
import { currentMemberKey } from "@/lib/journey/currentMemberKey";
import { onboardingSchema } from "./onboardingSchema";
import { saveOnboardingRow } from "./saveOnboardingRow";

/** Saves the signed-in member's two answers. */
export async function saveOnboarding(input: unknown): Promise<{ ok: boolean }> {
  const parsed = onboardingSchema.safeParse(input);
  const memberKey = await currentMemberKey();
  if (!parsed.success || !memberKey) return { ok: false };
  try {
    const database = await getDatabase();
    if (!database) return { ok: false };
    await saveOnboardingRow(database, memberKey, parsed.data);
    return { ok: true };
  } catch (error) {
    console.error("Onboarding not saved", error instanceof Error ? error.message : "");
    return { ok: false };
  }
}
