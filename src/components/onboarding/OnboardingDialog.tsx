"use client";

import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { MEMBER_ROLES } from "@/lib/onboarding/memberRoles";
import { MEMBER_SOURCES } from "@/lib/onboarding/memberSources";
import { useOnboardingDialog } from "@/lib/onboarding/useOnboardingDialog";
import { saveOnboarding } from "@/lib/onboarding/saveOnboarding";
import { useOnboardingForm } from "@/lib/onboarding/useOnboardingForm";
import { writeGuestAnswers } from "@/lib/onboarding/writeGuestAnswers";
import type { Dictionary } from "@/types/i18n";
import OnboardingProgress from "./OnboardingProgress";
import OnboardingStep from "./OnboardingStep";
import OnboardingSuccess from "./OnboardingSuccess";
import RoleIcon from "./RoleIcon";
import SourceIcon from "./SourceIcon";

/** `onSignIn` only for a visitor (D-100): asked before signing in, they may go and sign in to an account they already have. */
type OnboardingDialogProps = { userId: string; text: Dictionary["onboarding"]; onDone: () => void; onSignIn?: () => void };

/** A visitor's answers wait in this browser until they sign in (D-100). */
const keepInBrowser = async (answers: Parameters<typeof writeGuestAnswers>[0]) => { writeGuestAnswers(answers); return { ok: true }; };

/**
 * The two first questions, one at a time, asked once: of a visitor before they sign in, or of a member who never answered. A native modal over the page they were going to: when it leaves,
 * they are there. Both answers are needed, so neither Esc nor a click outside closes it; only a failed save offers a way out.
 */
export default function OnboardingDialog({ userId, text, onDone, onSignIn }: OnboardingDialogProps) {
  const form = useOnboardingForm(userId, onSignIn ? keepInBrowser : saveOnboarding);
  const dialog = useOnboardingDialog(form.step, form.isDone, onDone);
  const isLast = form.step === 1;
  return (
    <dialog
      ref={dialog} closedby="none" aria-labelledby={isLast ? "onboarding-source" : "onboarding-role"}
      onCancel={(event) => event.preventDefault()} onClose={onDone}
      className="uran m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-[520px] translate-y-0 overflow-x-hidden overflow-y-auto rounded-3xl border border-line bg-surface p-0 font-sans text-ink opacity-100 shadow-float transition-[opacity,translate] duration-300 ease-out backdrop:bg-black/70 backdrop:backdrop-blur-sm data-leaving:translate-y-2 data-leaving:opacity-0 motion-reduce:transition-none starting:translate-y-4 starting:opacity-0"
    >
      <form onSubmit={(event) => { event.preventDefault(); form.next(); }} className="flex flex-col gap-7 p-5 sm:p-8">
        <OnboardingProgress step={form.step} count={2} label={fillTemplate(text.progress, { step: form.step + 1, count: 2 })} />
        <div className="grid">
          <OnboardingStep
            name="role" question={text.roleQuestion} choices={MEMBER_ROLES} labels={text.roles} iconOf={(role) => <RoleIcon role={role} />} value={form.role} onChange={(role) => form.change({ role })}
            other={form.roleOther} onOther={(roleOther) => form.change({ roleOther })} otherLabel={text.otherLabel} isShown={!isLast} side="left"
          />
          <OnboardingStep
            name="source" question={text.sourceQuestion} choices={MEMBER_SOURCES} labels={text.sources} iconOf={(source) => <SourceIcon source={source} />} value={form.source} onChange={(source) => form.change({ source })}
            other={form.sourceOther} onOther={(sourceOther) => form.change({ sourceOther })} otherLabel={text.otherLabel} isShown={isLast} side="right" isTwoColumns
          />
        </div>
        {form.hasFailed && (
          <p role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-bad/30 bg-bad/10 px-4 py-3 text-[13px]">
            {text.failed}<button type="button" onClick={onDone} className="shrink-0 font-semibold underline-offset-4 hover:underline">{text.later}</button>
          </p>
        )}
        <footer className="flex items-center justify-between gap-3">
          <button
            type="button" onClick={form.back} inert={!isLast} disabled={form.isSaving}
            className={`-ml-2 flex h-12 items-center gap-2 rounded-full px-4 text-[14px] font-medium text-ink-2 transition duration-200 hover:bg-surface-2 hover:text-ink disabled:opacity-40 ${isLast ? "" : "invisible opacity-0"}`}
          >
            <ArrowLeft className="size-4" aria-hidden />{text.back}
          </button>
          <button
            type="submit" disabled={!form.canContinue}
            className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-full bg-accent px-7 text-[15px] font-semibold text-accent-ink transition duration-200 hover:brightness-110 active:scale-[0.98] disabled:bg-surface-3 disabled:text-ink-3 disabled:hover:brightness-100"
          >
            {isLast ? (onSignIn ? text.guestComplete : text.complete) : text.next}
            {form.isSaving ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : !isLast && <ArrowRight className="size-4" aria-hidden />}
          </button>
        </footer>
        {onSignIn && (
          <button type="button" onClick={onSignIn} disabled={form.isSaving || form.isDone} className="-mt-3 self-center text-[13px] text-ink-2 underline-offset-4 hover:text-ink hover:underline">
            {text.haveAccount}
          </button>
        )}
      </form>
      {form.isDone && <OnboardingSuccess title={text.doneTitle} note={onSignIn ? text.guestDoneNote : text.doneNote} />}
    </dialog>
  );
}
