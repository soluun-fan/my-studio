import { PencilRuler } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

/** «Эсгүүр засах» over the pattern (D-102): a secondary button that shows the 2D tools with their names. */
export default function EditPatternButton({ onEdit }: { onEdit: () => void }) {
  const m = useDictionary().steps.more;
  return (
    <button type="button" onClick={onEdit} title={m.editPatternHint}
      className="absolute top-3 right-3 z-10 flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface/95 px-3 text-[13px] font-semibold text-ink shadow backdrop-blur transition hover:bg-surface-2">
      <PencilRuler className="size-4" aria-hidden />{m.editPattern}
    </button>
  );
}
