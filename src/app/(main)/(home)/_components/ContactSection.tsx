"use client";

import { FEEDBACK_LIMITS } from "@/lib/feedback/feedbackLimits";
import type { Dictionary } from "@/types/i18n";
import { useFeedbackForm } from "../_features/useFeedbackForm";

type ContactSectionProps = { text: Dictionary["home"]["contact"] };

const FIELD = "w-full border border-onyx/35 bg-white px-4 text-[15px] text-onyx placeholder:text-onyx/65 focus:border-onyx focus:outline-2 focus:outline-onyx";

/** The end of the page: a question, a wish or a problem, written straight to us (administrators read them on `/admin`). */
export default function ContactSection({ text }: ContactSectionProps) {
  const { status, submit } = useFeedbackForm();
  return (
    <section id="contact" data-section="contact" aria-labelledby="contact-title" className="scroll-mt-16">
      <h2 id="contact-title" className="font-serif text-[44px] leading-[0.98] font-medium tracking-[-0.02em] sm:text-[68px]">{text.title}</h2>
      <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-onyx/85">{text.lead}</p>
      {status === "sent" ? (
        <p role="status" className="mt-8 border border-onyx/35 p-5 text-[15px]">{text.sent}</p>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="contact-message" className="mb-2 block text-[13.5px] text-onyx">{text.message}</label>
            <textarea id="contact-message" name="message" required rows={5} maxLength={FEEDBACK_LIMITS.message} placeholder={text.messagePlaceholder} className={`${FIELD} resize-y py-3`} />
          </div>
          <div>
            <label htmlFor="contact-reply" className="mb-2 block text-[13.5px] text-onyx">{text.reply}</label>
            <input id="contact-reply" name="contact" maxLength={FEEDBACK_LIMITS.contact} placeholder={text.replyPlaceholder} className={`${FIELD} h-12`} />
          </div>
          <button type="submit" disabled={status === "sending"} className="h-12 w-full bg-onyx px-8 text-[15px] font-semibold text-white transition hover:bg-[#3a3a3a] disabled:opacity-60 sm:w-auto">
            {text.submit}
          </button>
          {status === "failed" && <p role="alert" className="text-[14px] font-medium">{text.failed}</p>}
        </form>
      )}
    </section>
  );
}
