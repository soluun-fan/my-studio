import type { UserActivityPage } from "@/types/activity";
import type { Dictionary, Locale } from "@/types/i18n";
import type { AdminQuery } from "../_features/readAdminQuery";
import MemberRow from "./MemberRow";
import MemberSearchForm from "./MemberSearchForm";
import MembersPager from "./MembersPager";

type MembersSectionProps = { members: UserActivityPage; query: AdminQuery; text: Dictionary["admin"]; locale: Locale };

/** Every registered member, searchable, with their generation activity; each opens their own history. */
export default function MembersSection({ members, query, text, locale }: MembersSectionProps) {
  return (
    <section id="members" aria-labelledby="members-title" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="members-title" className="text-sm font-semibold text-ink">{text.users}</h2>
        <MemberSearchForm query={query} text={text} />
      </div>
      <div className="overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-line text-[12px] text-ink-2">
            <tr>
              <th className="px-4 py-2 font-medium">{text.email}</th>
              <th className="px-4 py-2 font-medium">{text.name}</th>
              <th className="px-4 py-2 font-medium">{text.registered}</th>
              <th className="px-4 py-2 font-medium">{text.lastActive}</th>
              <th className="px-4 py-2 text-right font-medium">{text.patterns}</th>
            </tr>
          </thead>
          <tbody>
            {members.rows.map((member) => <MemberRow key={member.id} member={member} text={text} locale={locale} />)}
            {members.rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-ink-3">{text.noMembers}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <MembersPager query={query} total={members.total} shown={members.rows.length} text={text} />
    </section>
  );
}
