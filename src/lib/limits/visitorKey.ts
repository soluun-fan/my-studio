import "server-only";

/** Who is asking: the first address in `x-forwarded-for` (set by Vercel and most proxies), else `x-real-ip`, else one shared key. */
export function visitorKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}
