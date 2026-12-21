import type { AdminOverview } from "@/types/activity";
import type { Dictionary } from "@/types/i18n";
import StatCard from "./StatCard";
import WindowStatCard from "./WindowStatCard";

type OverviewSectionProps = { overview: AdminOverview; text: Dictionary["admin"] };

/** Members, activity and the outcome of every generation, at a glance. */
export default function OverviewSection({ overview, text }: OverviewSectionProps) {
  const { generations } = overview;
  return (
    <section aria-labelledby="overview" className="space-y-3">
      <h2 id="overview" className="text-sm font-semibold text-ink">{text.overview}</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label={text.totalUsers} value={overview.totalUsers} />
        <WindowStatCard label={text.newUsers} counts={overview.newUsers} windows={text.windows} />
        <WindowStatCard label={text.activeUsers} counts={overview.activeUsers} windows={text.windows} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={text.generations} value={generations.total} />
        <StatCard label={text.succeeded} value={generations.succeeded} tone="ok" />
        <StatCard label={text.failed} value={generations.failed} tone="bad" />
        <StatCard label={text.abandonedGenerations} value={generations.abandoned} tone="warn" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={text.abandonedUsers} value={overview.abandonedUsers} hint={text.abandonedUsersHint} tone="warn" />
        <StatCard label={text.photoUploads} value={overview.photoUploads} />
        <StatCard label={text.previews} value={overview.previews} />
        <StatCard label={text.downloads} value={overview.downloads} />
      </div>
    </section>
  );
}
