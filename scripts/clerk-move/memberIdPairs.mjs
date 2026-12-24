import { createClerkClient } from "@clerk/backend";

/** Clerk's largest page of users. */
const PAGE = 500;

/**
 * Old id → new id for every account `clerk migrate import` brought into the production instance: the import keeps each
 * account's development-instance id in `external_id`. Accounts made in production itself have none and are left out.
 */
export async function memberIdPairs(secretKey) {
  const clerk = createClerkClient({ secretKey });
  const pairs = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, totalCount } = await clerk.users.getUserList({ limit: PAGE, offset, orderBy: "+created_at" });
    for (const user of data) if (user.externalId?.startsWith("user_")) pairs.push({ from: user.externalId, to: user.id });
    if (data.length < PAGE || offset + PAGE >= totalCount) return pairs;
  }
}
