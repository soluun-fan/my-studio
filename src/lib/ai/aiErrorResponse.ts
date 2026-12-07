import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { AiErrorCode } from "@/types/ai";
import { AiError } from "./AiError";

/** Turns any failure into `{ error: code }` with a fitting status. Raw provider messages never reach the user. */
export function aiErrorResponse(error: unknown): Response {
  const reply = (code: AiErrorCode, status: number) => Response.json({ error: code }, { status });

  if (error instanceof AiError) return reply(error.code, error.status);
  if (
    error instanceof Anthropic.CredentialsError ||
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PermissionDeniedError ||
    error instanceof Anthropic.PaymentRequiredError
  ) {
    return reply("not_configured", 503);
  }
  if (error instanceof Anthropic.RateLimitError) return reply("busy", 429);
  if (error instanceof Anthropic.BadRequestError) return reply("bad_image", 400);
  if (error instanceof Anthropic.APIError && (error.status === 529 || error.status === 503)) return reply("busy", 503);
  console.error("AI request failed", error);
  return reply("failed", 502);
}
