import { TriangleAlert } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useFocusOnMount } from "../_features/useFocusOnMount";
import type { RedraftGuard } from "../_features/useRedraftGuard";

/**
 * Asked before a size or fabric change redrafts a pattern that has hand edits (D-103): keep the edits on the new draft, redraft
 * without them, or leave things as they were (Esc too).
 */
export default function RedraftWarning({ guard }: { guard: RedraftGuard }) {
  const t = useDictionary().steps.redraft;
  const focusPanel = useFocusOnMount<HTMLDivElement>();
  const quiet = "flex h-10 w-full items-center justify-center rounded-md border border-line-strong px-3 text-[13px] font-medium text-ink transition hover:bg-surface-2";
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 sm:items-center sm:p-4">
      <div ref={focusPanel} role="alertdialog" aria-modal="true" aria-labelledby="redraft-title" aria-describedby="redraft-text" tabIndex={-1}
        onKeyDown={(event) => event.key === "Escape" && guard.cancel()}
        className="w-full max-w-md rounded-t-2xl border border-line bg-surface p-5 shadow-float outline-none sm:rounded-2xl">
        <h2 id="redraft-title" className="flex items-center gap-2 text-[17px] font-semibold text-ink">
          <TriangleAlert className="size-5 text-warn" aria-hidden />{t.title}
        </h2>
        <p id="redraft-text" className="mt-2 text-[13px] leading-snug text-ink-2">{t.text}</p>
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" onClick={guard.keepEdits} className="flex h-10 w-full items-center justify-center rounded-md bg-accent px-3 text-[14px] font-semibold text-accent-ink transition hover:brightness-105">{t.keep}</button>
          <button type="button" onClick={guard.dropEdits} className={quiet}>{t.drop}</button>
          <button type="button" onClick={guard.cancel} className="h-10 text-[13px] font-medium text-ink-2 hover:text-ink">{t.cancel}</button>
        </div>
      </div>
    </div>
  );
}
