"use client";

import { useDressWaitlist } from "../_features/useDressWaitlist";
import type { Dictionary } from "@/types/i18n";

type DressWaitlistProps = { text: Dictionary["home"]["waitlist"] };

/** Under the closing call to action: leave an email to hear when the dress studio opens. */
export default function DressWaitlist({ text }: DressWaitlistProps) {
  const { status, submit } = useDressWaitlist();
  return (
    <section aria-labelledby="waitlist-title" data-section="waitlist" className="bg-black px-5 pb-16 sm:px-8">
      <div className="mx-auto max-w-xl border-t border-white/10 pt-12 text-center">
        <h2 id="waitlist-title" className="text-[18px] font-semibold tracking-[-0.01em] text-white">{text.title}</h2>
        {status === "saved" ? (
          <p role="status" className="mt-4 text-[14px] text-white/80">{text.saved}</p>
        ) : (
          <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="waitlist-email" className="sr-only">{text.label}</label>
            <input id="waitlist-email" name="email" type="email" required autoComplete="email" placeholder={text.placeholder}
              className="h-12 min-w-0 rounded-full sm:flex-1 border border-white/20 bg-white/5 px-5 text-[14px] text-white placeholder:text-white/60 focus:border-white/60 focus:outline-none" />
            <button type="submit" disabled={status === "sending"}
              className="h-12 rounded-full bg-burgundy px-6 text-[14px] font-semibold text-ivory transition hover:brightness-110 disabled:opacity-60">
              {text.submit}
            </button>
          </form>
        )}
        {status === "failed" && <p role="alert" className="mt-3 text-[13px] text-white/80">{text.failed}</p>}
      </div>
    </section>
  );
}
