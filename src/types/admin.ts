/** One member as the admin dashboard lists them (from Clerk; times in ms since 1970). */
export type AdminMember = {
  id: string;
  name: string | null;
  email: string | null;
  imageUrl: string;
  createdAt: number;
  lastActiveAt: number | null;
  isBanned: boolean;
};

/** What the admin dashboard shows about the accounts. */
export type AdminOverview = {
  totalMembers: number;
  newThisWeek: number;
  activeThisWeek: number;
  recentMembers: AdminMember[];
};
