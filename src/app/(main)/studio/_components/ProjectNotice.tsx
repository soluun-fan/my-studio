"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

/** How long (ms) a notice that all went well stays; a problem stays until dismissed. */
const SHOWN_MS = 5000;

type ProjectNoticeProps = { notice: { text: string; isError: boolean } | null; onDismiss: () => void };

/** What happened to the project file (opened, saved, or why not), under the menu bar. */
export default function ProjectNotice({ notice, onDismiss }: ProjectNoticeProps) {
  const t = useDictionary().project;
  useEffect(() => {
    if (!notice || notice.isError) return;
    const timer = window.setTimeout(onDismiss, SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [notice, onDismiss]);
  if (!notice) return null;
  return (
    <div role={notice.isError ? "alert" : "status"}
      className={`fixed top-12 left-1/2 z-50 flex max-w-lg -translate-x-1/2 items-start gap-3 rounded-md border px-3 py-2 text-[12px] shadow-lg ${notice.isError ? "border-bad/60 bg-surface-2 text-ink" : "border-line bg-surface-2 text-ink"}`}>
      <span className={`mt-0.5 size-2 shrink-0 rounded-full ${notice.isError ? "bg-bad" : "bg-ok"}`} aria-hidden />
      <span className="flex-1 leading-relaxed">{notice.text}</span>
      <button type="button" onClick={onDismiss} aria-label={t.dismiss} className="rounded p-0.5 text-ink-3 hover:bg-surface-3 hover:text-ink">
        <X className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}
