#!/usr/bin/env node
/**
 * Makes one Clerk account an Uran administrator (or takes the role away), by setting `role` in its public metadata: only
 * the server and the Clerk dashboard can write that, never the browser. Reads CLERK_SECRET_KEY from the environment.
 *
 *   node --env-file=.env.local scripts/grant-admin.mjs someone@example.com          # grant
 *   node --env-file=.env.local scripts/grant-admin.mjs someone@example.com --revoke # take away
 */
import { createClerkClient } from "@clerk/backend";

const [email, flag] = process.argv.slice(2);
if (!email || (flag && flag !== "--revoke")) {
  console.error("Usage: node --env-file=.env.local scripts/grant-admin.mjs <email> [--revoke]");
  process.exit(1);
}
if (!process.env.CLERK_SECRET_KEY) {
  console.error("CLERK_SECRET_KEY is not set.");
  process.exit(1);
}

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
const { data } = await clerk.users.getUserList({ emailAddress: [email] });
if (data.length !== 1) {
  console.error(data.length === 0 ? `No Clerk account has the email ${email}.` : `More than one account has the email ${email}.`);
  process.exit(1);
}
const [user] = data;
const isRevoke = flag === "--revoke";
await clerk.users.updateUserMetadata(user.id, { publicMetadata: { role: isRevoke ? null : "admin" } });
console.error(`${email} (${user.id}) is ${isRevoke ? "no longer" : "now"} an administrator.`);
