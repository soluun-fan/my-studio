import "server-only";
import type { AiErrorCode } from "@/types/ai";
import { AiError } from "./AiError";

/** Turns internal failures into short UI codes, without returning model or backend details to the browser. */
export function aiErrorResponse(error: unknown): Response {
  const reply = (code: AiErrorCode, status: number) => Response.json({ error: code }, { status });

  if (error instanceof AiError) return reply(error.code, error.status);
  console.error("Vision model request failed", error);
  return reply("failed", 502);
}
