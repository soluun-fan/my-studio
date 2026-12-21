/** A SQL connection, the same for hosted Postgres (`pg`) and the embedded one used while developing and in tests (PGlite). */
export type Database = {
  query<Row extends object = Record<string, unknown>>(text: string, params?: unknown[]): Promise<Row[]>;
};

/** What a signed-in member did, as stored in `events`. Generations have their own table (`generations`). */
export type ActivityKind = "login" | "photo_upload" | "measurements_submit" | "preview_3d" | "pattern_download";

/** The kinds the browser may report (through the `reportActivity` server action); the rest are recorded on the server only. */
export type ReportedActivityKind = Extract<ActivityKind, "measurements_submit" | "preview_3d" | "pattern_download">;

/**
 * One request for a garment's pattern to be cut and sewn on the server (`/studio/drape`). `abandoned`: the member left or
 * chose something else before it finished.
 */
export type GenerationStatus = "started" | "succeeded" | "failed" | "abandoned";

/** A member as kept in `app_users` (copied from Clerk, which owns the account). */
export type AppUser = { id: string; email: string | null; name: string | null; createdAt: Date; lastActiveAt: Date | null };

/** Proof that the server checked the caller is an administrator; only `requireAdmin` makes one. */
export type AdminAccess = { readonly adminUserId: string; readonly brand: "admin-access" };

/** Counts for one window of time: the last day, 7 days and 30 days. */
export type WindowCounts = { day: number; week: number; month: number };

export type AdminOverview = {
  totalUsers: number;
  newUsers: WindowCounts;
  activeUsers: WindowCounts;
  generations: { total: number; succeeded: number; failed: number; abandoned: number };
  abandonedUsers: number;
  photoUploads: number;
  previews: number;
  downloads: number;
};

export type FunnelStage = "registration" | "login" | "photo_upload" | "measurements_submit" | "generation" | "generation_success" | "preview_3d" | "pattern_download";

/** Members who reached each stage at least once, in journey order. */
export type FunnelRow = { stage: FunnelStage; users: number };

export type UserActivityRow = {
  id: string;
  email: string | null;
  name: string | null;
  createdAt: Date;
  lastActiveAt: Date | null;
  generations: number;
  succeeded: number;
  failed: number;
};

export type UserActivityFilter = "all" | "never_generated";

export type UserActivityPage = { rows: UserActivityRow[]; total: number };

/** One line of a member's history on the admin's member page. */
export type HistoryItem = { kind: ActivityKind | `generation_${GenerationStatus}`; garment: string | null; error: string | null; at: Date };
