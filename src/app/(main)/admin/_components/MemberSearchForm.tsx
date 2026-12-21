import type { Dictionary } from "@/types/i18n";
import type { AdminQuery } from "../_features/readAdminQuery";

type MemberSearchFormProps = { query: AdminQuery; text: Dictionary["admin"] };

/** Search and filter of the member list: a plain form that loads the dashboard with `?q=` and `?filter=`. */
export default function MemberSearchForm({ query, text }: MemberSearchFormProps) {
  return (
    <form action="/admin#members" method="get" role="search" className="flex flex-wrap items-center gap-2">
      <label htmlFor="member-search" className="sr-only">{text.searchLabel}</label>
      <input
        id="member-search"
        name="q"
        type="search"
        defaultValue={query.search}
        placeholder={text.searchPlaceholder}
        className="h-8 w-64 rounded-md border border-line bg-surface-2 px-3 text-[13px] text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none"
      />
      <select name="filter" defaultValue={query.filter === "never_generated" ? "never" : "all"} aria-label={text.filterAll} className="h-8 rounded-md border border-line bg-surface-2 px-2 text-[13px] text-ink">
        <option value="all">{text.filterAll}</option>
        <option value="never">{text.filterNever}</option>
      </select>
      <input type="hidden" name="range" value={query.range} />
      <button type="submit" className="h-8 rounded-md bg-accent px-3 text-[13px] font-semibold text-accent-ink hover:opacity-90">
        {text.search}
      </button>
    </form>
  );
}
