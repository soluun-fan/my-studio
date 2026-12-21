import "server-only";
import { clerkClient, type User } from "@clerk/nextjs/server";
import type { AdminMember, AdminOverview } from "@/types/admin";

const WEEK_MS = 7 * 24 * 60 * 60_000;
/** How many of the newest members the dashboard lists. */
const RECENT_MEMBERS = 25;

function memberOf(user: User): AdminMember {
  return {
    id: user.id,
    name: user.fullName ?? user.username,
    email: user.primaryEmailAddress?.emailAddress ?? null,
    imageUrl: user.imageUrl,
    createdAt: user.createdAt,
    lastActiveAt: user.lastActiveAt,
    isBanned: user.banned,
  };
}

/**
 * Member counts and the newest members, read from Clerk. `null` when Clerk does not answer, so the page can say so
 * instead of failing. Three list calls run together; the two counts ask for one user and read the total.
 */
export async function getAdminOverview(now = Date.now()): Promise<AdminOverview | null> {
  try {
    const client = await clerkClient();
    const weekAgo = now - WEEK_MS;
    const [recent, joined, active] = await Promise.all([
      client.users.getUserList({ limit: RECENT_MEMBERS, orderBy: "-created_at" }),
      client.users.getUserList({ limit: 1, createdAtAfter: weekAgo }),
      client.users.getUserList({ limit: 1, lastActiveAtAfter: weekAgo }),
    ]);
    return {
      totalMembers: recent.totalCount,
      newThisWeek: joined.totalCount,
      activeThisWeek: active.totalCount,
      recentMembers: recent.data.map(memberOf),
    };
  } catch {
    return null;
  }
}
