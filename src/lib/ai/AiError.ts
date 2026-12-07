import type { AiErrorCode } from "@/types/ai";

/** A failure the AI routes report to the browser as a code, never as the raw provider message. */
export class AiError extends Error {
  constructor(
    readonly code: AiErrorCode,
    readonly status: number,
  ) {
    super(code);
    this.name = "AiError";
  }
}
