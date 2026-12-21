import type { AdminMember } from "@/types/admin";
import type { Dictionary, Locale } from "@/types/i18n";
import { formatDay } from "../_features/formatDay";

type MemberTableProps = { members: AdminMember[]; text: Dictionary["admin"]["members"]; locale: Locale };

/** The newest members, newest first. On a narrow screen the table scrolls sideways inside its card, not the page. */
export default function MemberTable({ members, text, locale }: MemberTableProps) {
  return (
    <section className="rounded-lg border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-3 text-[14px] font-semibold">{text.title}</h2>
      {members.length === 0 ? (
        <p className="px-4 py-6 text-[13px] text-ink-2">{text.empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className="text-ink-3">
              <tr>
                <th className="px-4 py-2 font-medium">{text.name}</th>
                <th className="px-4 py-2 font-medium">{text.email}</th>
                <th className="px-4 py-2 font-medium">{text.joined}</th>
                <th className="px-4 py-2 font-medium">{text.lastActive}</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-t border-line">
                  <td className="px-4 py-2">
                    <span className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element -- Clerk's avatar host is not set up for next/image. */}
                      <img src={member.imageUrl} alt="" className="size-6 rounded-full" />
                      <span className={member.name ? "" : "text-ink-3"}>{member.name ?? text.noName}</span>
                      {member.isBanned && <span className="rounded bg-bad/20 px-1.5 text-[11px] text-bad">{text.banned}</span>}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-ink-2">{member.email ?? "—"}</td>
                  <td className="px-4 py-2 tabular-nums text-ink-2">{formatDay(member.createdAt, locale)}</td>
                  <td className="px-4 py-2 tabular-nums text-ink-2">
                    {member.lastActiveAt ? formatDay(member.lastActiveAt, locale) : text.never}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
