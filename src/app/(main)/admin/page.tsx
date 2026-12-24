import type { Metadata } from "next";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminNotice from "@/components/admin/AdminNotice";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import AnalyticsSection from "./_components/AnalyticsSection";
import FeedbackSection from "./_components/FeedbackSection";
import FunnelSection from "./_components/FunnelSection";
import MembersSection from "./_components/MembersSection";
import OverviewSection from "./_components/OverviewSection";
import { loadAdminDashboard } from "./_features/loadAdminDashboard";
import { readAdminQuery } from "./_features/readAdminQuery";
import { requireAdminAccess } from "./_middleware/requireAdminAccess";

export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await getLocale()).admin.metaTitle, robots: { index: false, follow: false } };
}
/** Always counted afresh for the administrator asking; never cached or built ahead. */
export const dynamic = "force-dynamic";

type AdminPageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

/** The administrators' dashboard: overview, product funnel, analytics of the chosen dates and members, from Uran's database. Administrators only. */
export default async function AdminPage({ searchParams }: AdminPageProps) {
  const access = await requireAdminAccess();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const query = readAdminQuery(await searchParams);
  const dashboard = await loadAdminDashboard(access, query);

  return (
    <div className="uran min-h-screen bg-app font-sans text-ink">
      <AdminHeader text={t.admin} signIn={t.account.signIn} />
      <main className="mx-auto max-w-6xl space-y-8 px-5 py-6">
        <div>
          <h1 className="text-lg font-semibold">{t.admin.title}</h1>
          <p className="mt-1 text-[13px] text-ink-2">{t.admin.subtitle}</p>
        </div>
        {dashboard.status === "no_database" ? (
          <AdminNotice title={t.admin.noDatabaseTitle} text={t.admin.noDatabaseText} tone="bad" />
        ) : (
          <>
            {!dashboard.isSynced && <AdminNotice text={t.admin.syncFailed} tone="warn" />}
            <OverviewSection overview={dashboard.overview} text={t.admin} />
            <FeedbackSection messages={dashboard.feedback} text={t.admin} locale={locale} />
            <FunnelSection funnel={dashboard.funnel} text={t.admin} />
            <AnalyticsSection journey={dashboard.journey} audience={dashboard.audience} registered={dashboard.registered} query={query} text={t.analytics} questions={t.onboarding} locale={locale} />
            <MembersSection members={dashboard.members} query={query} text={t.admin} locale={locale} />
          </>
        )}
      </main>
    </div>
  );
}
