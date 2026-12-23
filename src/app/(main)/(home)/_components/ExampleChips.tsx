import Link from "next/link";

type ExampleChipsProps = { label: string; examples: { href: string; label: string }[] };

/** "Try an example": ready-made models as chips that open the studio. */
export default function ExampleChips({ label, examples }: ExampleChipsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px]">
      <span className="text-ink-2">{label}</span>
      {examples.map((example) => (
        <Link
          key={example.href}
          href={example.href}
          className="rounded-full border border-line-strong px-3 py-1 font-medium max-md:inline-flex max-md:min-h-11 max-md:items-center text-ink-2 transition hover:border-accent hover:text-ink"
        >
          {example.label}
        </Link>
      ))}
    </div>
  );
}
