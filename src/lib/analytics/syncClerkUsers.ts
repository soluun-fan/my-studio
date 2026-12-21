import "server-only";
import { clerkClient } from "@clerk/nextjs/server";
import { appUserOf } from "@/lib/activity/appUserOf";
import { saveUser } from "@/lib/activity/saveUser";
import type { Database } from "@/types/activity";

/** Clerk's largest page of users. */
const PAGE = 500;

/**
 * Copies every Clerk account into `app_users`, so members who signed up but never came back are counted too (Clerk is
 * where accounts are registered). Returns how many there are.
 */
export async function syncClerkUsers(db: Database): Promise<number> {
  const clerk = await clerkClient();
  for (let offset = 0; ; offset += PAGE) {
    const { data, totalCount } = await clerk.users.getUserList({ limit: PAGE, offset, orderBy: "-created_at" });
    for (const user of data) await saveUser(db, appUserOf(user));
    if (data.length < PAGE || offset + PAGE >= totalCount) return totalCount;
  }
}
