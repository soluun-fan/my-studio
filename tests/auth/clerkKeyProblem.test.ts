import { describe, expect, it } from "vitest";
import { clerkKeyProblem } from "@/lib/auth/clerkKeyProblem";

const TEST = { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_abc", CLERK_SECRET_KEY: "sk_test_secretvalue" };
const LIVE = { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_abc", CLERK_SECRET_KEY: "sk_live_secretvalue" };

describe("Clerk keys for each hosted build", () => {
  it("stops a production build with development keys, without repeating the keys", () => {
    const problem = clerkKeyProblem({ VERCEL_ENV: "production", ...TEST }, true);
    expect(problem).toContain("production");
    expect(problem).not.toContain("secretvalue");
    expect(problem).not.toContain("pk_test_abc");
  });

  it("stops a production build with mixed or missing keys", () => {
    expect(clerkKeyProblem({ VERCEL_ENV: "production", ...LIVE, CLERK_SECRET_KEY: "sk_test_x" }, true)).not.toBeNull();
    expect(clerkKeyProblem({ VERCEL_ENV: "production" }, true)).not.toBeNull();
  });

  it("lets a production build with production keys through", () => {
    expect(clerkKeyProblem({ VERCEL_ENV: "production", ...LIVE }, true)).toBeNull();
  });

  it("keeps preview builds on the development instance", () => {
    expect(clerkKeyProblem({ VERCEL_ENV: "preview", ...TEST })).toBeNull();
    expect(clerkKeyProblem({ VERCEL_ENV: "preview" })).toBeNull();
    expect(clerkKeyProblem({ VERCEL_ENV: "preview", ...LIVE })).not.toBeNull();
  });

  it("stops Render's production build with development keys, and lets production keys through", () => {
    const problem = clerkKeyProblem({ RENDER: "true", IS_PULL_REQUEST: "false", ...TEST }, true);
    expect(problem).toContain("Render");
    expect(problem).not.toContain("secretvalue");
    expect(clerkKeyProblem({ RENDER: "true", ...TEST }, true)).not.toBeNull();
    expect(clerkKeyProblem({ RENDER: "true", IS_PULL_REQUEST: "false", ...LIVE }, true)).toBeNull();
  });

  it("keeps Render's pull-request previews on the development instance", () => {
    expect(clerkKeyProblem({ RENDER: "true", IS_PULL_REQUEST: "true", ...TEST })).toBeNull();
    expect(clerkKeyProblem({ RENDER: "true", IS_PULL_REQUEST: "true", ...LIVE })).not.toBeNull();
  });

  it("takes the development instance's keys in production until the move, but never mixed or missing keys", () => {
    expect(clerkKeyProblem({ RENDER: "true", IS_PULL_REQUEST: "false", ...TEST })).toBeNull();
    expect(clerkKeyProblem({ RENDER: "true", IS_PULL_REQUEST: "false", ...LIVE })).toBeNull();
    expect(clerkKeyProblem({ RENDER: "true", ...LIVE, CLERK_SECRET_KEY: "sk_test_x" })).not.toBeNull();
    expect(clerkKeyProblem({ RENDER: "true" })).not.toBeNull();
  });

  it("does not check a local build", () => {
    expect(clerkKeyProblem({ ...TEST })).toBeNull();
    expect(clerkKeyProblem({ VERCEL_ENV: "development", ...LIVE })).toBeNull();
  });
});
