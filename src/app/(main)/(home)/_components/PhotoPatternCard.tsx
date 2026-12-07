"use client";

import Link from "next/link";
import { ArrowRight, LoaderCircle, Sparkles } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import { usePasteImage } from "../_features/usePasteImage";
import { usePhotoToPattern } from "../_features/usePhotoToPattern";
import ExampleChips from "./ExampleChips";
import PhotoDropArea from "./PhotoDropArea";
import PhotoTabs from "./PhotoTabs";

type PhotoPatternCardProps = { text: Dictionary["photo"]; examples: { href: string; label: string }[] };

const FIELD = "w-full rounded-xl border border-line-strong bg-surface px-4 text-[14px] text-ink outline-none placeholder:text-ink-3 focus:border-accent";

/** Hero card: drop a tee photo (or a link, or a description) and the AI opens the studio with that pattern. */
export default function PhotoPatternCard({ text, examples }: PhotoPatternCardProps) {
  const card = usePhotoToPattern();
  const isBusy = card.status !== "idle";
  usePasteImage(card.choose, !isBusy);
  const errorText = card.error ? text.errors[card.error] : null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void card.submit();
      }}
      className="space-y-4 rounded-2xl border border-line bg-surface/90 p-4 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.35)] backdrop-blur sm:p-5"
    >
      <PhotoTabs tab={card.tab} onChange={card.switchTab} text={text.tabs} />

      {card.tab === "photo" && (
        <PhotoDropArea previewUrl={card.previewUrl} onFile={card.choose} onRemove={card.removePhoto} text={text} />
      )}
      {card.tab === "link" && (
        <label className="block space-y-2">
          <span className="text-[13px] font-medium text-ink">{text.linkLabel}</span>
          <input
            type="url"
            inputMode="url"
            value={card.link}
            onChange={(event) => card.setLink(event.target.value)}
            placeholder={text.linkPlaceholder}
            className={`${FIELD} h-12`}
          />
          <span className="block text-[12px] text-ink-3">{text.linkHint}</span>
        </label>
      )}
      {card.tab === "describe" && (
        <label className="block space-y-2">
          <span className="text-[13px] font-medium text-ink">{text.describeLabel}</span>
          <textarea
            rows={4}
            value={card.description}
            onChange={(event) => card.setDescription(event.target.value)}
            placeholder={text.describePlaceholder}
            className={`${FIELD} resize-none py-3`}
          />
        </label>
      )}

      <button
        type="submit"
        disabled={isBusy}
        className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-accent text-[16px] font-semibold text-accent-ink shadow-[0_12px_28px_-12px_var(--accent)] transition hover:brightness-110 disabled:opacity-70"
      >
        {isBusy ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <Sparkles aria-hidden className="size-5" />}
        {card.status === "reading" ? text.reading : card.status === "opening" ? text.opening : text.submit}
      </button>

      {errorText && (
        <p role="alert" className="rounded-lg border border-bad/30 bg-bad/5 p-3 text-[13px] text-ink">
          {errorText}
        </p>
      )}
      {card.closestTeeHref && (
        <div role="status" className="space-y-2 rounded-lg border border-warn/30 bg-warn/10 p-3 text-[13px] text-ink">
          <p>{text.notTee}</p>
          <Link href={card.closestTeeHref} className="inline-flex items-center gap-1 font-semibold text-accent hover:underline">
            {text.openAnyway}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      )}

      <ExampleChips label={text.examples} examples={examples} />
      <p className="text-[12.5px] leading-relaxed text-ink-3">{text.note}</p>
    </form>
  );
}
