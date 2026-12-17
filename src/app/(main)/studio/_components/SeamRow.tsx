type SeamRowProps = {
  label: string; lengths: string;
  /** What the seam does (eased in, gathered …) or how far it is off; shown in the warning colour when `isOff`. */
  note: string; isOff: boolean;
  isPicked?: boolean; isUnpicked?: boolean;
  onPick?: () => void;
  /** The row's button: unpick the seam, or sew it again. */
  action?: { label: string; run: () => void };
};

/** One seam in the seam list (C4/C5): its name, both sides' lengths, a note, and unpick or sew again. UI only. */
export default function SeamRow({ label, lengths, note, isOff, isPicked, isUnpicked, onPick, action }: SeamRowProps) {
  return (
    <li className={`flex items-center gap-2 rounded px-2 py-1.5 ${isPicked ? "bg-surface-3" : "hover:bg-surface-2"} ${isUnpicked ? "opacity-60" : ""}`}>
      <button type="button" onClick={onPick} disabled={!onPick} aria-pressed={onPick ? Boolean(isPicked) : undefined}
        className="min-w-0 flex-1 text-left disabled:cursor-default">
        <span className={`block truncate text-[12px] ${isUnpicked ? "line-through" : ""}`}>{label}</span>
        <span className="block truncate text-[11px] text-ink-3">
          {lengths} · <span className={isOff ? "font-semibold text-warn" : ""}>{note}</span>
        </span>
      </button>
      {action && (
        <button type="button" onClick={action.run} className="shrink-0 rounded border border-line px-1.5 py-0.5 text-[11px] font-medium hover:bg-surface-3">
          {action.label}
        </button>
      )}
    </li>
  );
}
