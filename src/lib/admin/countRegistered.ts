import "server-only";
import { clerkClient } from "@clerk/nextjs/server";
import { rangeStart } from "@/lib/journey/rangeStart";
import type { JourneyRange } from "@/types/journey";

/** Accounts registered in these dates, counted by Clerk; null when it does not answer. */
export async function countRegistered(range: JourneyRange, now = Date.now()): Promise<number | null> {
  const from = rangeStart(range, now);
  try {
    const client = await clerkClient();
    const { totalCount } = await client.users.getUserList({ limit: 1, ...(from && { createdAtAfter: from.getTime() }) });
    return totalCount;
  } catch {
    return null;
  }
}
