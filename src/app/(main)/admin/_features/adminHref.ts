import type { AdminQuery } from "./readAdminQuery";

/** The dashboard's address for a search, filter and page (defaults left out, so the plain address is page one of everyone). */
export function adminHref({ search, filter, page }: Pick<AdminQuery, "search" | "filter" | "page">): string {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (filter === "never_generated") params.set("filter", "never");
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin?${query}#members` : "/admin#members";
}
