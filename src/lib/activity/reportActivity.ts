"use server";

import { z } from "zod";
import { signedInUserId } from "@/lib/auth/signedInUserId";
import { recordActivity } from "./recordActivity";

/** What the browser may report; logins, photo uploads and generations are recorded on the server where they happen. */
const ReportInput = z.enum(["measurements_submit", "preview_3d", "pattern_download"]);

/**
 * The browser reports a step of the member's journey that only it sees (measurements saved, the 3D garment shown, a pattern
 * file downloaded). Counted for the signed-in member read from the session, never an id sent by the browser.
 */
export async function reportActivity(input: unknown): Promise<{ ok: boolean }> {
  const parsed = ReportInput.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { userId, sessionId } = await signedInUserId();
  if (!userId) return { ok: false };
  return { ok: await recordActivity(userId, parsed.data, sessionId) };
}
