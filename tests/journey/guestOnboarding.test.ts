import { beforeEach, describe, expect, it, vi } from "vitest";

const saved = vi.hoisted(() => ({ ok: true, calls: [] as unknown[] }));
vi.mock("@/lib/onboarding/saveOnboarding", () => ({
  saveOnboarding: async (answers: unknown) => { saved.calls.push(answers); return { ok: saved.ok }; },
}));

import { answerOnSignIn } from "@/lib/onboarding/answerOnSignIn";
import { needsGuestOnboarding } from "@/lib/onboarding/needsGuestOnboarding";
import { onboardingDraftKey } from "@/lib/onboarding/onboardingDraftKey";
import { readOnboardingDraft } from "@/lib/onboarding/readOnboardingDraft";
import { readGuestAnswers } from "@/lib/onboarding/readGuestAnswers";
import { skipGuestOnboarding } from "@/lib/onboarding/skipGuestOnboarding";
import { writeGuestAnswers } from "@/lib/onboarding/writeGuestAnswers";

/** A browser's storage, empty. */
function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() { return items.size; },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => { items.delete(key); },
    setItem: (key, value) => { items.set(key, value); },
  };
}

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryStorage());
  vi.stubGlobal("sessionStorage", memoryStorage());
  saved.ok = true;
  saved.calls = [];
});

describe("a visitor's questions before signing in (D-100)", () => {
  it("are asked until answered, or skipped to sign in", () => {
    expect(needsGuestOnboarding()).toBe(true);
    writeGuestAnswers({ role: "tailor", source: "friend" });
    expect(needsGuestOnboarding()).toBe(false);
    writeGuestAnswers(null);
    expect(needsGuestOnboarding()).toBe(true);
    skipGuestOnboarding();
    expect(needsGuestOnboarding()).toBe(false);
  });

  it("go to the account on signing in, without asking again", async () => {
    writeGuestAnswers({ role: "designer", source: "other", sourceOther: "Зурагт" });
    expect(await answerOnSignIn("user_a", true)).toBe(false);
    expect(saved.calls).toEqual([{ role: "designer", source: "other", sourceOther: "Зурагт" }]);
    expect(readGuestAnswers()).toBeNull();
  });

  it("are dropped when the account answered before", async () => {
    writeGuestAnswers({ role: "student", source: "school" });
    expect(await answerOnSignIn("user_a", false)).toBe(false);
    expect(saved.calls).toEqual([]);
    expect(readGuestAnswers()).toBeNull();
  });

  it("open the member's questions filled in when saving fails", async () => {
    saved.ok = false;
    writeGuestAnswers({ role: "hobbyist", source: "tiktok" });
    expect(await answerOnSignIn("user_a", true)).toBe(true);
    expect(readOnboardingDraft("user_a")).toEqual({ step: 1, role: "hobbyist", roleOther: "", source: "tiktok", sourceOther: "" });
    expect(localStorage.getItem(onboardingDraftKey("user_a"))).not.toBeNull();
  });

  it("leave a member who never answered to be asked as before", async () => {
    expect(await answerOnSignIn("user_a", true)).toBe(true);
    expect(await answerOnSignIn("user_a", false)).toBe(false);
    expect(saved.calls).toEqual([]);
  });

  it("are not read back when they no longer make sense", () => {
    localStorage.setItem("uran.onboarding.guest.answers", JSON.stringify({ role: "king", source: "instagram" }));
    expect(readGuestAnswers()).toBeNull();
  });
});
