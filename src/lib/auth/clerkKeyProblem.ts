/**
 * `process.env`, or a test's stand-in: only VERCEL_ENV, RENDER, IS_PULL_REQUEST, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and
 * CLERK_SECRET_KEY are read.
 */
type ClerkKeyEnv = Readonly<Record<string, string | undefined>>;

/** The kind of a Clerk key from its prefix only, so a message never repeats the key itself. */
function kindOf(key: string | undefined, live: string, test: string): "live" | "test" | "missing" | "unknown" {
  if (!key) return "missing";
  if (key.startsWith(live)) return "live";
  if (key.startsWith(test)) return "test";
  return "unknown";
}

/** Which hosted build this is: Render (uran.work's host; `IS_PULL_REQUEST` marks a pull-request preview) or Vercel. */
function buildOf(env: ClerkKeyEnv): { target: "production" | "preview"; host: "Render" | "Vercel" } | null {
  if (env.RENDER === "true") return { target: env.IS_PULL_REQUEST === "true" ? "preview" : "production", host: "Render" };
  const target = env.VERCEL_ENV;
  if (target === "production" || target === "preview") return { target, host: "Vercel" };
  return null;
}

/**
 * Whether the production build must already carry the production instance's keys. False until the move (D-110,
 * `docs/clerk-production-move.md` step 5): until then uran.work runs on the development instance, so its keys are right
 * there. Turn it to true in the same change that puts the live keys on Render.
 */
const LIVE_KEYS_REQUIRED = false;

/**
 * Why this build must stop, or null. The production build (uran.work, on Render) must carry Clerk's production instance keys
 * (`pk_live_` and `sk_live_`): a development instance there holds at most 100 accounts and sends every first visit through
 * `accounts.dev`. Preview builds (Render's pull-request previews, Vercel's previews) run on the host's own domain, where production keys do
 * not work, so they must carry the development instance's keys. A local build is not checked. Called from `next.config.ts` while building.
 * Before the move (`liveKeysRequired` false) production takes either instance's keys, as long as both keys are there and match.
 */
export function clerkKeyProblem(env: ClerkKeyEnv, liveKeysRequired = LIVE_KEYS_REQUIRED): string | null {
  const build = buildOf(env);
  if (!build) return null;
  const { target, host } = build;
  const publishable = kindOf(env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, "pk_live_", "pk_test_");
  const secret = kindOf(env.CLERK_SECRET_KEY, "sk_live_", "sk_test_");
  const wanted = target === "production" ? "live" : "test";
  if (target === "preview" && publishable === "missing" && secret === "missing") return null;
  if (publishable === wanted && secret === wanted) return null;
  if (target === "production" && !liveKeysRequired && publishable === "test" && secret === "test") return null;
  const prefixes = wanted === "live" ? "pk_live_ / sk_live_" : "pk_test_ / sk_test_";
  return (
    `Clerk keys do not fit this ${target} build: the publishable key is ${publishable}, the secret key is ${secret}; ` +
    `both must be ${prefixes} (Clerk's ${wanted === "live" ? "production" : "development"} instance). ` +
    (host === "Render"
      ? "Set them in Render → the service → Environment."
      : `Set them in Vercel → Settings → Environment Variables for ${target === "production" ? "Production" : "Preview"}.`)
  );
}
