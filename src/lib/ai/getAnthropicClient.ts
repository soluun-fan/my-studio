import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { AiError } from "./AiError";

let client: Anthropic | null = null;

/**
 * The shared Anthropic client. Credentials come from the environment (ANTHROPIC_API_KEY in .env.local, or an
 * `ant auth login` profile); none are ever sent to the browser.
 */
export function getAnthropicClient(): Anthropic {
  if (client) return client;
  try {
    client = new Anthropic();
  } catch {
    throw new AiError("not_configured", 503);
  }
  return client;
}
