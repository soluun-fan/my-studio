import "server-only";
import type { AiErrorCode } from "@/types/ai";
import { AiError } from "./AiError";

/** When every reader fails, the most useful reason wins: busy (try again) over a bad answer over a bad photo over none set up. */
const REPORT_ORDER: AiErrorCode[] = ["busy", "unreadable", "refused", "bad_image", "failed", "not_configured"];

/**
 * Asks each reader in turn (`tries`). One that fails, hits its limit or gives an answer `check` turns down (null) passes the question
 * to the next; the first answer that passes wins. Cancelling stops at once. Every reader failing throws the most useful `AiError`.
 */
export async function firstAnswer<Answer>(tries: readonly ((signal?: AbortSignal) => Promise<unknown>)[], check: (raw: unknown) => Answer | null, signal?: AbortSignal): Promise<Answer> {
  const failures: AiErrorCode[] = [];
  for (const ask of tries) {
    if (signal?.aborted) throw signal.reason;
    try {
      const answer = check(await ask(signal));
      if (answer !== null) return answer;
      failures.push("unreadable");
    } catch (error) {
      if (signal?.aborted) throw error;
      failures.push(error instanceof AiError ? error.code : "failed");
    }
  }
  const code = REPORT_ORDER.find((candidate) => failures.includes(candidate)) ?? "not_configured";
  throw new AiError(code, code === "bad_image" ? 400 : code === "unreadable" || code === "failed" ? 502 : 503);
}
