import Link from "next/link";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import { adminHref } from "../_features/adminHref";
import type { AdminQuery } from "../_features/readAdminQuery";

type MembersPagerProps = { query: AdminQuery; total: number; shown: number; text: Dictionary["admin"] };

const LINK = "rounded-md border border-line px-3 py-1 text-[13px] text-ink hover:bg-surface-2";

/** Which members are shown of how many, with links to the pages before and after. */
export default function MembersPager({ query, total, shown, text }: MembersPagerProps) {
  const from = total === 0 ? 0 : (query.page - 1) * query.pageSize + 1;
  const hasNext = from + shown - 1 < total;
  return (
    <div className="flex items-center gap-3 text-[12px] text-ink-2">
      <span>{fillTemplate(text.showing, { from, to: from + Math.max(shown - 1, 0), total })}</span>
      <span className="ml-auto flex gap-2">
        {query.page > 1 && <Link className={LINK} href={adminHref({ ...query, page: query.page - 1 })}>{text.previous}</Link>}
        {hasNext && <Link className={LINK} href={adminHref({ ...query, page: query.page + 1 })}>{text.next}</Link>}
      </span>
    </div>
  );
}
