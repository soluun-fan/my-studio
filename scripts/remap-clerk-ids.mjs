#!/usr/bin/env node
/**
 * Moves Uran's own rows from members' Clerk development-instance ids to their production-instance ids, after
 * `clerk migrate import` has brought the accounts over (docs/clerk-production-move.md). Reads DATABASE_URL and, unless
 * reversing, CLERK_SECRET_KEY (the production instance's, sk_live_). Without --apply nothing is written: the whole move runs
 * in a transaction that is rolled back, and the counts say what --apply would change. The pairs used are saved first in
 * .clerk/remap/ (ids only), so the move can be undone with --reverse.
 *
 *   node --env-file=<env file> scripts/remap-clerk-ids.mjs                        # dry run
 *   node --env-file=<env file> scripts/remap-clerk-ids.mjs --apply                # move
 *   node --env-file=<env file> scripts/remap-clerk-ids.mjs --reverse <map.json>   # dry run of the undo (add --apply)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import { memberIdPairs } from "./clerk-move/memberIdPairs.mjs";
import { remapMemberIds } from "./clerk-move/remapMemberIds.mjs";

const args = process.argv.slice(2);
const isApply = args.includes("--apply");
const reverseAt = args.indexOf("--reverse");
const reverseFile = reverseAt >= 0 ? args[reverseAt + 1] : null;
const known = new Set(["--apply", "--reverse", reverseFile]);
if ((reverseAt >= 0 && !reverseFile) || args.some((arg) => !known.has(arg))) {
  console.error("Usage: scripts/remap-clerk-ids.mjs [--apply] [--reverse <map.json>]");
  process.exit(2);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(2);
}

async function pairsToMove() {
  if (reverseFile) {
    const saved = JSON.parse(await readFile(reverseFile, "utf8"));
    return saved.pairs.map(({ from, to }) => ({ from: to, to: from }));
  }
  const secretKey = process.env.CLERK_SECRET_KEY ?? "";
  if (!secretKey.startsWith("sk_live_")) {
    console.error("CLERK_SECRET_KEY must be the production instance's key (sk_live_…): the new ids are read from there.");
    process.exit(2);
  }
  const pairs = await memberIdPairs(secretKey);
  const folder = path.join(process.cwd(), ".clerk", "remap");
  await mkdir(folder, { recursive: true });
  const file = path.join(folder, `${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  await writeFile(file, JSON.stringify({ savedAt: new Date().toISOString(), pairs }, null, 2));
  console.error(`Saved ${pairs.length} id pairs to ${file} (undo with --reverse ${file}).`);
  return pairs;
}

const target = new URL(process.env.DATABASE_URL);
console.error(`Database: ${target.hostname}${target.pathname} · ${reverseFile ? "UNDO" : "move"} · ${isApply ? "APPLY" : "dry run"}`);
const pairs = await pairsToMove();
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, statement_timeout: 60_000 });
await client.connect();
const db = { query: async (text, params) => (await client.query(text, params)).rows };
try {
  await client.query("begin");
  const moved = await remapMemberIds(db, pairs);
  await client.query(isApply ? "commit" : "rollback");
  console.error(`${pairs.length} members. Rows ${isApply ? "moved" : "that would move"}:`, moved);
} catch (error) {
  await client.query("rollback").catch(() => {});
  console.error("Nothing was changed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end();
}
