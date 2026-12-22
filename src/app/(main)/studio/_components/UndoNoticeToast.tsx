import { Undo2 } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useCommandStore } from "../_features/useCommandStore";
import type { UndoNotice } from "../_features/useUndoNotice";

/** "Front deleted. Undo (Ctrl+Z)": said after a piece is deleted or hidden, at the foot of its window. */
/** `className`: where it sits; at the foot of its window unless given. */
export default function UndoNoticeToast({ notice, className = "absolute bottom-16 left-1/2 -translate-x-1/2" }: { notice: UndoNotice; className?: string }) {
  const t = useDictionary().selection.bar, store = useCommandStore();
  if (!notice.text) return null;
  return (
    <div role="status" className={`pointer-events-auto z-30 flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-[12.5px] text-ink shadow-lg ${className}`}>
      <span>{notice.text}</span>
      <button type="button" onClick={() => { store.run("edit.undo"); notice.dismiss(); }}
        className="flex items-center gap-1 rounded-md px-2 py-1 font-semibold text-accent-strong hover:bg-surface-2">
        <Undo2 className="size-3.5" aria-hidden />{t.undo}<kbd className="ml-1 text-[10.5px] font-normal text-ink-3">Ctrl+Z</kbd>
      </button>
    </div>
  );
}
