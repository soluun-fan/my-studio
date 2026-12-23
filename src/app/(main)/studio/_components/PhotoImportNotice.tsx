import { ImageUp, Loader2 } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PhotoImportState } from "../_features/usePhotoImport";

type PhotoImportNoticeProps = { state: PhotoImportState; onCancel: () => void; onOpenClosest: () => void; onOpenVest: () => void };

/** What the studio is doing with a photo (plan P3): a drop target while one is held over it, reading, or why it stopped. */
export default function PhotoImportNotice({ state, onCancel, onOpenClosest, onOpenVest }: PhotoImportNoticeProps) {
  const { photo: t } = useDictionary(), s = t.studioImport;
  if (state.step === "idle") return null;
  if (state.step === "dropping") {
    return (
      <div className="pointer-events-none fixed inset-3 z-50 flex items-center justify-center rounded-xl border-2 border-dashed border-accent bg-app/70 backdrop-blur-sm">
        <p className="flex items-center gap-2 text-[15px] font-medium text-ink"><ImageUp className="size-5 text-accent-strong" aria-hidden /> {s.drop}</p>
      </div>
    );
  }
  const message = state.step === "reading" ? t.reading : state.step === "notDrafted" ? t.notTee : state.code === "not_configured" ? s.noReader : t.errors[state.code];
  return (
    <div role={state.step === "failed" ? "alert" : "status"} className="fixed top-14 left-1/2 z-50 flex w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 flex-wrap items-start gap-3 rounded-lg border border-line bg-surface p-3 text-[13px] text-ink shadow-xl">
      {state.step === "reading" && <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-accent-strong" aria-hidden />}
      <p className={`flex-1 leading-snug ${state.step === "notDrafted" ? "basis-full" : ""}`}>{message}</p>
      <div className="ml-auto flex shrink-0 gap-1.5">
        {state.step !== "reading" && (
          <button type="button" onClick={onOpenVest} className="rounded-md bg-accent px-2.5 py-1 font-medium text-accent-ink hover:brightness-105">{t.openAsVest}</button>
        )}
        {state.step === "notDrafted" && (
          <button type="button" onClick={onOpenClosest} className="rounded-md bg-accent px-2.5 py-1 font-medium text-accent-ink hover:brightness-105">{t.openAnyway}</button>
        )}
        <button type="button" onClick={onCancel} className="rounded-md border border-line px-2.5 py-1 font-medium hover:bg-surface-2">
          {state.step === "reading" ? s.cancel : s.close}
        </button>
      </div>
    </div>
  );
}
