import { Check } from "lucide-react";

type OptionCardProps = { name: string; value: string; label: string; icon: React.ReactNode; isPicked: boolean; onPick: () => void; /** Half as wide: on a phone the tick moves to the corner, so the words keep the room. */ isHalf?: boolean; className?: string };

/** One answer as a card (a radio button underneath, so arrow keys work): it lights up under the pointer and is ticked once picked. */
export default function OptionCard({ name, value, label, icon, isPicked, onPick, isHalf = false, className = "" }: OptionCardProps) {
  return (
    <label
      className={`group relative flex min-h-14 cursor-pointer items-center rounded-xl border py-2.5 text-[14px] ${isHalf ? "gap-2.5 px-2.5 sm:gap-3 sm:px-3.5" : "gap-3 px-3.5"} leading-snug font-medium transition duration-200 has-focus-visible:ring-2 has-focus-visible:ring-accent has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-surface active:scale-[0.985] motion-reduce:transition-none ${
        isPicked ? "border-accent bg-accent-soft text-ink" : "border-line bg-surface-2/60 text-ink-2 hover:border-line-strong hover:bg-surface-2 hover:text-ink"} ${className}`}
    >
      <input type="radio" name={name} value={value} checked={isPicked} onChange={onPick} className="sr-only" />
      <span className={`grid size-9 shrink-0 place-items-center rounded-lg transition duration-200 ${isPicked ? "bg-accent text-accent-ink" : "bg-surface-3/70 text-ink-2 group-hover:text-ink"}`}>{icon}</span>
      <span className="min-w-0 flex-1 text-balance">{label}</span>
      <Check aria-hidden strokeWidth={2.5} className={`size-4 shrink-0 text-accent transition duration-200 motion-reduce:transition-none ${isHalf ? "max-sm:absolute max-sm:top-1.5 max-sm:right-1.5 max-sm:size-3.5" : ""} ${isPicked ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
    </label>
  );
}
