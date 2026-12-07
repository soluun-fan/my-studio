import type { AiErrorCode, AiResult } from "@/types/ai";

const KNOWN_CODES: AiErrorCode[] = ["not_configured", "bad_image", "bad_request", "busy", "refused", "unreadable", "failed"];

/**
 * POSTs to one of the AI routes (FormData for photos, an object as JSON for chat) and returns the JSON answer,
 * or an error code the UI translates. Aborting returns `cancelled`; it never throws.
 */
export async function postAiRequest<Data>(url: string, body: FormData | object, signal?: AbortSignal): Promise<AiResult<Data>> {
  try {
    const isForm = body instanceof FormData;
    const response = await fetch(url, {
      method: "POST",
      body: isForm ? body : JSON.stringify(body),
      headers: isForm ? undefined : { "Content-Type": "application/json" },
      signal,
    });
    const json: unknown = await response.json().catch(() => null);
    if (response.ok && json) return { ok: true, data: json as Data };
    const code = (json as { error?: string } | null)?.error;
    return { ok: false, code: KNOWN_CODES.find((known) => known === code) ?? "failed" };
  } catch {
    return { ok: false, code: signal?.aborted ? "cancelled" : "failed" };
  }
}
