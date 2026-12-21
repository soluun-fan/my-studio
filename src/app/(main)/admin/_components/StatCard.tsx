type StatCardProps = { label: string; value: number; hint?: string; tone?: "ok" | "bad" | "warn" };

const TONES = { ok: "text-ok", bad: "text-bad", warn: "text-warn" } as const;

/** One number of the overview, with its label and an optional line saying what it counts. */
export default function StatCard({ label, value, hint, tone }: StatCardProps) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <p className="text-[12px] text-ink-2">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums ${tone ? TONES[tone] : "text-ink"}`}>{value.toLocaleString("en-US")}</p>
      {hint && <p className="mt-1 text-[11px] leading-snug text-ink-3">{hint}</p>}
    </div>
  );
}
