"use client";

import { useState, useTransition } from "react";
import type { z } from "zod";
import type { OnboardingDraft } from "@/types/onboarding";
import type { onboardingSchema } from "./onboardingSchema";
import { readOnboardingDraft } from "./readOnboardingDraft";
import { writeOnboardingDraft } from "./writeOnboardingDraft";

type Keep = (answers: z.infer<typeof onboardingSchema>) => Promise<{ ok: boolean }>;

/**
 * The two questions, one at a time: the answers so far (kept in this browser through a refresh), going forward and back, and
 * keeping both at the end: a member's on the server, a visitor's in this browser until they sign in (D-100). `isDone` only once
 * they are kept.
 */
export function useOnboardingForm(userId: string, keep: Keep) {
  const [draft, setDraft] = useState<OnboardingDraft>(() => readOnboardingDraft(userId));
  const [isDone, setIsDone] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();
  const { step, ...answers } = draft;
  const canContinue = Boolean(step === 0 ? answers.role : answers.role && answers.source) && !isSaving && !isDone;

  const change = (patch: Partial<OnboardingDraft>) => {
    if (isSaving || isDone) return;
    const next = { ...draft, ...patch };
    setDraft(next);
    writeOnboardingDraft(userId, next);
  };

  const complete = () => {
    setHasFailed(false);
    startSaving(async () => {
      const { role, source } = answers;
      const { ok } = role && source ? await keep({ ...answers, role, source }).catch(() => ({ ok: false })) : { ok: false };
      if (ok) writeOnboardingDraft(userId, null);
      setIsDone(ok);
      setHasFailed(!ok);
    });
  };

  return {
    ...draft, change, isDone, hasFailed, isSaving, canContinue,
    back: () => { setHasFailed(false); change({ step: 0 }); },
    next: () => {
      if (!canContinue) return;
      if (step === 0) change({ step: 1 });
      else complete();
    },
  };
}
