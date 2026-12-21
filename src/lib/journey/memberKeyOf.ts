import "server-only";
import { createHash } from "node:crypto";

/** A member in our tables: a one-way hash of the Clerk account id, so the tables alone never say who somebody is. */
export function memberKeyOf(userId: string): string {
  return createHash("sha256").update(userId).digest("hex").slice(0, 32);
}
