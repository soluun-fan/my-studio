import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { AiError } from "./AiError";
import { getAnthropicClient } from "./getAnthropicClient";

type UserContent = Anthropic.Beta.Messages.BetaContentBlockParam[];

/**
 * One Claude request whose answer must match `schema` (structured output). Retries once when the answer can't
 * be parsed (SPEC §9.1). If the model declines, the API's server-side fallback retries on another model first;
 * a refusal that remains becomes `AiError("refused")`. API errors are left for `aiErrorResponse`.
 */
export async function parseWithClaude<Schema extends z.ZodType>(
  schema: Schema,
  system: string,
  content: UserContent,
  signal?: AbortSignal,
): Promise<z.infer<Schema>> {
  const client = getAnthropicClient();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await client.beta.messages.parse(
        {
          model: AI_SETTINGS.model,
          max_tokens: AI_SETTINGS.maxOutputTokens,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: AI_SETTINGS.effort, format: betaZodOutputFormat(schema) },
          system,
          messages: [{ role: "user", content }],
        },
        { signal },
      );
      if (response.stop_reason === "refusal") throw new AiError("refused", 422);
      if (response.parsed_output) return response.parsed_output;
    } catch (error) {
      // Only a malformed answer is retried: the SDK reports it as a plain AnthropicError. API errors (including
      // aborts), missing credentials and our own errors go up to `aiErrorResponse`.
      const isMalformedAnswer =
        error instanceof Anthropic.AnthropicError &&
        !(error instanceof Anthropic.APIError) &&
        !(error instanceof Anthropic.CredentialsError);
      if (!isMalformedAnswer) throw error;
    }
  }
  throw new AiError("unreadable", 502);
}
