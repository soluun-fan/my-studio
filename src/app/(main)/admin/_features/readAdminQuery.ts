import type { UserActivityFilter } from "@/types/activity";
import type { JourneyRange } from "@/types/journey";
import { readRange } from "./readRange";

export type AdminQuery = { search: string; filter: UserActivityFilter; page: number; pageSize: number; range: JourneyRange };

type Params = { [key: string]: string | string[] | undefined };

/** Members per page of the list. */
const PAGE_SIZE = 25;
/** Longest search kept (an email is well under this). */
const SEARCH_CHARS = 120;

/** The member list's search, filter and page and the analytics' dates from the address (`?q=`, `?filter=never`, `?page=`, `?range=`), with safe defaults. */
export function readAdminQuery(params: Params): AdminQuery {
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const page = Number.parseInt(first(params.page), 10);
  return {
    search: first(params.q).trim().slice(0, SEARCH_CHARS),
    filter: first(params.filter) === "never" ? "never_generated" : "all",
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZE,
    range: readRange(params.range),
  };
}
