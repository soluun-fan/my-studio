/**
 * Accounts are on only when Clerk's key is set (Vercel's Clerk integration sets it). Without it the site runs as before, with
 * no sign-in, instead of failing on every page. The `NEXT_PUBLIC_` key is built into the browser code too.
 */
export const isClerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
