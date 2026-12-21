import { DEFAULT_RANGE } from "./defaultRange";
import type { AdminQuery } from "./readAdminQuery";

/**
 * The dashboard's address for a search, filter, page and dates, opened at `section` (defaults left out, so the plain address
 * is page one of everyone).
 */
export function adminHref({ search, filter, page, range }: Omit<AdminQuery, "pageSize">, section: "members" | "analytics" = "members"): string {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (filter === "never_generated") params.set("filter", "never");
  if (page > 1) params.set("page", String(page));
  if (range !== DEFAULT_RANGE) params.set("range", range);
  const query = params.toString();
  return query ? `/admin?${query}#${section}` : `/admin#${section}`;
}
