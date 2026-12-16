import "server-only";
import { auth } from "@clerk/nextjs/server";
import { visitorKey } from "./visitorKey";

/** Members get three times a visitor's budget on the costly routes. */
const MEMBER_SCALE = 3;

/**
 * Who a limit counts: a signed-in member by account (so people sharing one address do not share one budget), with a larger
 * budget; anyone else by address. Without Clerk's session (no keys, or the proxy did not run) everyone counts as a visitor.
 */
export async function requesterOf(request: Request): Promise<{ key: string; scale: number }> {
  try {
    const { userId } = await auth();
    if (userId) return { key: `user:${userId}`, scale: MEMBER_SCALE };
  } catch {
    // No session to read: fall through to the visitor's address.
  }
  return { key: visitorKey(request), scale: 1 };
}
