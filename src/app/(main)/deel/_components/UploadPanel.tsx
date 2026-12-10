"use client";

import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { DeelPhotoReading } from "@/types/ai";
import type { Dictionary } from "@/types/i18n";
import type { PhotoError, PhotoStatus } from "../_features/useDeelPhoto";
import CoverageList from "./CoverageList";
import PhotoDrop from "./PhotoDrop";

type UploadPanelProps = {
  text: Dictionary["deelGenerator"];
  features: Dictionary["deelFeature"];
  preview: string | null;
  status: PhotoStatus;
  reading: DeelPhotoReading | null;
  error: PhotoError | null;
  onFile: (file: File) => void;
  onAnalyse: () => void;
};

/** The deel photo: drop or pick it (read at once), see what the AI read, retry a failed read. The photo is optional. */
export default function UploadPanel({ text, features, preview, status, reading, error, onFile, onAnalyse }: UploadPanelProps) {
  const t = text.photo;
  const photoError = error === "wrongType" || error === "decodeFailed" || error === "tooLarge";
  const message = error ? (photoError ? t[error] : text.errors[error]) : null;

  return (
    <section className="grid gap-3">
      <h2 className="text-[18px] font-semibold text-ink">{t.title}</h2>
      <PhotoDrop text={t} preview={preview} onFile={onFile} />
      {message && (
        <p role="alert" className="rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-[13.5px] leading-relaxed text-accent">
          {fillTemplate(message, { mb: AI_SETTINGS.photoMaxMb })}
        </p>
      )}
      {status === "reading" && (
        <p role="status" className="flex items-center gap-3 rounded-xl border border-line bg-[#f7f3ea] px-4 py-3 text-[14px] text-ink-2">
          <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          {t.analysing}
        </p>
      )}
      {status === "failed" && preview && (
        <button type="button" onClick={onAnalyse} className="h-10 justify-self-start rounded-full border border-line-strong px-5 text-[14px] font-medium text-ink transition hover:border-ink">
          {t.analyse}
        </button>
      )}
      {reading && status === "read" && <CoverageList reading={reading} text={text} features={features} />}
    </section>
  );
}
