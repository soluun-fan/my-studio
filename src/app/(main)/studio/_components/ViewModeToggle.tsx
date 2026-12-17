import { Box, Columns2, Shapes } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ViewMode } from "@/types/garment3d";

/** `hasSplit` false leaves out the side-by-side choice (the guided studio shows one window at a time). */
type ViewModeToggleProps = { value: ViewMode; onChange: (mode: ViewMode) => void; hasSplit?: boolean };

export default function ViewModeToggle({ value, onChange, hasSplit = true }: ViewModeToggleProps) {
  const studio = useDictionary().studio;
  const t = studio.header;
  const a11yLabel = studio.a11y.viewMode;
  const modes = [
    { mode: "3d" as const, label: t.view3d, icon: Box },
    { mode: "pattern" as const, label: t.viewPattern, icon: Shapes },
    { mode: "split" as const, label: t.viewSplit, icon: Columns2 },
  ].filter(({ mode }) => hasSplit || mode !== "split");

  return (
    <div role="radiogroup" aria-label={a11yLabel} className="flex h-7 items-center rounded-md border border-line bg-surface p-0.5">
      {modes.map(({ mode, label, icon: Icon }) => (
        <button
          key={mode}
          type="button"
          role="radio"
          aria-checked={mode === value}
          aria-label={label}
          title={label}
          onClick={() => onChange(mode)}
          className={`flex h-6 items-center gap-1.5 rounded px-2 text-[12px] 2xl:px-3 font-medium transition ${
            mode === value ? "bg-surface-3 text-ink shadow-sm" : "text-ink-2 hover:text-ink"
          } ${mode === "split" ? "hidden lg:flex" : ""}`}
        >
          <Icon className="size-3.5" aria-hidden />
          <span className="hidden 2xl:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
