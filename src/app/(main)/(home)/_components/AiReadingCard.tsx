import { Sparkles } from "lucide-react";

/** The features the AI names in a photo, shown as tags it is still "reading" (no made-up confidence numbers). */
export default function AiReadingCard({ features }: { features: string[] }) {
  return (
    <div className="mx-auto w-[220px] rotate-2 rounded-lg border-2 border-dashed border-accent/50 bg-surface p-4 shadow-[0_16px_30px_-14px_rgb(16_24_40/0.35)]">
      <span className="flex size-9 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Sparkles className="size-4.5 animate-pulse motion-reduce:animate-none" aria-hidden />
      </span>
      <ul className="mt-3 flex flex-wrap gap-1.5" role="list">
        {features.map((feature) => (
          <li key={feature} className="rounded-full border border-line bg-app px-2.5 py-1 text-[12px] font-medium text-ink-2">
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}
