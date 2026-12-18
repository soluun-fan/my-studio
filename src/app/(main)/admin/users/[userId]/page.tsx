import type { Metadata } from "next";
import Link from "next/link";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminNotice from "@/components/admin/AdminNotice";
import { formatAdminDate } from "@/lib/format/formatAdminDate";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import MemberHistoryList from "./_components/MemberHistoryList";
import { loadMemberHistory } from "./_features/loadMemberHistory";
import { requireMemberPageAccess } from "./_middleware/requireMemberPageAccess";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await getLocale()).admin.metaTitle, robots: { index: false, follow: false } };
}

type MemberPageProps = { params: Promise<{ userId: string }> };

/** One member's account and activity history, for administrators. */
export default async function MemberPage({ params }: MemberPageProps) {
  const access = await requireMemberPageAccess();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const { userId } = await params;
  const result = await loadMemberHistory(access, decodeURIComponent(userId));

  return (
    <div className="uran min-h-screen bg-app font-sans text-ink">
      <AdminHeader text={t.admin} signIn={t.account.signIn} />
      <main className="mx-auto max-w-4xl space-y-6 px-5 py-6">
        <Link href="/admin#members" className="text-[13px] text-ink-2 hover:text-ink">← {t.admin.backToMembers}</Link>
        {result.status === "no_database" && <AdminNotice title={t.admin.noDatabaseTitle} text={t.admin.noDatabaseText} tone="bad" />}
        {result.status === "missing" && <AdminNotice text={t.admin.memberNotFound} tone="warn" />}
        {result.status === "ready" && (
          <>
            <div>
              <h1 className="text-lg font-semibold">{result.member.email ?? result.member.id}</h1>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px]">
                <dt className="text-ink-3">{t.admin.name}</dt>
                <dd className="text-ink-2">{result.member.name ?? "—"}</dd>
                <dt className="text-ink-3">{t.admin.registered}</dt>
                <dd className="text-ink-2">{formatAdminDate(result.member.createdAt, locale)}</dd>
                <dt className="text-ink-3">{t.admin.lastActive}</dt>
                <dd className="text-ink-2">{result.member.lastActiveAt ? formatAdminDate(result.member.lastActiveAt, locale) : t.admin.never}</dd>
              </dl>
            </div>
            <section aria-labelledby="history" className="space-y-3">
              <h2 id="history" className="text-sm font-semibold">{t.admin.history}</h2>
              <MemberHistoryList history={result.history} text={t.admin} locale={locale} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
