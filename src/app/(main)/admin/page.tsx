import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countRegistered } from "@/lib/admin/countRegistered";
import { getAdminOverview } from "@/lib/admin/getAdminOverview";
import { getAnalytics } from "@/lib/admin/getAnalytics";
import { photoReaders } from "@/lib/ai/photoReaders";
import { isAdmin } from "@/lib/auth/isAdmin";
import { isClerkConfigured } from "@/lib/auth/isClerkConfigured";
import { databaseKind } from "@/lib/db/databaseKind";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getLocale } from "@/lib/i18n/getLocale";
import AdminHeader from "./_components/AdminHeader";
import AdminNotice from "./_components/AdminNotice";
import AdminStats from "./_components/AdminStats";
import AnalyticsPanels from "./_components/AnalyticsPanels";
import MemberTable from "./_components/MemberTable";
import RangeFilter from "./_components/RangeFilter";
import ServiceStatus from "./_components/ServiceStatus";
import { readRange } from "./_features/readRange";

type AdminPageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata(): Promise<Metadata> {
  const { metaTitle } = getDictionary(await getLocale()).admin;
  return { title: metaTitle, robots: { index: false, follow: false } };
}

/** Admins only (Clerk `publicMetadata.role === "admin"`); anyone else gets "page not found", so the page is not advertised. `?range=` picks the dates. */
export default async function AdminPage({ searchParams }: AdminPageProps) {
  if (!(await isAdmin())) notFound();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const range = readRange((await searchParams).range);
  const [overview, analytics, registered] = await Promise.all([getAdminOverview(), getAnalytics(range), countRegistered(range)]);
  const readers = photoReaders().map((reader) => reader.name);

  return (
    <div className="uran min-h-screen bg-app font-sans text-ink">
      <AdminHeader text={t.admin} signInLabel={t.account.signIn} />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6">
        <RangeFilter range={range} text={t.analytics} />
        {analytics.state === "ready" ? (
          <AnalyticsPanels journey={analytics.journey} audience={analytics.audience} registered={registered} isAllTime={range === "all"} text={t.analytics} questions={t.onboarding} locale={locale} />
        ) : (
          <AdminNotice message={analytics.state === "failed" ? t.analytics.failed : t.analytics.notConnected} />
        )}
        {overview ? (
          <>
            <AdminStats overview={overview} text={t.admin.stats} locale={locale} />
            <MemberTable members={overview.recentMembers} text={t.admin.members} locale={locale} />
          </>
        ) : (
          <AdminNotice message={t.admin.loadFailed} />
        )}
        <ServiceStatus readers={readers} hasAccounts={isClerkConfigured} database={databaseKind()} text={t.admin.services} />
      </main>
    </div>
  );
}
