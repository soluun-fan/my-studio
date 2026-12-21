import "server-only";
import { createHash } from "node:crypto";

/** A member in our tables: a one-way hash of the Clerk account id, so the reports built on it never name anybody. */
export function memberKeyOf(userId: string): string {
  return createHash("sha256").update(userId).digest("hex").slice(0, 32);
}
