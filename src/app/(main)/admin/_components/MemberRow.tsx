import Link from "next/link";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { formatAdminDate } from "@/lib/format/formatAdminDate";
import type { UserActivityRow } from "@/types/activity";
import type { Dictionary, Locale } from "@/types/i18n";

type MemberRowProps = { member: UserActivityRow; text: Dictionary["admin"]; locale: Locale };

/** One member: who, when they registered and were last active, and how many patterns they generated. */
export default function MemberRow({ member, text, locale }: MemberRowProps) {
  return (
    <tr className="border-b border-line last:border-0">
      <td className="px-4 py-2">
        <Link href={`/admin/users/${encodeURIComponent(member.id)}`} className="text-ink hover:text-accent-strong hover:underline">
          {member.email ?? member.id}
        </Link>
      </td>
      <td className="px-4 py-2 text-ink-2">{member.name ?? "—"}</td>
      <td className="px-4 py-2 whitespace-nowrap text-ink-2">{formatAdminDate(member.createdAt, locale)}</td>
      <td className="px-4 py-2 whitespace-nowrap text-ink-2">{member.lastActiveAt ? formatAdminDate(member.lastActiveAt, locale) : text.never}</td>
      <td className={`px-4 py-2 text-right tabular-nums ${member.generations === 0 ? "text-warn" : "text-ink"}`}>
        {fillTemplate(text.patternsCell, { total: member.generations, succeeded: member.succeeded, failed: member.failed })}
      </td>
    </tr>
  );
}
