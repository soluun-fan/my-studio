/** `process.env`, or a test's stand-in: only VERCEL_ENV, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY are read. */
type ClerkKeyEnv = Readonly<Record<string, string | undefined>>;

/** The kind of a Clerk key from its prefix only, so a message never repeats the key itself. */
function kindOf(key: string | undefined, live: string, test: string): "live" | "test" | "missing" | "unknown" {
  if (!key) return "missing";
  if (key.startsWith(live)) return "live";
  if (key.startsWith(test)) return "test";
  return "unknown";
}

/**
 * Why this build must stop, or null. Vercel's production build (uran.work) must carry Clerk's production instance keys
 * (`pk_live_` and `sk_live_`): a development instance there holds at most 100 accounts and sends every first visit through
 * `accounts.dev`. Preview builds run on `*.vercel.app`, where production keys do not work, so they must carry the development
 * instance's keys. A local build (no `VERCEL_ENV`) is not checked. Called from `next.config.ts` while building.
 */
export function clerkKeyProblem(env: ClerkKeyEnv): string | null {
  const target = env.VERCEL_ENV;
  if (target !== "production" && target !== "preview") return null;
  const publishable = kindOf(env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, "pk_live_", "pk_test_");
  const secret = kindOf(env.CLERK_SECRET_KEY, "sk_live_", "sk_test_");
  const wanted = target === "production" ? "live" : "test";
  if (target === "preview" && publishable === "missing" && secret === "missing") return null;
  if (publishable === wanted && secret === wanted) return null;
  const prefixes = wanted === "live" ? "pk_live_ / sk_live_" : "pk_test_ / sk_test_";
  return (
    `Clerk keys do not fit this ${target} build: the publishable key is ${publishable}, the secret key is ${secret}; ` +
    `both must be ${prefixes} (Clerk's ${wanted === "live" ? "production" : "development"} instance). ` +
    `Set them in Vercel → Settings → Environment Variables for ${target === "production" ? "Production" : "Preview"}.`
  );
}
