import Link from "next/link";

export type ModeOption = { id: string; label: string; href?: string; note?: string };

type ModeSwitchProps = { modes: ModeOption[]; current: string; label: string };

/** Segmented workspace mode switch; modes without a link are shown disabled with the milestone that adds them. */
export default function ModeSwitch({ modes, current, label }: ModeSwitchProps) {
  return (
    <nav aria-label={label} className="flex h-7 items-center rounded-md border border-line bg-surface p-0.5">
      {modes.map((mode) => {
        const base = "flex h-6 items-center rounded px-3 text-[12px] font-medium";
        if (!mode.href) {
          return (
            <span key={mode.id} title={mode.note} aria-disabled="true" className={`${base} cursor-not-allowed text-ink-3/60`}>
              {mode.label}
            </span>
          );
        }
        return (
          <Link
            key={mode.id}
            href={mode.href}
            scroll={false}
            aria-current={mode.id === current ? "page" : undefined}
            className={`${base} ${mode.id === current ? "bg-surface-3 text-ink shadow-sm" : "text-ink-2 hover:text-ink"}`}
          >
            {mode.label}
          </Link>
        );
      })}
    </nav>
  );
}
