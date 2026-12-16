import "server-only";

/** 429 with `Retry-After`, and a short message the user can read (never a raw error). */
export function tooManyRequests(retryAfterSeconds: number, error: string): Response {
  return Response.json({ error, code: "rate_limited" }, { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } });
}
