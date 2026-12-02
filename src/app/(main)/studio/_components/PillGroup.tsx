type PillGroupProps<T extends string | number> = {
  label?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

export default function PillGroup<T extends string | number>({ label, value, options, onChange }: PillGroupProps<T>) {
  return (
    <div>
      {label && <p className="mb-1.5 text-[12px] text-ink-3">{label}</p>}
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1">
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange(option.value)}
              className={`h-7 rounded border px-3 text-[12px] font-medium transition ${
                isActive ? "border-accent bg-accent-soft text-ink" : "border-line bg-surface-2 text-ink-2 hover:border-line-strong hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
