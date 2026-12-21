"use client";

import { useState, useTransition } from "react";
import type { OnboardingDraft } from "@/types/onboarding";
import { readOnboardingDraft } from "./readOnboardingDraft";
import { saveOnboarding } from "./saveOnboarding";
import { writeOnboardingDraft } from "./writeOnboardingDraft";

/**
 * The two questions, one at a time: the answers so far (kept in this browser through a refresh), going forward and back, and
 * saving both at the end. `isDone` only once the server kept them.
 */
export function useOnboardingForm(userId: string) {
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
      const { ok } = await saveOnboarding(answers).catch(() => ({ ok: false }));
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
