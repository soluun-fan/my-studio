import type { LucideIcon } from "lucide-react";

type AdvancedToggleProps = { icon: LucideIcon; label: string; hint: string; isOn?: boolean; disabled?: boolean; onClick: () => void };

/** A tool under «Нарийвчилсан»: a quiet full-width button with its name and one line on what it does, lit while it is on. */
export default function AdvancedToggle({ icon: Icon, label, hint, isOn, disabled, onClick }: AdvancedToggleProps) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={isOn}
      className={`flex w-full items-start gap-3 rounded-md border px-3 py-2.5 text-left transition disabled:opacity-40 ${isOn ? "border-accent bg-accent-soft" : "border-line-strong hover:bg-surface-2"}`}>
      <Icon className="mt-0.5 size-4 shrink-0 text-ink-2" aria-hidden />
      <span>
        <span className="block text-[13px] font-medium text-ink">{label}</span>
        <span className="block text-[12px] leading-snug text-ink-3">{hint}</span>
      </span>
    </button>
  );
}
