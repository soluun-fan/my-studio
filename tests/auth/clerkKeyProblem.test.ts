import { describe, expect, it } from "vitest";
import { clerkKeyProblem } from "@/lib/auth/clerkKeyProblem";

const TEST = { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_abc", CLERK_SECRET_KEY: "sk_test_secretvalue" };
const LIVE = { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_abc", CLERK_SECRET_KEY: "sk_live_secretvalue" };

describe("Clerk keys for each Vercel build", () => {
  it("stops a production build with development keys, without repeating the keys", () => {
    const problem = clerkKeyProblem({ VERCEL_ENV: "production", ...TEST });
    expect(problem).toContain("production");
    expect(problem).not.toContain("secretvalue");
    expect(problem).not.toContain("pk_test_abc");
  });

  it("stops a production build with mixed or missing keys", () => {
    expect(clerkKeyProblem({ VERCEL_ENV: "production", ...LIVE, CLERK_SECRET_KEY: "sk_test_x" })).not.toBeNull();
    expect(clerkKeyProblem({ VERCEL_ENV: "production" })).not.toBeNull();
  });

  it("lets a production build with production keys through", () => {
    expect(clerkKeyProblem({ VERCEL_ENV: "production", ...LIVE })).toBeNull();
  });

  it("keeps preview builds on the development instance", () => {
    expect(clerkKeyProblem({ VERCEL_ENV: "preview", ...TEST })).toBeNull();
    expect(clerkKeyProblem({ VERCEL_ENV: "preview" })).toBeNull();
    expect(clerkKeyProblem({ VERCEL_ENV: "preview", ...LIVE })).not.toBeNull();
  });

  it("does not check a local build", () => {
    expect(clerkKeyProblem({ ...TEST })).toBeNull();
    expect(clerkKeyProblem({ VERCEL_ENV: "development", ...LIVE })).toBeNull();
  });
});
