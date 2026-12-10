type StoryRailProps = { label: string; names: string[]; current: number; onPick: (index: number) => void };

/** Chapter rail at the screen's edge: where the story is, and a way to jump to any chapter (or past it). */
export default function StoryRail({ label, names, current, onPick }: StoryRailProps) {
  return (
    <nav aria-label={label} className="pointer-events-auto absolute top-1/2 right-5 hidden -translate-y-1/2 lg:block">
      <ol className="flex flex-col items-end gap-2.5">
        {names.map((name, index) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => onPick(index)}
              aria-current={index === current ? "step" : undefined}
              className="group flex items-center gap-3 py-0.5 font-tech text-[10.5px] tracking-[0.12em] uppercase"
            >
              <span className={`transition ${index === current ? "text-ink" : "text-transparent group-hover:text-ink-3"}`}>{name}</span>
              <span aria-hidden className={`h-px transition-all ${index === current ? "w-8 bg-gold" : "w-4 bg-ink-3 group-hover:w-6"}`} />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
