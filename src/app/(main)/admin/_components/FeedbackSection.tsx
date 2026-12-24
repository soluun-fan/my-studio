import type { FeedbackMessage } from "@/types/feedback";
import type { Dictionary, Locale } from "@/types/i18n";
import { formatMoment } from "../_features/formatMoment";
import AdminCard from "./AdminCard";

type FeedbackSectionProps = { messages: FeedbackMessage[]; text: Dictionary["admin"]; locale: Locale };

/** The newest messages people left on the home page, with how to answer them when they said. */
export default function FeedbackSection({ messages, text, locale }: FeedbackSectionProps) {
  return (
    <AdminCard title={text.feedback} note={text.feedbackNote}>
      {messages.length === 0 ? (
        <p className="px-4 py-3 text-[13px] text-ink-2">{text.noFeedback}</p>
      ) : (
        <ul className="max-h-96 divide-y divide-line overflow-y-auto">
          {messages.map(({ id, message, contact, createdAt }) => (
            <li key={id} className="px-4 py-3 text-[13px]">
              <p className="break-words whitespace-pre-wrap">{message}</p>
              <p className="mt-1 text-[12px] break-words text-ink-2">{formatMoment(createdAt, locale)}{contact && ` · ${contact}`}</p>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}
