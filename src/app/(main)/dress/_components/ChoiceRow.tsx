import Link from "next/link";
import PanelSection from "@/components/workspace/PanelSection";

type ChoiceRowProps = {
  label: string;
  options: { value: string; label: string; href: string }[];
  selected: string;
};

/** One design property as a collapsible group of options; the choice lives in the URL (no client state). */
export default function ChoiceRow({ label, options, selected }: ChoiceRowProps) {
  const selectedLabel = options.find((option) => option.value === selected)?.label;
  return (
    <PanelSection title={label} meta={selectedLabel}>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-1">
        {options.map((option) => {
          const isSelected = option.value === selected;
          return (
            <Link
              key={option.value}
              href={option.href}
              scroll={false}
              role="radio"
              aria-checked={isSelected}
              className={`flex min-h-7 items-center gap-2 rounded border px-2 py-1 text-[12px] leading-tight transition ${
                isSelected
                  ? "border-accent bg-accent-soft text-ink"
                  : "border-line bg-surface-2 text-ink-2 hover:border-line-strong hover:text-ink"
              }`}
            >
              <span className={`size-2 shrink-0 rounded-full border ${isSelected ? "border-accent bg-accent" : "border-line-strong"}`} aria-hidden />
              <span>{option.label}</span>
            </Link>
          );
        })}
      </div>
    </PanelSection>
  );
}
