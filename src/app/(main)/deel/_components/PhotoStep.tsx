"use client";

import type { DeelPhotoReading } from "@/types/ai";
import type { Dictionary } from "@/types/i18n";
import type { PhotoError, PhotoStatus } from "../_features/useDeelPhoto";
import CoverageList from "./CoverageList";
import PhotoDrop from "./PhotoDrop";

type PhotoStepProps = {
  text: Dictionary["deelGenerator"];
  features: Dictionary["deelFeature"];
  preview: string | null;
  status: PhotoStatus;
  reading: DeelPhotoReading | null;
  error: PhotoError | null;
  onFile: (file: File) => void;
  onAnalyse: () => void;
  onNext: () => void;
};

/** Step 1: upload a deel photo, let Claude read its design, see what the pattern covers. The photo is optional. */
export default function PhotoStep({ text, features, preview, status, reading, error, onFile, onAnalyse, onNext }: PhotoStepProps) {
  const t = text.photo;
  const message = error ? (error === "wrongType" || error === "decodeFailed" ? t[error] : text.errors[error]) : null;
  const isReading = status === "reading";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <h2 className="font-display text-[34px] leading-tight font-light text-ink">{t.title}</h2>
        <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-ink-2">{t.lead}</p>
        <div className="mt-5">
          <PhotoDrop text={t} preview={preview} onFile={onFile} />
        </div>
      </div>
      <div className="flex flex-col gap-4 lg:pt-[92px]">
        {message && (
          <p role="alert" className="rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-[14px] leading-relaxed text-accent">
            {message}
          </p>
        )}
        {isReading && (
          <p role="status" className="flex items-center gap-3 rounded-xl border border-line bg-[#f7f3ea] px-4 py-3 text-[14px] text-ink-2">
            <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-gold border-t-transparent" />
            {t.analysing}
          </p>
        )}
        {reading && status === "read" && <CoverageList reading={reading} text={text} features={features} />}
        <div className="flex flex-wrap gap-3">
          {preview && status !== "read" && (
            <button
              type="button"
              onClick={onAnalyse}
              disabled={isReading}
              className="h-11 rounded-full bg-ink px-6 text-[14.5px] font-medium text-paper transition hover:bg-accent disabled:opacity-50"
            >
              {isReading ? t.analysing : t.analyse}
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className={`h-11 rounded-full px-6 text-[14.5px] font-medium transition ${status === "read" ? "bg-ink text-paper hover:bg-accent" : "border border-line-strong text-ink hover:border-ink"}`}
          >
            {status === "read" ? t.next : t.skip}
          </button>
        </div>
      </div>
    </div>
  );
}
