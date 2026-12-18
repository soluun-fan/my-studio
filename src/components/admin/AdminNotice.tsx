type AdminNoticeProps = { title?: string; text: string; tone: "warn" | "bad" };

const TONES = { warn: "border-warn/50 text-warn", bad: "border-bad/50 text-bad" } as const;

/** A short note at the top of an admin page (no database, members not refreshed, member missing). */
export default function AdminNotice({ title, text, tone }: AdminNoticeProps) {
  return (
    <div role="status" className={`rounded-lg border bg-surface px-4 py-3 text-[13px] ${TONES[tone]}`}>
      {title && <p className="font-semibold">{title}</p>}
      <p className={title ? "mt-1 text-ink-2" : undefined}>{text}</p>
    </div>
  );
}
